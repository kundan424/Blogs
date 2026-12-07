---
title: "Chapter 03: What Is SQL? Data, DBMS & Declarative Queries"
slug: sql-03-what-is-sql-dbms-and-declarative-queries
subject: database-internals-storage
abstract: "First-principles look at Data vs. Persistent Storage (RAM vs. HDD/SSD), why a DBMS beats raw JSON files at scale, RDBMS tables and Foreign Keys (Products & Categories), SQL as the CRUD & schema interface, Declarative SQL vs. Imperative JavaScript, and PostgreSQL vs. MySQL dialect differences."
tags:
  - sql
  - database
  - dbms
  - rdbms
  - postgresql
  - declarative
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 06m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

# Chapter 03: What Is SQL? Data, DBMS & Declarative Queries

Before writing SQL queries, let's clarify **where SQL actually sits** inside an application architecture—starting from raw **data**, moving through **persistent storage** and the **DBMS**, and ending with why SQL feels so concise compared to languages like JavaScript or Java.

---

## 1. Data, Persistence (`RAM` vs. `Disk`) & CRUD

Suppose you are building an e-commerce website. Your platform handles **products**, **categories**, **customers**, and **orders**. Every piece of information here is **data**—spanning multiple data types:
- **Text** (product names, customer emails)
- **Numbers** (prices, stock counts)
- **Booleans** (flags such as `is_in_stock`)
- **Dates** (order timestamps)

### Why Can't We Store Application Data in RAM?
- **RAM (Random Access Memory)** is **volatile**—if your laptop crashes or power goes out, everything in RAM disappears immediately.
- **HDDs and SSDs** provide **persistent storage**—data saved on disk survives crashes and power loss permanently.

Meanwhile, application data never sits still: users create orders, admins delete items, and carts get updated. Across any database-backed application, four core **CRUD** operations repeat constantly:
- **C**reate
- **R**ead
- **U**pdate
- **D**elete

---

## 2. Why Do We Need a DBMS? (Why Not Just Save a JSON File?)

Wait—if disks are persistent, why not dump all users into a `users.json` file on your SSD and call it a day?

For 10 users, a JSON file works. Now scale to **1 billion users**:
- Searching for one user inside a massive JSON file becomes painfully slow.
- Updating one record without corrupting the file—while **thousands of concurrent users** read and write at the same moment—breaks down completely.

You need specialized software sitting between your application and disk that stores, organizes, indexes, updates, and retrieves data reliably and fast. That software is a **Database Management System (DBMS)**.

### Important Distinction: `PostgreSQL` Is a DBMS, Not Just "a Database"
- **PostgreSQL** (alongside MySQL, Oracle, and SQL Server) is **DBMS software** running on your machine/server that writes to and reads from persistent disk storage on your behalf.
- Inside that single PostgreSQL DBMS, you can manage **multiple separate databases** (for example, an e-commerce database and a social media database).

```text
+-------------------+       SQL Queries       +----------------------+       Managed Disk I/O      +--------------------+
|    Application    |  -------------------->  |   RDBMS (PostgreSQL) |  ------------------------>  |  Persistent Disk   |
| (Backend / UI)    |  SELECT * FROM users;   |  - Manages DBs       |   Optimized file blocks    |   (HDD / SSD)      |
+-------------------+  <--------------------  |  - Handles CRUD      |  <------------------------  |  Survives crashes  |
                           Query Result       |  - Concurrency/Locks |                             +--------------------+
                                              +----------------------+
```

### Relational Databases (RDBMS) & Foreign Keys
A **Relational DBMS (RDBMS)** organizes data into **tables** built from **columns and rows**, and connects tables using **relationships**.

Consider two tables in an e-commerce store:

**`categories` table:**

| `id` *(Primary Key)* | `name` |
| :--- | :--- |
| `1` | Electronics |
| `2` | Accessories |

**`products` table:**

| `id` | `name` | `category_id` *(Foreign Key)* |
| :--- | :--- | :--- |
| `101` | Wireless Mouse | `1` |
| `102` | Mechanical Keyboard | `1` |
| `103` | USB-C | `1` |

Notice how `category_id = 1` on Wireless Mouse, Mechanical Keyboard, and USB-C points directly to the `id` (Primary Key) `1` (**Electronics**) inside `categories`. Because `category_id` references another table's Primary Key, it is called a **Foreign Key**—the core mechanism linking relational tables together.

---

## 3. Where SQL Fits

Your application cannot reach into disk directly, and it cannot speak plain English like *"Give me all users"* to PostgreSQL—the DBMS needs a structured interface it understands.

That interface is **SQL (Structured Query Language)**:

- Plain English intent: *"Give me all users."*
- SQL equivalent:
  ```sql
  SELECT * FROM users;
  ```

Beyond CRUD (`Create`, `Read`, `Update`, `Delete`), SQL is an all-rounder used to **define database structure** itself—creating tables (`CREATE TABLE`), defining column types and constraints, establishing foreign-key relationships, and adding indexes.

---

## 4. SQL Is a Declarative Language (JavaScript vs. SQL)

SQL feels remarkably clean and readable because it is primarily a **declarative language**, whereas languages like JavaScript or Java (with loops) are **imperative**.

Suppose you want: **"Give me all users whose age is greater than 20."**

### Imperative Approach (JavaScript — Telling *HOW*)
In JavaScript, you must spell out every step of execution inside the language itself:

```javascript
const users = [
  { name: "Aman", age: 24 },
  { name: "Riya", age: 18 },
  { name: "Kabir", age: 29 }
];

const result = [];
for (let i = 0; i < users.length; i++) {
  if (users[i].age > 20) {
    result.push(users[i]);
  }
}
console.log(result);
```

Here **you** control *how* the answer is built: allocate an array, loop row by row, evaluate the `if` condition, push matches, and log the output.

### Declarative Approach (SQL — Telling *WHAT*)
In SQL, you write zero loops and zero temporary buffers:

```sql
SELECT * FROM users WHERE age > 20;
```

You state **what** you want (`users` with `age > 20`). How to loop, check conditions, buffer matching rows, and return results is handled automatically by the **database's query execution engine**. That declarative nature is why even complex SQL queries stay concise and expressive.

---

## 5. SQL Portability & Vendor Dialects (`PostgreSQL` vs. `MySQL`)

Core SQL syntax transfers cleanly across major RDBMS engines (**PostgreSQL**, **MySQL**, **Oracle**, **SQL Server**)—most queries written for PostgreSQL work unchanged in MySQL.

However, individual database systems do include **minor dialect differences / extensions**. One common example is **auto-incrementing IDs**:
- **PostgreSQL:** uses **`SERIAL`** (e.g., `id SERIAL PRIMARY KEY`)
- **MySQL:** uses **`AUTO_INCREMENT`** (doesn't support PostgreSQL's `SERIAL` keyword in the same way)

Keeping an eye out for small dialect differences makes moving across SQL engines effortless.

---

## Key Takeaways

- **Persistence & CRUD:** RAM is volatile; disks (HDD/SSD) persist data permanently across **Create, Read, Update, Delete** operations.
- **DBMS vs. Database:** Software like **PostgreSQL** is a **DBMS** managing multiple structured databases on disk—handling concurrency and fast search far beyond raw JSON files.
- **RDBMS Relationships:** Tables store rows/columns and connect via **Primary Keys** and **Foreign Keys** (`products.category_id → categories.id`).
- **Declarative SQL:** SQL describes **what** result you want (leaving looping and execution strategy to the DB engine), unlike **imperative** code that specifies step-by-step *how*.
