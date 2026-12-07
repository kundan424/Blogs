---
title: "Chapter 07: DQL - Data Query Language: SELECT, Filtering, Sorting, and Pagination"
slug: sql-07-dql-and-pagination
subject: database-internals-storage
abstract: "Master Data Query Language (DQL) in PostgreSQL—SELECT column projections, aliases and identifier quoting, DISTINCT, WHERE filtering (AND, OR, NOT, BETWEEN, IN, LIKE, IS NULL, COALESCE), multi-column ORDER BY sorting, LIMIT/OFFSET top-N queries, and backend pagination math."
tags:
  - sql
  - database
  - postgresql
  - dql
  - pagination
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 08m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

> [!NOTE]
> This lesson covers **Chapter 7: DQL - Data Query Language and Pagination** (`02:07:27`) from the PostgreSQL & SQL course. Having built and seeded our e-commerce database, we now focus on the half of SQL you use every day: querying, filtering, transforming nulls, sorting, and paginating data cleanly.

## Column Selection, Aliases, and Quotes

When querying a table, remember a subtle distinction: in `SELECT * FROM products;`, the `*` means **"give me all columns"**—not "give me all data." Choosing explicit columns keeps analytics and API payloads focused:

```sql
SELECT product_id, product_name, stock_quantity
FROM products;
```

### Renaming Output Columns with `AS`

You can rename any column in the result set using an alias (`AS`):

```sql
SELECT product_name AS p_name, stock_quantity
FROM products;
```

### Single Quotes vs. Double Quotes in PostgreSQL

- **Single quotes (`'...'`)** represent **string literals** (values inside `WHERE` or `INSERT`).
- **Double quotes (`"..."`)** are reserved for **identifiers** (table or column names) when you need to preserve uppercase letters or spaces. Without double quotes, PostgreSQL folds `AS productName` down to lowercase `productname`:

```sql
SELECT product_name AS "Product Name"
FROM products;
```

---

## Removing Duplicate Values with `DISTINCT`

Suppose you want to know which **unique countries** your customers come from—without caring how many customers live in each country:

```sql
SELECT DISTINCT country
FROM customers;
```

Instead of repeating `USA` or `India` multiple times, `DISTINCT` deduplicates the projected column and returns each country once (`USA`, `Brazil`, `Canada`, `India`, `Poland`, `Spain`).

---

## Filtering Rows with `WHERE`

Fetching every row in a table rarely reflects real application needs. The `WHERE` clause filters rows based on conditions.

### Comparison & Logical Operators (`AND`, `OR`, `NOT`)

```sql
-- Products priced strictly above 200
SELECT *
FROM products
WHERE price > 200;

-- Both conditions must be true (in stock AND priced under 150)
SELECT *
FROM products
WHERE stock_quantity > 0 AND price < 150;

-- Either condition can be true (out of stock OR priced under 150)
SELECT *
FROM products
WHERE stock_quantity = 0 OR price < 150;
```

Notice that with `OR`, an out-of-stock item priced at `334` still qualifies because its `stock_quantity = 0` condition is `true`.

To invert a boolean flag like `is_active`, you can write `WHERE is_active = false`, or use the cleaner, English-like `NOT` operator:

```sql
SELECT *
FROM products
WHERE NOT is_active;
```

### Range Filtering with `BETWEEN`

Instead of repeating the column name in `WHERE price >= 120 AND price <= 200`, SQL gives you `BETWEEN`:

```sql
SELECT *
FROM products
WHERE price BETWEEN 120 AND 200;
```

> [!IMPORTANT]
> Both endpoints of `BETWEEN a AND b` are **inclusive** (`>= a` and `<= b`). In our dataset, a product priced at exactly `145` appears whether you query `BETWEEN 145 AND 200` or `BETWEEN 120 AND 145`.

### Matching Lists with `IN`

When filtering across several categories, chaining `OR` quickly becomes noisy:

```sql
-- Verbose OR chain
SELECT * FROM products
WHERE category_id = 1 OR category_id = 3 OR category_id = 4;

-- Clean IN list (same syntax used inside CHECK constraints!)
SELECT * FROM products
WHERE category_id IN (1, 3, 4, 5);
```

---

## Pattern Matching Text with `LIKE`

Suppose we insert a few `"Wireless ..."` products (`'Wireless Keyboard'`, `'Wireless Light'`, `'Wireless Headphones'`) alongside `'Wireless Mouse'` and want to search by partial name using `LIKE` and the `%` wildcard (matching zero or more arbitrary characters):

```sql
-- Starts with 'Wireless'
SELECT *
FROM products
WHERE product_name LIKE 'Wireless%';

-- Starts with 'Wireless M' (matches only Wireless Mouse)
SELECT *
FROM products
WHERE product_name LIKE 'Wireless M%';

-- Contains 'less' anywhere in the name
SELECT *
FROM products
WHERE product_name LIKE '%less%';
```

Without `%`, `WHERE product_name LIKE 'Wireless'` looks for an **exact match** of `'Wireless'` and returns nothing. And notice `'%less%'` matches both all `'Wireless ...'` products **and** `'Stainless Steel Kettle'`!

---

## Filtering and Formatting `NULL`: `IS NULL` and `COALESCE`

A classic beginner bug is comparing `NULL` with `=`:

```sql
-- BUG: Returns 0 rows even when customers lack phone numbers!
SELECT * FROM customers WHERE phone = NULL;

-- CORRECT: Use IS NULL / IS NOT NULL
SELECT * FROM customers WHERE phone IS NULL;
SELECT * FROM customers WHERE phone IS NOT NULL;
```

When displaying optional columns like `phone` and `city` in a UI or report, you often want friendly placeholder text instead of raw `NULL`s. `COALESCE` takes an expression and falls back to the replacement value whenever the expression is `NULL`:

```sql
SELECT
    first_name,
    last_name,
    COALESCE(phone, 'Phone number unavailable') AS phone_name,
    COALESCE(city, 'No city') AS city_name
FROM customers;
```

For a customer like Noah who has neither a phone number nor a city, `COALESCE` outputs `'Phone number unavailable'` and `'No city'` under clean aliased headings.

---

## Sorting Results with `ORDER BY`

Use `ORDER BY` with `ASC` (ascending, lowest first) or `DESC` (descending, highest first):

```sql
-- Cheapest to most expensive
SELECT * FROM products ORDER BY price ASC;

-- Most expensive first
SELECT * FROM products ORDER BY price DESC;
```

You can sort by multiple columns with independent directions—for example, grouping categories in ascending or descending order while sorting prices inside each category:

```sql
-- Sort by category_id ascending, then price ascending within each category
SELECT * FROM products
ORDER BY category_id ASC, price ASC;

-- Category IDs highest-to-lowest, cheapest items first inside each category
SELECT * FROM products
ORDER BY category_id DESC, price ASC;
```

---

## Top-N Queries & Pagination (`LIMIT` and `OFFSET`)

### Top 5 / Top 10 Queries

Combine `ORDER BY` and `LIMIT` to grab leaderboard or "top expensive products" lists:

```sql
-- Top 5 most expensive products
SELECT *
FROM products
ORDER BY price DESC
LIMIT 5;

-- Top 10 most expensive products
SELECT *
FROM products
ORDER BY price DESC
LIMIT 10;
```

### How Backend Pagination Works with `LIMIT` & `OFFSET`

Suppose our catalog has **33 products** sorted consistently by `product_id`, and the frontend displays **5 products per page** (or **10 per page**).

- **`LIMIT`**: Maximum number of rows to return for a single page.
- **`OFFSET`**: How many leading rows to **skip** before starting to collect rows.

```sql
-- Page 1 (rows 1–5): skip 0
SELECT * FROM products ORDER BY product_id LIMIT 5 OFFSET 0;

-- Page 2 (rows 6–10): skip 5
SELECT * FROM products ORDER BY product_id LIMIT 5 OFFSET 5;

-- Page 3 (rows 11–15): skip 10
SELECT * FROM products ORDER BY product_id LIMIT 5 OFFSET 10;
```

If we switch to **10 products per page**, Page 1 uses `LIMIT 10 OFFSET 0` (IDs `1–10`), Page 2 uses `LIMIT 10 OFFSET 10` (IDs `11–20`), and Page 3 uses `LIMIT 10 OFFSET 20` (IDs `21–30`).

### Converting Human `page` Numbers into SQL `OFFSET`

Users expect page numbers (`1`, `2`, `3`), not SQL offsets (`0`, `10`, `20`). SQL knows nothing about "pages," so your backend API converts the incoming `page` parameter using one clean formula:

```text
offset = (page - 1) * limit
```

With `limit = 10`:

| User `page` | Calculation `(page - 1) * 10` | SQL `OFFSET` | Returned Product IDs |
| :---: | :--- | :---: | :--- |
| `1` | `(1 - 1) * 10` | `0` | `1 – 10` |
| `2` | `(2 - 1) * 10` | `10` | `11 – 20` |
| `3` | `(3 - 1) * 10` | `20` | `21 – 30` |

> [!TIP]
> Always pair `LIMIT` and `OFFSET` with a deterministic `ORDER BY` (such as `ORDER BY product_id`), otherwise PostgreSQL does not guarantee consistent row ordering between page requests.
