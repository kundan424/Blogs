---
title: "Chapter 10: SQL Aggregate Functions: COUNT, SUM, AVG, MIN, and MAX"
slug: sql-10-sql-aggregate-functions
subject: database-internals-storage
abstract: "How SQL aggregate functions collapse entire tables into single-row summaries—covering COUNT(*) vs COUNT(column) vs COUNT(DISTINCT), SUM expressions for total revenue, AVG with ROUND(), and MIN/MAX on product prices."
tags:
  - sql
  - database
  - postgresql
  - aggregate-functions
  - analytics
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
> This lesson covers **Chapter 10: SQL Aggregate Functions** (`03:37:50`) from the PostgreSQL & SQL course. Instead of returning dozens of individual rows, aggregate functions summarize many rows into a single metric.

## What Aggregation Means

Imagine tracking campus placements for 5 students: you can ask for the total package (`SUM`), the average CTC (`AVG`), the lowest package (`MIN`), the highest package (`MAX`), or simply how many students were placed (`COUNT`). In SQL, **aggregate functions** take a column (or rows) across a table and collapse them into a single summary value.

---

## `COUNT`: Total Rows vs. Non-Null Values vs. Unique Values

There are three common ways to use `COUNT(...)`, and they behave differently when `NULL` or duplicate values exist:

| Expression | What It Counts | Result on Course Dataset |
| :--- | :--- | :--- |
| `COUNT(*)` | Every row in the table (including rows with `NULL` fields) | `21` customers |
| `COUNT(phone)` | Only rows where `phone` is **not `NULL`** | `11` customers (since 10 lack a phone number) |
| `COUNT(DISTINCT country)` | Unique non-null values in `country` | `6` countries |

Look closely at `COUNT(DISTINCT country)`:

```sql
SELECT COUNT(DISTINCT country)
FROM customers;
-- Returns: 6
```

Previously, `SELECT DISTINCT country FROM customers;` returned 6 rows (`USA`, `Brazil`, `Canada`, `India`, `Poland`, `Spain`). Wrapping `DISTINCT country` inside `COUNT(...)` collapses those 6 rows into the single number `6`.

---

## `SUM`: Calculating Total Revenue Across All Orders

Suppose a business requirement asks:

> *"Give me total revenue across all orders till now."*

Looking at `orders`, there is no quantity or line-item selling price—those live inside `order_items` (`quantity` and `unit_price`). First, you can compute the row-level selling value inside a regular `SELECT`:

```sql
SELECT
    order_item_id,
    quantity,
    unit_price,
    quantity * unit_price AS total_selling_value
FROM order_items;
```

For instance, a row with `quantity = 2` and `unit_price = 42` gives `84`, and `1 * 1699` gives `1699`. To add up all those line-item totals across the entire table, pass the expression straight into `SUM(...)`:

```sql
SELECT SUM(quantity * unit_price) AS total_revenue
FROM order_items;
-- Returns: 4037.48
```

---

## `AVG` and `ROUND`: Average Product Price

To compute the average price across all 33 products (`SUM(price) / COUNT(*)`), use `AVG(price)`:

```sql
SELECT AVG(price)
FROM products;
-- Returns: 160.8430...
```

To format decimals cleanly to 2 decimal places, wrap it in PostgreSQL's numeric utility function `ROUND(value, decimals)`:

```sql
SELECT ROUND(AVG(price), 2) AS avg_price
FROM products;
-- Returns: 160.84
```

> [!IMPORTANT]
> `ROUND` is a **numeric utility (scalar) function**, not an aggregate function—`AVG` does the aggregation, and `ROUND` formats the resulting number.

---

## `MIN` and `MAX`: Cheapest and Most Expensive Prices

Before knowing aggregates, you could find the cheapest or priciest product by sorting and limiting:

```sql
SELECT price FROM products ORDER BY price ASC LIMIT 1;   -- 100
SELECT price FROM products ORDER BY price DESC LIMIT 1;  -- 349
```

With `MIN` and `MAX`, you get both metrics in a single query without `ORDER BY` or `LIMIT`:

```sql
SELECT
    MIN(price) AS min_price,
    MAX(price) AS max_price
FROM products;
-- min_price: 100, max_price: 349
```

---

## Putting All Five Together in One Dashboard Query

You can combine multiple aggregate functions in a single `SELECT` to collapse the entire `products` table (33 rows) into one executive stats row:

```sql
SELECT
    COUNT(*) AS total_products,
    ROUND(AVG(price), 2) AS avg_price,
    MIN(price) AS min_price,
    MAX(price) AS max_price,
    SUM(stock_quantity) AS total_stock
FROM products;
```

This returns `total_products = 33`, `avg_price = 160.84`, `min_price = 100`, `max_price = 349`, and `total_stock` summed across all products in one pass. In the next chapter, we break out of single-row global summaries using `GROUP BY` and `HAVING`.
