---
title: "Chapter 08: SQL Joins Explained: INNER, LEFT, RIGHT, FULL OUTER, and CROSS"
slug: sql-08-sql-joins-explained
subject: database-internals-storage
abstract: "Understand how SQL joins recombine normalized tables via foreign keys—comparing INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN, and CROSS JOIN with a consistent orders-and-employees trace."
tags:
  - sql
  - database
  - postgresql
  - joins
  - relational-model
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 05m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

> [!NOTE]
> This lesson covers **Chapter 8: SQL Joins Explained** (`02:51:35`) from the PostgreSQL & SQL course. Normalized schemas keep `orders` separate from `employees` and `customers`, storing only foreign key IDs like `employee_id`. Joins reattach those tables cleanly at query time.

## Why Joins Exist (and Table Aliases)

In a normalized `orders` table, you see `order_id`, `customer_id`, `employee_id`, `order_date`, and `status`—you do **not** see the employee's `first_name` or `email`. Those live in `employees`, linked via the `employee_id` foreign key.

Just as `AS` aliases a column (`SELECT order_date AS date_`), you can alias tables to keep multi-table queries concise:

```sql
SELECT
    o.order_id,
    o.status AS order_status,
    e.first_name,
    e.email
FROM orders AS o
INNER JOIN employees AS e
    ON e.employee_id = o.employee_id;
```

Notice that if you write `SELECT *` on a join where both tables share a column name like `employee_id`, your SQL client adds a suffix (e.g. `employee_id` and `employee_id_1`) so column names stay unique. Selecting explicit aliased columns avoids ambiguity.

To understand every join type without confusion, trace the same sample data across all four conditional joins:
- **`orders`**: Order `301` (`employee_id = 10`), Order `302` (`employee_id = 10`), Order `303` (`employee_id = 11`), and Order `304` (`employee_id = NULL`, placed directly on the website by the customer).
- **`employees`**: Employees `10`, `11`, and Employee `12` (who has never processed an order).

---

## 1. `INNER JOIN` (Strict on Both Tables)

Suppose the requirement is:

> *"Give me all orders including employee details of the employee who processed that order—**only include orders punched by employees**."*

Writing `JOIN` without a modifier defaults to `INNER JOIN`. Let's trace row-by-row how `ON e.employee_id = o.employee_id` behaves:

1. Order `301` (`10`) matches Employee `10` -> **included**.
2. Order `302` (`10`) matches Employee `10` -> **included**.
3. Order `303` (`11`) matches Employee `11` -> **included**.
4. Order `304` (`NULL`) has no matching `employee_id` in `employees` (primary keys cannot be `NULL`) -> **omitted**.
5. Employee `12` matches no row in `orders` -> **omitted**.

`INNER JOIN` is **strict for both tables**: only rows whose `ON` condition matches on both sides survive.

---

## 2. `LEFT JOIN` (Favors the Left Table)

Now change the requirement:

> *"Give me **all orders** and include employee details if an employee processed it; if ordered directly by a customer, keep employee details empty."*

Here, `orders` sits on the **left** side of the join and `employees` sits on the **right**:

```sql
SELECT
    o.order_id,
    o.status AS order_status,
    e.first_name,
    e.email
FROM orders AS o
LEFT JOIN employees AS e
    ON e.employee_id = o.employee_id;
```

- Every row from the **left table (`orders`)** is preserved—even when `e.employee_id = o.employee_id` fails! Order `304` (`employee_id = NULL`) stays in the result with `NULL` values for `e.first_name` and `e.email`.
- The **right table (`employees`)** remains strict: unmatched Employee `12` is still omitted.

---

## 3. `RIGHT JOIN` (Favors the Right Table)

Swap `LEFT JOIN` for `RIGHT JOIN`:

```sql
SELECT
    o.order_id,
    o.status AS order_status,
    e.first_name,
    e.email
FROM orders AS o
RIGHT JOIN employees AS e
    ON e.employee_id = o.employee_id;
```

- Every row from the **right table (`employees`)** is guaranteed to appear—so Employee `12` appears with `NULL` values for `o.order_id` and `o.status`.
- The **left table (`orders`)** is strict: Order `304` (`employee_id = NULL`) is omitted.

> [!TIP]
> In production SQL, `RIGHT JOIN` is rarely written. Whenever you feel tempted to write `A RIGHT JOIN B`, placing `B` on the left (`B LEFT JOIN A`) expresses the exact same logic much more consistently.

---

## 4. `FULL OUTER JOIN` (Permissive on Both Tables)

When you want unmatched rows from **both** sides kept:

```sql
SELECT
    o.order_id,
    o.status AS order_status,
    e.first_name,
    e.email
FROM orders AS o
FULL OUTER JOIN employees AS e
    ON e.employee_id = o.employee_id;
```

- Order `304` stays in the result with `NULL` employee columns.
- Employee `12` also stays in the result with `NULL` order columns.

---

## 5. `CROSS JOIN` (Cartesian Product)

Unlike the four joins above, `CROSS JOIN` takes **no `ON` condition**. It pairs **every row** of the first table with **every row** of the second table:

```sql
SELECT *
FROM departments
CROSS JOIN categories;
```

Every department (`Sales`, `Support`, `Warehouse`, ...) is paired with every category (`Electronics` through `Cold Drinks`). While rarely needed for transactional queries, `CROSS JOIN` shines when generating combinations—such as pairing every T-shirt color (`Red`, `Blue`, `Yellow`) with every apparel size (`S`, `M`, `L`, `XL`, `XXL`) to build an inventory matrix.

---

## Quick Mental Model

Think of the four conditional joins in terms of **which side they are strict on**:

| Join Type | Left Table (`orders`) | Right Table (`employees`) | Unmatched Rows Behavior |
| :--- | :--- | :--- | :--- |
| **`INNER JOIN`** | Strict | Strict | Drops unmatched rows from both tables (no Order `304`, no Employee `12`) |
| **`LEFT JOIN`** | Permissive (all kept) | Strict | Keeps Order `304` (`NULL` employee cols); drops Employee `12` |
| **`RIGHT JOIN`** | Strict | Permissive (all kept) | Keeps Employee `12` (`NULL` order cols); drops Order `304` |
| **`FULL OUTER JOIN`** | Permissive (all kept) | Permissive (all kept) | Keeps both Order `304` and Employee `12` with `NULL` on missing sides |
| **`CROSS JOIN`** | N/A | N/A | Cartesian product: every row of A paired with every row of B |
