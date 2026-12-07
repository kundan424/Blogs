---
title: "Chapter 11: GROUP BY and HAVING: Grouped Aggregations vs. WHERE Filtering"
slug: sql-11-group-by-and-having
subject: database-internals-storage
abstract: "Master GROUP BY and HAVING in PostgreSQL—computing per-category and multi-column group breakdowns, resolving ambiguous columns and GROUP BY errors across joins, and understanding why WHERE filters before grouping while HAVING filters after."
tags:
  - sql
  - database
  - postgresql
  - group-by
  - having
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
> This lesson covers **Chapter 11: GROUP BY and HAVING** (`03:52:33`) from the PostgreSQL & SQL course. Where Chapter 10 collapsed an entire table into a single summary row, `GROUP BY` creates **one summary row per bucket**, and `HAVING` filters those aggregated buckets.

## Grouping Rows with `GROUP BY`

Suppose a product catalog has 33 products and you need:

> *"Total number of products in each category."*

If you select `category_id` alongside `COUNT(*)` without `GROUP BY`:

```sql
-- ERROR: column "products.category_id" must appear in the GROUP BY clause
-- or be used in an aggregate function
SELECT category_id, COUNT(*)
FROM products;
```

PostgreSQL refuses because `COUNT(*)` returns one value for the whole table while `category_id` has 33 row values. Adding `GROUP BY category_id` groups rows sharing the same `category_id` first, then runs `COUNT(*)` inside each bucket:

```sql
SELECT
    category_id,
    COUNT(*) AS total_products
FROM products
GROUP BY category_id;
```

This produces one row per category (`category_id = 1` -> `8`, `category_id = 2` -> `5`, `category_id = 3` -> `5`, etc.).

### Grouping by Multiple Columns

Now suppose you need:

> *"Active and inactive number of products in each category."*

Pass both grouping columns to `GROUP BY`:

```sql
SELECT
    category_id,
    is_active,
    COUNT(*) AS product_count
FROM products
GROUP BY category_id, is_active;
```

Category `1` splits cleanly into two sub-buckets: `5` inactive (`is_active = false`) products and `3` active (`is_active = true`) products.

---

## Joining Tables with `GROUP BY` (and Two Classic Errors)

Frontends rarely want raw `category_id` numbers—they want `category_name` from `categories`. Let's trace what happens step by step when adding a `LEFT JOIN`:

### Error 1: Ambiguous Column Reference

If you write `GROUP BY category_id` after joining `products AS p` and `categories AS c`, PostgreSQL raises:

```text
ERROR: column reference "category_id" is ambiguous
```

Why? Both `products` and `categories` define a `category_id` column. Qualify it explicitly with the table alias (`p.category_id`).

### Error 2: Un-Grouped Selected Column

Next, if you add `c.category_name` to `SELECT` without updating `GROUP BY`, PostgreSQL raises:

```text
ERROR: column "c.category_name" must appear in the GROUP BY clause
or be used in an aggregate function
```

Every bare column in `SELECT` must either be wrapped in an aggregate function or listed in `GROUP BY`. Since every `category_id` maps 1-to-1 to a `category_name`, adding `c.category_name` directly to `GROUP BY` is clean and bug-free:

```sql
SELECT
    p.category_id,
    c.category_name,
    COUNT(*) AS total_products
FROM products AS p
LEFT JOIN categories AS c
    ON c.category_id = p.category_id
GROUP BY p.category_id, c.category_name;
```

---

## Filtering Aggregated Groups with `HAVING`

Suppose your UI renders a category sidebar and only wants to display categories with **more than 5 products**.

You **cannot** use `WHERE COUNT(*) > 5`, because `WHERE` filters individual rows from the original table *before* `GROUP BY` runs—whereas `COUNT(*)` only exists *after* `GROUP BY` collapses rows into groups. For post-aggregation filtering, SQL uses `HAVING`:

```sql
SELECT
    p.category_id,
    c.category_name,
    COUNT(*) AS total_products
FROM products AS p
LEFT JOIN categories AS c
    ON c.category_id = p.category_id
GROUP BY p.category_id, c.category_name
HAVING COUNT(*) > 5;
```

Out of all categories, only Category `1` (`8` products) survives `HAVING COUNT(*) > 5`.

---

## `WHERE` vs. `HAVING` (Order of Execution)

Let's examine a realistic multi-condition problem on `employees`:

> *"Find departments having more than 1 employee where the combined department salary exceeds 200,000."*

First look at the raw department totals:
- Department `1`: `4` employees, `SUM(salary) = 238,000`
- Department `2`: `3` employees, `SUM(salary) = 166,000`
- Department `3`: `1` employee

Just like `WHERE`, `HAVING` supports `AND` / `OR` logical operators:

```sql
SELECT
    department_id,
    COUNT(*) AS employee_count,
    SUM(salary) AS total_salary
FROM employees
GROUP BY department_id
HAVING COUNT(*) > 1 AND SUM(salary) > 200000;
```

- `COUNT(*) > 1` drops Department `3` (only `1` employee).
- `SUM(salary) > 200000` drops Department `2` (`166,000`), returning only Department `1` (`238,000`).

Now compare what happens if you add a row-level condition—for instance, *"consider only employees who report to a manager (`manager_id IS NOT NULL`)"*:

```sql
SELECT
    department_id,
    COUNT(*) AS managed_employees,
    SUM(salary) AS total_salary
FROM employees
WHERE manager_id IS NOT NULL
GROUP BY department_id
HAVING COUNT(*) > 1;
```

Execution order matters completely here:
1. **`WHERE manager_id IS NOT NULL`** filters **individual employee rows first** (dropping unmanaged managers before grouping—for instance, reducing Department `2`'s salary sum from `166,000` down to `94,000`).
2. **`GROUP BY department_id`** groups the surviving rows into department buckets and computes `COUNT(*)` and `SUM(salary)`.
3. **`HAVING COUNT(*) > 1`** filters the **resulting groups** after aggregation.

| Clause | Runs When? | Filters What? | Can Use Aggregates (`COUNT`, `SUM`)? |
| :--- | :--- | :--- | :---: |
| **`WHERE`** | **Before** `GROUP BY` | Individual table rows | No |
| **`HAVING`** | **After** `GROUP BY` | Grouped / aggregated buckets | Yes |
