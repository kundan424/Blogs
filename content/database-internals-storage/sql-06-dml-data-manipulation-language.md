---
title: "Chapter 06: DML - Data Manipulation Language: INSERT, UPDATE, and DELETE"
slug: sql-06-dml-data-manipulation-language
subject: database-internals-storage
abstract: "How Data Manipulation Language (INSERT, UPDATE, DELETE) populates, modifies, and removes rows safely in PostgreSQL—using an e-commerce schema with constraints, expressions, bulk updates, and ON DELETE CASCADE."
tags:
  - sql
  - database
  - postgresql
  - dml
  - crud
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
> This lesson covers **Chapter 6: DML - Data Manipulation Language** (`01:28:51`) from the PostgreSQL & SQL course. Before manipulating rows, we walk through the full e-commerce schema we will query for the rest of the course, then practice `INSERT`, `UPDATE`, and `DELETE` with real constraint and cascade behavior.

## Setting Up the E-Commerce Schema & Thought Process

Up until now we created small standalone tables like `departments` and `employees`. For querying, joins, aggregations, and window functions, we want realistic interconnected tables with non-zero rows (`categories`, `products`, `customers`, `orders`, `order_items`, and `payments`). Notice the business logic encoded directly into the columns:

| Table | Key Design & Constraints | Why It Is Modeled That Way |
| :--- | :--- | :--- |
| `categories` | `category_id SERIAL PRIMARY KEY`, `category_name ... UNIQUE NOT NULL`, `description` | Duplicate category names must be rejected at the DB layer |
| `products` | `price NUMERIC(10, 2) NOT NULL CHECK (price > 0)`, `stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)`, `is_active BOOLEAN DEFAULT true`, `created_at DATE NOT NULL DEFAULT CURRENT_DATE` | Prices cannot be zero/negative; new products default to `0` stock (`>= 0` allows out-of-stock) and today's date |
| `customers` | `customer_id SERIAL PRIMARY KEY`, `email ... NOT NULL UNIQUE`, nullable `phone`/`city`, `country ... NOT NULL DEFAULT 'USA'`, `signup_date DATE NOT NULL DEFAULT CURRENT_DATE`, `loyalty_points INT NOT NULL DEFAULT 0`, `referred_by INT REFERENCES customers(customer_id)` | Phone and city are optional; `referred_by` is a self-referencing foreign key pointing to an existing customer who referred them |
| `orders` | `order_id SERIAL PRIMARY KEY`, `customer_id INT NOT NULL REFERENCES customers(customer_id)`, nullable `employee_id INT REFERENCES employees(employee_id)`, `order_date DATE DEFAULT CURRENT_DATE`, `status ... DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled', 'refunded'))`, optional `shipping_city`, `notes` | Every order belongs to a customer, whereas `employee_id` is `NULL` for online website checkouts and populated when an in-store employee creates the invoice |
| `order_items` | `order_item_id SERIAL PRIMARY KEY`, `order_id INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE`, `product_id`, `quantity INT NOT NULL CHECK (quantity > 0)`, `unit_price NUMERIC` | One parent order contains multiple cart items; `unit_price` preserves the discounted/coupon price paid (e.g. a ₹100 item bought with an ₹80 coupon records `unit_price = 20`) |
| `payments` | `payment_id SERIAL PRIMARY KEY`, `order_id INT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE`, `payment_date DATE NOT NULL`, `amount NUMERIC CHECK (amount > 0)`, `CHECK` on `payment_method` (card, PayPal, UPI, gift card) and `status` (success, failed, refund initiated) | Deleting a parent order removes its payment records via `ON DELETE CASCADE` |

> [!TIP]
> Think of `ON DELETE CASCADE` like **dominoes**: deleting the parent row in `orders` knocks down all dependent child rows in `order_items` and `payments` automatically at the database level, preventing orphaned line items that belong to no order.

After running the setup script and checking row counts (`employees`: 8, `categories`: 6, `products`: 30+, `customers`: 20+, etc.), our tables have real data to manipulate.

---

## `INSERT`: Adding New Rows to a Table

Data Manipulation Language (**DML**) deals with adding, modifying, and removing **data** inside tables whose structure was already defined by DDL.

### Inserting a Single Row

To insert a row, specify the target table, the columns you want to fill, and `VALUES (...)` in the exact same order:

```sql
INSERT INTO customers (first_name, last_name, email, phone, city, country)
VALUES ('John', 'Doe', 'john.doe@gmail.com', '9876543210', 'Mumbai', 'India');
```

Notice what we intentionally left out:

- **`customer_id`**: Declared as `SERIAL PRIMARY KEY`, so PostgreSQL auto-increments it (`20`, `21`, etc.).
- **`signup_date` & `loyalty_points`**: Have `DEFAULT CURRENT_DATE` and `DEFAULT 0`, so PostgreSQL fills those in automatically.
- **`referred_by`**: Nullable with no `DEFAULT`, so it becomes `NULL` when omitted.

> [!IMPORTANT]
> SQL maps values to columns strictly **by position**, not by semantic meaning. If you list `(first_name, email)` and pass `('john.doe@gmail.com', 'John')`, SQL happily puts the email string into `first_name` as long as both match the `VARCHAR` data type.

Running `SELECT * FROM customers;` confirms John Doe appears at the bottom with today's `signup_date`, `loyalty_points = 0`, and `referred_by = NULL`.

### Inserting Multiple Rows in One Statement

Writing separate `INSERT` statements for dozens of rows is tedious. Since the keyword is plural (`VALUES`), you can pass comma-separated tuples in a single query:

```sql
INSERT INTO categories (category_name, description)
VALUES
    ('Dairy', 'Dairy products'),
    ('Electronics', 'Tech products'),
    ('Clothing', 'Clothes description');
```

If `'Electronics'` and `'Clothing'` already exist in `categories`, PostgreSQL rejects the statement immediately because `category_name` has a `UNIQUE` constraint—preventing duplicate/corrupted categories. Replacing the duplicates with fresh categories succeeds:

```sql
INSERT INTO categories (category_name, description)
VALUES
    ('Dairy', 'Dairy products'),
    ('Gym', 'Gym products'),
    ('Cold Drinks', 'Cold drinks description');
```

Querying `SELECT * FROM categories;` shows the newly inserted rows appended with sequential IDs (`9`, `10`, `11`).

---

## `UPDATE`: Modifying Existing Rows

Unlike `INSERT INTO`, `UPDATE` acts on rows that already exist:

```sql
UPDATE products
SET stock_quantity = 50
WHERE product_id = 1;
```

Here, only the Wireless Mouse (`product_id = 1`) has its `stock_quantity` changed from `120` to `50`.

### `UPDATE` Without `WHERE` (and Using Column Expressions)

Omitting `WHERE` is completely valid SQL—and either **very useful** or **very dangerous** depending on your intent, because it updates **every row in the table**:

```sql
-- Example 1: Store shut down, mark every product inactive
UPDATE products
SET is_active = false;

-- Example 2: Inflation adjustment, increase every product's price by 100
UPDATE products
SET price = price + 100;
```

Notice that `SET price = price + 100` uses an **expression** based on each row's current `price` rather than a hardcoded literal (`79 -> 179`, `34 -> 134`, `249 -> 349`). You can combine expressions with `WHERE` to target a single item—for example, raising only the USB-C Hub (`product_id = 3`) by another 200 (`134 -> 334`):

```sql
UPDATE products
SET price = price + 200
WHERE product_id = 3;
```

---

## `DELETE`: Removing Rows & Watching `ON DELETE CASCADE`

Removing rows uses `DELETE FROM <table>` paired with a `WHERE` filter:

```sql
DELETE FROM departments
WHERE department_id = 4;
```

> [!CAUTION]
> Just like `UPDATE`, running `DELETE FROM departments;` **without a `WHERE` clause** is valid SQL—and will **wipe every single row** in the table. Always double-check your `WHERE` condition before executing a `DELETE`.

### Testing `ON DELETE CASCADE` in Practice

Recall that `order_items.order_id` was defined with `REFERENCES orders(order_id) ON DELETE CASCADE`. Let's verify what happens when we delete a parent order:

1. First check the child rows for `order_id = 1`:

```sql
SELECT *
FROM order_items
WHERE order_id = 1;
```

This returns two line items (`order_item_id` 1 and 2, with unit prices `19` and `74`).

2. Delete the parent order:

```sql
DELETE FROM orders
WHERE order_id = 1;
```

3. Query `orders` and `order_items` again:
   - In `orders`, row `1` is gone (rows now begin at `order_id = 2`).
   - In `order_items`, `SELECT * FROM order_items WHERE order_id = 1;` returns **0 rows**—both `order_item_id` 1 and 2 were automatically removed by PostgreSQL because of `ON DELETE CASCADE`.

---

## Summary: What Makes a Query DML?

| Statement | Role | Always Needs `WHERE`? |
| :--- | :--- | :--- |
| `INSERT INTO ... VALUES (...)` | Adds one or multiple new rows | N/A |
| `UPDATE ... SET ...` | Modifies column values on existing rows | Almost always (unless updating every row intentionally) |
| `DELETE FROM ...` | Removes existing rows | Almost always (unless emptying the whole table intentionally) |

DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) defines and reshapes table **structures**; DML (`INSERT`, `UPDATE`, `DELETE`) populates and mutates the **records** inside them.
