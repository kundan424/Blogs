---
title: "Chapter 12: SQL Subqueries: Nested Queries, Scalar Comparisons, and Derived Tables"
slug: sql-12-sql-subqueries
subject: database-internals-storage
abstract: "Learn how SQL subqueries nest queries inside WHERE, IN, scalar comparisons, and FROM clauses—covering cancelled-order lookups, above-average product pricing, derived tables, and column alias scoping rules."
tags:
  - sql
  - database
  - postgresql
  - subqueries
  - derived-tables
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 04m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

> [!NOTE]
> This lesson covers **Chapter 12: SQL Subqueries** (`04:13:05`) from the PostgreSQL & SQL course. A **subquery** is simply a query nested inside another query—replacing hardcoded values or precomputed aggregations with dynamic SQL.

## 1. Subqueries Inside `WHERE ... IN (...)`

Suppose the requirement is:

> *"Give me all customers who have at least one cancelled order."*

You could solve this with a join (`LEFT JOIN orders AS o ON o.customer_id = c.customer_id WHERE o.status = 'cancelled'`). Or, if asked in an interview to solve it with a subquery, notice what happens if you hardcode the matching customer IDs (`7, 9, 18`):

```sql
-- Brittle: misses customer 15 if they cancel an order tomorrow!
SELECT * FROM customers WHERE customer_id IN (7, 9, 18);
```

Instead of hardcoding the list, replace `(7, 9, 18)` with an independent query returning `customer_id` from `orders`:

```sql
SELECT *
FROM customers
WHERE customer_id IN (
    SELECT customer_id
    FROM orders
    WHERE status = 'cancelled'
);
```

Even if customer `7` has multiple cancelled orders so the inner query returns `(7, 9, 18, 7)`, `IN (...)` still matches cleanly and stays automatically up to date as new cancellations occur.

---

## 2. Scalar Subqueries with Aggregates (`WHERE price > (...)`)

Now consider:

> *"Give me all products having a price greater than the average price across all products."*

Imagine 4 products priced at `100`, `200`, `1000`, and `200` (`total = 1500`, `average = 1500 / 4 = 375`)—only the `1000` product qualifies. On our 33-product catalog, `SELECT AVG(price) FROM products` returns `160.84...`. Hardcoding `WHERE price > 160.84` breaks whenever new inventory shifts the average. Putting the `AVG(price)` query inside parentheses keeps the threshold dynamic:

```sql
SELECT *
FROM products
WHERE price > (
    SELECT AVG(price)
    FROM products
);
```

> [!CAUTION]
> **Never put a semicolon (`;`) inside a subquery.** If you paste `SELECT AVG(price) FROM products;` verbatim inside `( ... )`, PostgreSQL treats `;` as the end of the outer statement and raises a syntax error!

---

## 3. Subqueries in `FROM`: Derived Tables

Subqueries don't only belong in `WHERE`—they can sit directly in `FROM` to act like a temporary table built on the fly. That pattern is called a **derived table** (a frequent interview question).

Let's solve a multi-step analytics prompt:

> *"Give me revenue sales at the category level, keep only categories with sales greater than 500, and include `category_name`."*

First, compute category-level sales by joining `order_items` to `products` and summing `oi.quantity * oi.unit_price` (`item_total`, e.g. `2 * 42 = 84`):

```sql
SELECT
    p.category_id,
    SUM(oi.quantity * oi.unit_price) AS category_sales
FROM order_items AS oi
LEFT JOIN products AS p
    ON p.product_id = oi.product_id
GROUP BY p.category_id
```

Because that result itself looks like a 2-column table (`category_id`, `category_sales`), you can wrap it in `FROM (...) AS category_stats`, filter with `WHERE category_sales > 500`, and join back to `categories` to fetch `category_name`:

```sql
SELECT
    c.category_name,
    category_stats.category_sales
FROM (
    SELECT
        p.category_id,
        SUM(oi.quantity * oi.unit_price) AS category_sales
    FROM order_items AS oi
    LEFT JOIN products AS p
        ON p.product_id = oi.product_id
    GROUP BY p.category_id
) AS category_stats
LEFT JOIN categories AS c
    ON c.category_id = category_stats.category_id
WHERE category_stats.category_sales > 500;
```

### Watch Out for Column Alias Scoping

Only the output column names exposed by the inner query exist outside the parentheses. If you rename `p.category_id AS stat_id` inside `category_stats` while the outer `ON` clause still references `category_stats.category_id`, PostgreSQL throws:

```text
ERROR: column category_stats.category_id does not exist
```

Once your `FROM` subqueries grow deeper—or need to be referenced more than once—nesting becomes hard to read. That brings us directly to Common Table Expressions (CTEs) in the next chapter.
