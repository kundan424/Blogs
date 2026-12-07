---
title: "Chapter 04: Database Setup and Connection (Docker, PostgreSQL & VS Code)"
slug: sql-04-database-setup-docker-postgres-and-vscode
subject: database-internals-storage
abstract: "Step-by-step setup of PostgreSQL 18 inside a Docker container (sql_cc), creating the chaicode_ecom_db database via psql, and connecting inside VS Code using SQLTools and the PostgreSQL/CockroachDB driver."
tags:
  - sql
  - database
  - postgresql
  - docker
  - vscode
  - sqltools
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 03m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: guide
---

# Chapter 04: Database Setup and Connection (Docker, PostgreSQL & VS Code)

Before executing SQL queries, we need a live database server and a clean editor to inspect tables and results. We will use **PostgreSQL 18** purely as our SQL engine—and launch it inside **Docker** rather than installing PostgreSQL natively to avoid OS-specific setup headaches.

---

## 1. Step 1: Spin Up PostgreSQL 18 in Docker

Open a terminal and run:

```bash
docker run -d --name sql_cc -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:18
```

Here is what each flag does:
- **`-d`:** Runs the container detached in the background.
- **`--name sql_cc`:** Names our container `sql_cc` for easy reference.
- **`-e POSTGRES_PASSWORD=postgres`:** Sets the required PostgreSQL password to **`postgres`** (keep this handy for VS Code!). By default, the container's superuser username is already **`postgres`**.
- **`-p 5432:5432`:** Maps port `5432` on your host machine (`localhost`) to port `5432` inside the container.
- **`postgres:18`:** Official PostgreSQL 18 Docker image.

Verify the container is up:

```bash
docker ps
```

You should see the **`sql_cc`** container running `postgres:18`.

---

## 2. Step 2: Enter the Container & Create Your Database (`psql`)

Right now your PostgreSQL **DBMS server** is running—next, we enter the container and create an actual **database** inside it.

Run `docker exec` to open an interactive `psql` shell as user `postgres`:

```bash
docker exec -it sql_cc psql -U postgres
```

Once your terminal prompt changes to **`postgres=#`**, you are inside the PostgreSQL server!

Write and run your very first SQL statement to create our e-commerce database:

```sql
CREATE DATABASE chaicode_ecom_db;
```

Notice how readable SQL is—literally English (`CREATE DATABASE <database_name>;`).

---

## 3. Step 3: Connect From VS Code Using `SQLTools`

To execute SQL queries and inspect schemas/tables directly inside **VS Code**, install these two extensions from the Extensions Marketplace:
1. **`SQLTools`**
2. **`SQLTools PostgreSQL/CockroachDB Driver`**

Once installed, click the **Database icon** in VS Code's sidebar → click **Add New Connection** → select **PostgreSQL**, and fill in the form:

| Field | Value | Notes |
| :--- | :--- | :--- |
| **Connection Name** | `ChaiCode SQL Connection` | Connects to your PostgreSQL server/cluster (which can hold multiple DBs) |
| **Server Address** | `localhost` | Container ports are mapped locally |
| **Port** | `5432` | Matches the host port on the left of `-p 5432:5432` |
| **Database** | `chaicode_ecom_db` | Exact name we just created via `CREATE DATABASE` |
| **Username** | `postgres` | Default PostgreSQL container username |
| **Password Mode** | `Save as plain text` | Password: `postgres` (from `POSTGRES_PASSWORD`) |

Click **Test Connection**:
- Once you see **"Successfully connected!"**, click **Save Connection** → **Connect Now**.
- Your **`chaicode_ecom_db`** database is now pinned and connected inside VS Code, ready to run queries!

---

## Key Takeaways

- **Dockerized Postgres:** `docker run -d --name sql_cc -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:18` gives an isolated, identical PostgreSQL instance across Windows, macOS, and Linux.
- **DBMS vs. Database Setup:** Inside `docker exec -it sql_cc psql -U postgres`, `CREATE DATABASE chaicode_ecom_db;` creates our course database inside the PostgreSQL server.
- **VS Code Integration:** `SQLTools` + the PostgreSQL driver lets you write queries, view schemas, and inspect result tables right inside VS Code.
