---
title: "Chapter 15: UNION and UNION ALL: Combining Query Results Vertically"
slug: sql-15-union-and-union-all
subject: database-internals-storage
abstract: "Stack rows from multiple SELECT queries using SQL UNION and UNION ALL—contrasting horizontal joins vs vertical unions, handling duplicate rows across employees and customers, tagging source roles, and matching column counts."
tags:
  - sql
  - database
  - postgresql
  - union
  - set-operations
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 03m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

> [!NOTE]
> This lesson covers **Chapter 15: UNION and UNION ALL** (`05:15:44`) from the PostgreSQL & SQL course. Whereas joins merge tables **horizontally** by attaching related columns side by side, `UNION` and `UNION ALL` stack query results **vertically** into one combined list.

## Vertical Stacking Across Tables (`UNION ALL`)

Consider a practical prompt spanning two unrelated tables:

> *"Give me a list of all humans in our community (`employees` and `customers` together)."*

We do not care whether someone is an employee or a customer—both tables have `first_name` and `last_name`, and we want one unified vertical list. Using `UNION ALL`:

```sql
SELECT first_name, last_name
FROM employees
UNION ALL
SELECT first_name, last_name
FROM customers;
```

PostgreSQL runs the `employees` query (ending around Emma Wilson), runs the `customers` query, and appends the customer rows directly underneath.

> [!IMPORTANT]
> **Only place a semicolon (`;`) at the very end of the `UNION` statement.** Putting a `;` after the first `SELECT ... FROM employees;` cuts the statement short before `UNION ALL` is reached.

---

## `UNION ALL` vs. `UNION` (Deduplication)

Suppose **Alice Johnson** exists in **both** `customers` and (after inserting a matching employee row) `employees`. Sorting the combined output by `first_name` reveals the exact difference between the two keywords:

| Operator | Duplicate Handling | Output for Shared Name (`Alice Johnson`) |
| :--- | :--- | :--- |
| **`UNION ALL`** | Keeps **every row** from every `SELECT` as-is (faster, no deduplication sort/hash) | `Alice Johnson` appears **twice** |
| **`UNION`** | Removes **identical duplicate rows** across the combined result set | `Alice Johnson` appears **once** |

```sql
-- Keeps duplicates (fastest when you know rows don't overlap or want all rows)
SELECT first_name, last_name FROM employees
UNION ALL
SELECT first_name, last_name FROM customers;

-- Removes exact duplicate rows
SELECT first_name, last_name FROM employees
UNION
SELECT first_name, last_name FROM customers;
```

---

## Keeping Both Records Distinct with a Hardcoded Role Column

What if Alice Johnson is *both* an employee and a customer, and you actually want **both** entries shown *with* a label saying which group each row belongs to?

You can project a hardcoded string literal column (`'Employee' AS role` vs. `'Customer' AS role`) in each `SELECT`:

```sql
SELECT
    first_name,
    last_name,
    'Employee' AS role
FROM employees
UNION
SELECT
    first_name,
    last_name,
    'Customer' AS role
FROM customers;
```

Now even with `UNION` (which removes duplicates), `('Alice', 'Johnson', 'Employee')` and `('Alice', 'Johnson', 'Customer')` differ in their `role` column—so both records survive with clear labels.

---

## Rule: Identical Column Counts Across Every Branch

All queries combined with `UNION` or `UNION ALL` must return the **exact same number of columns** with compatible data types. Trying to union a 2-column `SELECT` (`first_name, last_name`) with a 3-column `SELECT` (`first_name, last_name, email`) triggers PostgreSQL's error immediately:

```text
ERROR: each UNION query must have the same number of columns
```
