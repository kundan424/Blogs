---
title: "Chapter 14: SQL Window Functions: OVER, PARTITION BY, ROW_NUMBER, RANK, and DENSE_RANK"
slug: sql-14-sql-window-functions
subject: database-internals-storage
abstract: "Compute aggregations and rankings across row windows without collapsing your table—comparing GROUP BY vs OVER (PARTITION BY), whole-table OVER (), and tie-handling across ROW_NUMBER(), RANK(), and DENSE_RANK()."
tags:
  - sql
  - database
  - postgresql
  - window-functions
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
> This lesson covers **Chapter 14: SQL Window Functions** (`04:59:49`) from the PostgreSQL & SQL course. Window functions calculate aggregates and rankings across partitions of rows **without collapsing the underlying rows** into fewer summary lines.

## Window Functions vs. `GROUP BY`

Suppose you want the total product price per category:

```sql
SELECT
    category_id,
    SUM(price) AS category_total_price
FROM products
GROUP BY category_id;
```

This reduces **33 product rows** down to **6 category summary rows** (e.g., Category `1` = `1663`, Category `2` = `754`). Because `GROUP BY` collapses rows, you cannot select `product_name`, `stock_quantity`, or `*` alongside `SUM(price)` without raising `column "products.product_id" must appear in the GROUP BY clause`.

Now change the requirement:

> *"Keep all 33 rows of `products` intact (do not reduce the table), and append a column next to each product showing its category's total price."*

`GROUP BY` cannot do this—**window functions** can:

```sql
SELECT
    *,
    SUM(price) OVER (PARTITION BY category_id) AS category_total_price
FROM products;
```

### How `OVER (PARTITION BY ...)` Works

1. **`PARTITION BY category_id`** slices the result set into logical windows—one window for all `category_id = 1` rows, one for `category_id = 2`, and so on.
2. **`SUM(price)`** runs across all rows inside each window (`1663` for Category `1`).
3. Instead of shrinking the window to one row, PostgreSQL attaches `1663` onto **every individual row** in Category `1` while keeping every product column (`*`) intact.

---

## Whole-Table Windows with Empty `OVER ()`

What if the requirement removes categories altogether?

> *"Without collapsing the table, show the overall average product price next to every product row."*

Just as omitting `GROUP BY` aggregates across the whole table, leaving `OVER ()` empty (with no `PARTITION BY`) treats the **entire table** as a single window:

```sql
SELECT
    product_name,
    price,
    ROUND(AVG(price) OVER (), 2) AS overall_avg_price
FROM products;
```

Every row preserves its individual `product_name` and `price`, while `overall_avg_price` repeats the global average across all 33 rows.

---

## Ranking Functions: `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()`

Now suppose you want to rank every product from **most expensive (`1`)** to **least expensive (`33`)**.

Simply calling `ROW_NUMBER() OVER ()` assigns numbers in arbitrary scan order (`334` might get `1`, `100` gets `2`, `200` gets `3`). You must pass `ORDER BY` inside `OVER (...)`—and specify `DESC` (default `ASC` gives rank `1` to the cheapest `100` product instead of the priciest `349` product):

```sql
SELECT
    product_name,
    price,
    ROW_NUMBER() OVER (ORDER BY price DESC) AS row_num,
    RANK() OVER (ORDER BY price DESC) AS rank_num,
    DENSE_RANK() OVER (ORDER BY price DESC) AS dense_rank_num
FROM products;
```

### How Ties Differ (`price = 149` Appears Twice)

When two products tie at exactly **`149`**, the three ranking functions handle the tie differently:

| Product Price | `ROW_NUMBER()` | `RANK()` | `DENSE_RANK()` |
| :---: | :---: | :---: | :---: |
| Next higher item (`> 149`) | `14` | `14` | `14` |
| Tied item A (`149`) | **`15`** | **`15`** | **`15`** |
| Tied item B (`149`) | **`16`** | **`15`** | **`15`** |
| Next lower item (`< 149`) | `17` | **`17`** *(skips 16)* | **`16`** *(no gap)* |

- **`ROW_NUMBER()`**: Forces unique sequential numbers (`15`, `16`) even on ties.
- **`RANK()`**: Shares rank `15` for both tied rows, then skips `16` and resumes at `17` (Olympic-style ranking).
- **`DENSE_RANK()`**: Shares rank `15` for both tied rows, then resumes immediately at `16` without leaving gaps.

> [!TIP]
> You can combine `PARTITION BY` and `ORDER BY` inside the same `OVER (...)` clause—for example, `RANK() OVER (PARTITION BY category_id ORDER BY price DESC)` to rank products within each category, or `SUM(amount) OVER (ORDER BY tx_date)` for cumulative bank-transaction running totals.
