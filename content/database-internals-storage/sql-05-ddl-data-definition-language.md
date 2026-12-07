---
title: "Chapter 05: DDL - Data Definition Language: Tables, Data Types, Constraints, and ALTER"
slug: sql-05-ddl-data-definition-language
subject: database-internals-storage
abstract: "Learn SQL query anatomy and Data Definition Language (DDL) in PostgreSQL—creating tables with SERIAL, VARCHAR, TEXT, NUMERIC, BOOLEAN, DATE, TIMESTAMP, enforcing PRIMARY KEY, UNIQUE, NOT NULL, CHECK, and FOREIGN KEY constraints, and reshaping live schemas with ALTER TABLE."
tags:
  - sql
  - database
  - postgresql
  - ddl
  - schema-design
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 07m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

> [!NOTE]
> This lesson covers **Chapter 5: DDL - Data Definition Language** (`00:44:17`) from the PostgreSQL & SQL course. Before writing our first `CREATE TABLE` statement, we break down the anatomy of an SQL query, then build and test real `departments` and `employees` schemas in PostgreSQL.

## Anatomy of an SQL Query

Before creating tables, take a high-level look at the building blocks of any SQL query:

```sql
SELECT full_name, age, email
FROM users
WHERE age > 25;
```

Every piece of this statement belongs to a specific category:

| Component | Examples in Query | Role |
| :--- | :--- | :--- |
| **Keywords** | `SELECT`, `FROM`, `WHERE` (and later `LEFT JOIN`, `GROUP BY`, `HAVING`) | Reserved words whose meaning SQL understands natively |
| **Identifiers** | `full_name`, `age`, `email`, `users` | Variable-like names identifying columns and tables |
| **Operators** | `>` (also `<`, `!=`, `=`, etc.) | Comparison or logical operations |
| **Condition** | `age > 25` | Boolean filter deciding which rows qualify |
| **Literal** | `25` | Hardcoded constant value |

---

## Creating Your First Table: `departments`

Whenever you want to store data in a relational database, you first define the table structure and every column's data type. Let's create a `departments` table where each department (`Sales`, `Support`, `Warehouse`, `Tech`) gets an auto-generated unique identifier:

```sql
CREATE TABLE departments (
    department_id SERIAL PRIMARY KEY,
    department_name VARCHAR(50) NOT NULL
);
```

### Understanding Each Piece

- **`SERIAL`** *(PostgreSQL-specific pseudo-type)*: Stores an underlying `INTEGER` and instructs PostgreSQL to auto-increment it by `1` on each insert (`0 -> 1 -> 2 -> 3`). *(In MySQL, the equivalent keyword is `AUTO_INCREMENT`.)*
- **`PRIMARY KEY`**: Combines two guarantees—the column **must be unique** across all rows and **cannot be `NULL`**. In VS Code's SQLTools explorer, primary key columns show a key icon.
- **`VARCHAR(50)`**: Variable-length character string (`character varying`) accepting `0` to `50` characters. `'Sales'` (5 characters) succeeds; a 100-character department name raises an error.
- **`NOT NULL`**: A constraint forbidding `NULL` (empty/missing) values.
- **Semicolon (`;`)**: Marks the end of the SQL statement.

### Verifying Constraints on `departments`

Even before diving into DML (`INSERT`/`UPDATE`/`DELETE`), let's test how `SERIAL`, `NOT NULL`, and `PRIMARY KEY` behave:

```sql
INSERT INTO departments (department_name)
VALUES ('Sales'), ('Support'), ('Warehouse');

SELECT * FROM departments;
-- Returns rows with department_id = 1, 2, 3 automatically!
```

Now trigger two intentional errors to watch the database protect your data:

1. **Violating `NOT NULL`:**

```sql
INSERT INTO departments (department_name) VALUES (NULL);
-- ERROR: null value in column "department_name" of relation "departments" violates not-null constraint
```

2. **Violating `PRIMARY KEY` uniqueness:**

```sql
INSERT INTO departments (department_id, department_name) VALUES (2, 'Tech');
-- ERROR: duplicate key value violates unique constraint

INSERT INTO departments (department_id, department_name) VALUES (4, 'Tech');
-- Succeeds because ID 4 is unused!
```

---

## Building a Realistic Table: `employees`

Now let's model an `employees` table showcasing production data types, database-level validation (`CHECK`), defaults, foreign keys, and even a **self-referencing** foreign key:

```sql
CREATE TABLE employees (
    employee_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    bio TEXT,
    job_title VARCHAR(50) NOT NULL,
    salary INT NOT NULL CHECK (salary > 0),
    is_active BOOLEAN NOT NULL DEFAULT true,
    hire_date DATE NOT NULL,
    last_login TIMESTAMP,
    employee_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (employee_status IN ('active', 'on_leave', 'terminated')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    department_id INT REFERENCES departments(department_id),
    manager_id INT REFERENCES employees(employee_id)
);
```

### Data Types Explained

| Column(s) | Data Type | Why This Type? |
| :--- | :--- | :--- |
| `employee_id` | `SERIAL` (`INT`) | Auto-incrementing integer primary key |
| `first_name`, `last_name`, `job_title` | `VARCHAR(50)` | Short bounded text up to 50 chars |
| `email` | `VARCHAR(150)` | Longer bounded text allowing long email addresses |
| `phone` | `VARCHAR(20)` | Stored as text (not `INT`) because phone numbers aren't used in math and international formats exceed 10 digits |
| `bio` | `TEXT` | Arbitrary-length text when you cannot cap character count upfront |
| `salary` | `INT` | Numeric value used for math/aggregations (or `NUMERIC`/`FLOAT` for decimals) |
| `is_active` | `BOOLEAN` | True/false status flag |
| `hire_date` | `DATE` | Calendar date only (no time component needed) |
| `last_login`, `created_at` | `TIMESTAMP` | Date **plus** exact time of day |

### Constraints & Defaults Explained

- **`UNIQUE`** (`email`): Prevents two employees from sharing the same email address.
- **Nullable columns** (`phone`, `bio`, `last_login`): Omitting `NOT NULL` makes a field optional—for instance, a brand-new hire has not logged in yet so `last_login` starts `NULL`.
- **`DEFAULT`** (`is_active DEFAULT true`, `employee_status DEFAULT 'active'`, `created_at DEFAULT NOW()`): Automatically populates values when omitted during `INSERT`. PostgreSQL's built-in `NOW()` function injects the current timestamp automatically.
- **`CHECK`** (`CHECK (salary > 0)` and `CHECK (employee_status IN ('active', 'on_leave', 'terminated'))`): Enforces domain rules directly inside PostgreSQL instead of relying solely on application code (Express, Django, FastAPI). Even if a buggy client or script bypasses the API, the database rejects bad rows.
- **`REFERENCES` (Foreign Keys)**:
  - `department_id INT REFERENCES departments(department_id)` connects each employee to a valid row in `departments`. Note its type is `INT` (not `SERIAL`), matching the underlying integer stored by `departments.department_id`.
  - `manager_id INT REFERENCES employees(employee_id)` is a **self-referencing foreign key**—because a manager is also an employee in the same `employees` table. In SQLTools, foreign key columns display a key icon with an upward arrow.

### Testing Validation Rules on `employees`

When inserting rows into `employees`:

- Omitting `phone` or `bio` stores `NULL`; omitting `is_active` defaults to `true`; omitting `created_at` fills the current timestamp from `NOW()`.
- Inserting a `department_id` that doesn't exist in `departments` (e.g., `5`) fails the foreign key check.
- Passing `first_name = NULL` throws: `null value in column "first_name" of relation "employees" violates not-null constraint`.
- Reusing an existing email throws: `duplicate key value violates unique constraint "employees_email_key"`.
- Passing `salary = 0` throws: `new row for relation "employees" violates check constraint "employees_salary_check"`.
- Passing `employee_status = 'retired'` throws a `CHECK` constraint error because `'retired'` is not in `('active', 'on_leave', 'terminated')`.

---

## Modifying Existing Table Structures with `ALTER TABLE`

Requirements evolve even after a table is live and populated. SQL lets you reshape an existing table without rebuilding it from scratch using `ALTER TABLE`:

### 1. Adding a New Column

Suppose months later HR asks for an `internal_note` column with a default `'N/A'`:

```sql
ALTER TABLE employees
ADD COLUMN internal_note VARCHAR(100) NOT NULL DEFAULT 'N/A';
```

Every existing row in `employees` immediately receives `'N/A'` in the new `internal_note` column.

### 2. Renaming an Existing Column

Suppose the team decides `internal_note` should be called `hr_note`:

```sql
ALTER TABLE employees
RENAME COLUMN internal_note TO hr_note;
```

### 3. Dropping a Column

If that column is later retired, you remove it just as cleanly:

```sql
ALTER TABLE employees
DROP COLUMN hr_note;
```

---

## Summary: Why These Commands Are Called DDL

**DDL (Data Definition Language)** is the subset of SQL that **defines or modifies the structure** of database objects (tables, columns, types, and constraints), rather than editing the rows inside them:

- `CREATE TABLE` defines a new structure.
- `ALTER TABLE` modifies an existing structure (`ADD COLUMN`, `RENAME COLUMN`, `DROP COLUMN`).
- `DROP` / `TRUNCATE` removes structures or resets table storage.

Knowing this distinction—**DDL defines structure; DML manipulates row data**—comes up constantly in technical interviews and schema design discussions.
