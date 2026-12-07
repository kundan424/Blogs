---
title: "Chapter 02: SQL Course Overview: Roadmap & Scope"
slug: sql-02-course-overview-and-roadmap
subject: database-internals-storage
abstract: "Complete roadmap of the SQL curriculum—what each section covers from DBMS fundamentals and PostgreSQL Docker setup through DDL, DML, DQL, pagination, Joins, Aggregates, Subqueries, CTEs, Window Functions, UNION, and Indexes—plus what is intentionally excluded."
tags:
  - sql
  - database
  - postgresql
  - roadmap
  - learning-guide
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 05m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: guide
---

# Chapter 02: SQL Course Overview: Roadmap & Scope

In this course, you will go from absolute database basics to writing **beginner, intermediate, and advanced SQL queries** confidently. Even more important than syntax is the **thought process**:

> You never need to memorize SQL clauses by heart. For every requirement, we will read the problem statement, break it into small logical chunks, build each chunk step by step, and combine them into the final query.

Before starting Lesson 1, let's map out **both** what this course covers completely and which database-internals topics sit outside its scope.

---

## 1. What This Course Covers (Chapter-by-Chapter)

1. **Theory & Query Anatomy (`What is SQL?`):**
   - What Data, Databases, and a **DBMS** are, and exactly where SQL fits.
   - High-level anatomy of an SQL statement: reserved **keywords**, **identifiers**, **operators**, and **conditions** (examined in depth as the course progresses).
2. **Environment Setup (`Database Setup and Connection`):**
   - Spinning up **PostgreSQL** quickly using **Docker** (avoiding OS-specific install hassles).
   - Creating your database inside the container, connecting it inside **VS Code** (`SQLTools`), and running a pre-seeded `.sql` script so you don't insert sample records manually.
3. **DDL — Data Definition Language:**
   - Creating simple and complex tables (`CREATE TABLE`), altering schemas (`ALTER TABLE`), column **data types**, built-in and custom **constraints**, and **foreign-key relationships**—discovering *why* it's called DDL without rote memorization.
4. **DML — Data Manipulation Language:**
   - Inserting, updating, and deleting records (`INSERT`, `UPDATE`, `DELETE`) inside your tables—and understanding why these form DML.
5. **DQL — Data Query Language:**
   - Writing `SELECT` statements, filtering rows, chaining conditions, comparison operators, **`DISTINCT`**, **`IN`**, **`BETWEEN`**, **`LIKE`**, and **`COALESCE`**.
6. **Sorting & Pagination:**
   - **`ORDER BY`**, **`LIMIT`**, and **`OFFSET`**.
   - Deriving the step-by-step pagination formula translating a frontend page number (for example, *Page 4*) straight into an SQL `LIMIT` + `OFFSET` query.
7. **SQL Joins:**
   - Reaching true intermediate SQL fluency: **`INNER JOIN`**, **`LEFT JOIN`**, **`RIGHT JOIN`**, **`FULL OUTER JOIN`**, and **`CROSS JOIN`**.
   - Taught with animated row-matching visuals and scenario-based reasoning so you know *why* a join fits each problem.
8. **Aggregate Functions, `GROUP BY` & `HAVING`:**
   - Real-world reporting calculations (total sales, total inventory stock/value), grouping rows with **`GROUP BY`**, filtering groups with **`HAVING`** vs. **`WHERE`**, and combining Joins + Grouping + Filtering in real scenarios.
9. **SQL Subqueries:**
   - Nested queries inside **`WHERE`**, inside **`FROM`**, **scalar subqueries**, and comparison subqueries.
10. **Common Table Expressions (CTEs):**
    - Writing readable CTEs, chaining multiple CTEs, reusing results, and solving the exact same problem with both a Subquery and a CTE to see why CTEs win on readability and reusability.
11. **Window Functions:**
    - Advanced analytics with **`PARTITION BY`**, **`ROW_NUMBER()`**, **`RANK()`**, and **`DENSE_RANK()`**—comparing all three side by side on the same example so their differences never blur again.
12. **Set Operations & High-Level Indexes:**
    - **`UNION`** and **`UNION ALL`** (covered concisely at a high level since they appear less frequently day-to-day).
    - High-level introduction to **`CREATE INDEX`** syntax.

Notice that the core chapters above (**DQL, Joins, Aggregates, Subqueries, CTEs, Window Functions**) represent **90–95%** of the SQL you write in day-to-day engineering work!

---

## 2. What This Course Intentionally Does NOT Cover (And Why)

Because SQL queries and **database internals / infrastructure** often get lumped together, this course deliberately keeps the focus sharp on **writing SQL**:

| Excluded Topic | Why It Is Out of Scope Here |
| :--- | :--- |
| **Database Design & Normalization** | Schema architecture (designing tables/foreign keys for Twitter, Instagram, or e-commerce) is an architectural design discipline, not SQL query execution. |
| **Deep Index Internals** | Only high-level index creation is introduced; B-Tree internals, planner index selection, and cost models deserve a dedicated course. |
| **Query Optimization & Maintenance** | Commands like `EXPLAIN`, `EXPLAIN ANALYZE`, and `VACUUM` belong to debugging and performance tuning. |
| **Transactions & ACID Properties** | Isolation levels and transactional guarantees require their own deep-dive course. |
| **Concurrency Control (`MVCC`)** | Multi-Version Concurrency Control is engine-specific (PostgreSQL internals), not general SQL syntax. |
| **DBA, Backups, Recovery & Replication** | Server operations and infrastructure administration live outside developer SQL. |
| **Advanced DB Objects** | Stored procedures, custom DB functions, Views, and Materialized Views are best learned on the job once core SQL is rock solid. |

---

## 3. Recommended Learning Strategy

Finish the fundamentals in sequence first, then solve all matching challenges on **Chai SQL Lab** to lock in confidence. Once your core SQL thinking is strong, database internals (indexing, transactions, MVCC, and query plans) will click effortlessly.

---

## Key Takeaways

- **90–95% Production Coverage:** Setup, DDL, DML, DQL, Pagination, Joins, Aggregates/`GROUP BY`/`HAVING`, Subqueries, CTEs, Window Functions, `UNION`, and high-level Indexes form nearly all everyday SQL work.
- **No Memorization Needed:** Every topic is taught by breaking requirements into small logical chunks and assembling queries incrementally.
- **Clear Boundaries:** DBA operations, normalization, `EXPLAIN ANALYZE`, MVCC, and ACID internals are separated out so you master the SQL language cleanly first.
