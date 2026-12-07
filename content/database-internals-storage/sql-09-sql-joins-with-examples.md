---
title: "Chapter 09: SQL Joins with Examples: Negative Lookups, Multi-Table Chains, and Self Joins"
slug: sql-09-sql-joins-with-examples
subject: database-internals-storage
abstract: "Apply SQL joins to realistic queries—finding customers without orders, spotting unpaid orders via LEFT JOIN + IS NULL, chaining five e-commerce tables in order, and writing a self-join for employees and their managers."
tags:
  - sql
  - database
  - postgresql
  - joins
  - self-join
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
> This lesson covers **Chapter 9: SQL Joins with Examples** (`03:20:02`) from the PostgreSQL & SQL course. Knowing join definitions isn't enough until you can look at a business question and immediately pick the right join, join order, and filter.

## Example 1: Finding Customers Who Have Not Placed Any Order

> *"Give me all customers who did not place any order."*

Notice this is a **negative requirement**: the target customers have **zero** rows in `orders`.

- If you start with `INNER JOIN orders`, PostgreSQL drops customers like Thomas, John, and Sophia because they have no matching `order_id`—completely defeating the question!
- Instead, use `LEFT JOIN` with `customers` on the left so non-ordering customers remain in the result with `NULL` in every `orders` column, then filter on a joined `orders` column:

```sql
SELECT
    c.customer_id,
    c.first_name,
    c.last_name,
    c.email
FROM customers AS c
LEFT JOIN orders AS o
    ON o.customer_id = c.customer_id
WHERE o.status IS NULL;
```

This highlights two big lessons:
1. For "records in A missing in B" queries, `LEFT JOIN ... WHERE B.col IS NULL` is the go-to pattern.
2. You can query from `customers` while filtering in `WHERE` using columns from any joined table (`o.status`).

*(As noted in the previous chapter, `INNER`, `LEFT`, and `FULL OUTER` handle practically every real-world requirement—you rarely need `RIGHT JOIN`.)*

---

## Example 2: Finding Unpaid Orders

> *"Give me orders which have not been paid."*

This follows the exact same negative-lookup logic: every order in `orders` should be kept, and we want only the ones lacking a matching record in `payments`:

```sql
SELECT
    o.order_id,
    o.customer_id,
    o.order_date,
    o.status
FROM orders AS o
LEFT JOIN payments AS p
    ON p.order_id = o.order_id
WHERE p.payment_id IS NULL;
```

Orders with a `payment_id` are excluded; orders where `p.payment_id IS NULL` are your unpaid orders.

---

## Example 3: Chaining Five Tables for Order History

Now let's tackle a realistic admin-panel / order-history query:

> *"Give info about all orders in the database—including the order items in each order, the products in those items, each product's category, and the customer who placed the order."*

Here is how to think through the **join chain**:
1. Start from `orders AS o` (has `customer_id`, does **not** have `product_id`).
2. Join `order_items AS oi` on `oi.order_id = o.order_id` (either `LEFT JOIN` or `INNER JOIN` works here since `order_items.order_id` is `NOT NULL` with `ON DELETE CASCADE`).
3. **Only after** joining `oi` can you join `products AS p` on `p.product_id = oi.product_id`. Trying to join `products` before `order_items` would fail because `oi` is not yet in scope!
4. **Only after** joining `p` can you join `categories AS c` on `c.category_id = p.category_id`.
5. Finally, join `customers AS cu` on `cu.customer_id = o.customer_id` directly from `o`.

```sql
SELECT
    o.order_id,
    o.status AS order_status,
    oi.product_id,
    oi.unit_price,
    p.product_name,
    p.price,
    c.category_name,
    cu.first_name,
    cu.last_name
FROM orders AS o
LEFT JOIN order_items AS oi
    ON oi.order_id = o.order_id
LEFT JOIN products AS p
    ON p.product_id = oi.product_id
LEFT JOIN categories AS c
    ON c.category_id = p.category_id
LEFT JOIN customers AS cu
    ON cu.customer_id = o.customer_id;
```

When you run this query, notice how a single `order_id` can appear on two rows—for example, Carla buying both *Learning SQL* and *Atomic Habits* (both in `Books`) in the same order, and even seeing a catalog `price` of `116` alongside a discounted `unit_price` of `16`. That entire granular view is produced in one SQL query.

---

## Example 4: Self Join — Employees and Their Managers

> *"Give info about employees including their manager's info."*

In our `employees` table, `manager_id` is a **self-referencing foreign key** pointing back to `employees.employee_id`—because every manager is themselves an employee. To pull the manager's name onto the same row as their direct report, join `employees` **to itself** using two distinct table aliases (`emp` and `manager_table`):

```sql
SELECT
    emp.first_name AS "Employee First Name",
    emp.last_name AS "Employee Last Name",
    manager_table.first_name AS "Manager First Name",
    manager_table.last_name AS "Manager Last Name"
FROM employees AS emp
LEFT JOIN employees AS manager_table
    ON emp.manager_id = manager_table.employee_id;
```

Using `LEFT JOIN` guarantees top-level employees whose `manager_id` is `NULL` still appear in the output with `NULL` manager columns, while everyone else gets their manager's full name right next to theirs.
