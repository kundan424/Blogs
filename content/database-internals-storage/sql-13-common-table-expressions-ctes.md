---
title: "Chapter 13: Common Table Expressions (CTEs): Readable, Chained, and Reusable SQL"
slug: sql-13-common-table-expressions-ctes
subject: database-internals-storage
abstract: "Replace deeply nested or duplicated subqueries with WITH Common Table Expressions (CTEs) in PostgreSQL—converting derived tables to top-to-bottom queries, chaining multiple CTEs, and reusing spend summaries across columns."
tags:
  - sql
  - database
  - postgresql
  - cte
  - with-clause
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
> This lesson covers **Chapter 13: Common Table Expressions (CTEs)** (`04:35:02`) from the PostgreSQL & SQL course. CTEs take nested derived-table subqueries and lift them cleanly to the top of your query using `WITH`.

## Why CTEs Exist: Top-to-Bottom Readability

In Chapter 12, reading our category-sales derived-table query forced your eyes to start at `SELECT c.category_name, category_stats.category_sales`, wonder what `category_stats` is, jump down into `FROM (...)`, and then read back out.

A **CTE** defines a named query block upfront with `WITH`, so you read linearly from **top to bottom**:

```sql
WITH category_stats AS (
    SELECT
        p.category_id,
        SUM(oi.quantity * oi.unit_price) AS category_sales
    FROM order_items AS oi
    LEFT JOIN products AS p
        ON p.product_id = oi.product_id
    GROUP BY p.category_id
)
SELECT
    c.category_name,
    category_stats.category_sales
FROM category_stats
LEFT JOIN categories AS c
    ON c.category_id = category_stats.category_id;
```

You immediately see `WITH category_stats AS (...)` first, understand what `category_stats` computes, and then read a super-clean main `SELECT` that treats `category_stats` just like a normal table.

> [!IMPORTANT]
> Just like subqueries, **never end an individual CTE body with a semicolon (`;`)**. Only the final main query ends with `;`, and you must run the entire `WITH ... SELECT ...;` block together (running the main `SELECT` alone raises `relation "category_stats" does not exist`).

---

## Chaining Multiple CTEs with One `WITH`

A single query can declare multiple comma-separated CTEs under one `WITH` keyword—and later CTEs can query earlier ones!

Let's solve:

> *"Give me the highest-selling category (with its category name and total sales)."*

1. **`category_stats`** computes sales per `category_id`.
2. **`hsc`** (Highest Selling Category) reads straight from `category_stats`, sorts by `category_sales DESC`, and keeps `LIMIT 1`.
3. The **main query** joins `hsc` to `categories` to fetch the category name (`Electronics`):

```sql
WITH category_stats AS (
    SELECT
        p.category_id,
        SUM(oi.quantity * oi.unit_price) AS category_sales
    FROM order_items AS oi
    LEFT JOIN products AS p
        ON p.product_id = oi.product_id
    GROUP BY p.category_id
),
hsc AS (
    SELECT *
    FROM category_stats
    ORDER BY category_sales DESC
    LIMIT 1
)
SELECT
    c.category_name,
    hsc.category_sales
FROM hsc
LEFT JOIN categories AS c
    ON c.category_id = hsc.category_id;
```

Notice there is only **one** `WITH` at the top—subsequent CTEs are separated by commas (`, hsc AS (...)`).

---

## Reusability: Eliminating Duplicated Subqueries

Readability isn't the only reason engineers love CTEs—**reusability** is huge when the same intermediate result is needed multiple times.

Consider this multi-part analytics prompt:

> *"1. Give each customer's total spend. 2. Also include the average spend across all customers. 3. Add a `true`/`false` flag showing whether each customer's spend is above average."*

### Breaking Down the Problem First

1. Spend data lives in `order_items` (`quantity * unit_price`), while `customer_id` and `status` live in `orders`.
2. Business logic check: only **`completed`** orders count as real revenue (`cancelled` never paid, `refunded` was returned, `pending` might still cancel). So filter `WHERE o.status = 'completed'`.
3. Group by `o.customer_id` and compute `SUM(oi.quantity * oi.unit_price) AS customer_spend`.

### Reusing the `customer_total` CTE Twice

Put that foundation inside `WITH customer_total AS (...)`, then reference `customer_total` in `FROM`, inside the `avg_spend` calculation, **and** inside the `is_above_average` boolean comparison:

```sql
WITH customer_total AS (
    SELECT
        o.customer_id,
        SUM(oi.quantity * oi.unit_price) AS customer_spend
    FROM orders AS o
    LEFT JOIN order_items AS oi
        ON oi.order_id = o.order_id
    WHERE o.status = 'completed'
    GROUP BY o.customer_id
)
SELECT
    ct.customer_id,
    ct.customer_spend,
    ROUND((SELECT AVG(customer_spend) FROM customer_total), 2) AS avg_spend,
    ct.customer_spend > (SELECT AVG(customer_spend) FROM customer_total) AS is_above_average
FROM customer_total AS ct;
```

Compare how compact this 20-line query is against writing it purely with inline subqueries: without `customer_total`, you would have to repeat the entire `orders` + `order_items` + `WHERE o.status = 'completed'` + `GROUP BY o.customer_id` query **three separate times**, turning a crystal-clear 15–20 line query into an unreadable wall of SQL.
