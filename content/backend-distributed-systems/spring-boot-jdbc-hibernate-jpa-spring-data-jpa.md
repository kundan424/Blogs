---
title: "JDBC vs. Hibernate vs. JPA vs. Spring Data JPA in Spring Boot"
slug: spring-boot-jdbc-hibernate-jpa-spring-data-jpa
subject: backend-distributed-systems
abstract: "Complete hands-on comparison of the four ways to talk to a relational database in Spring Boot—implementing the exact same Employee lookup across JDBC (JdbcTemplate), Hibernate (SessionFactory ORM), JPA (EntityManager specification), and Spring Data JPA (JpaRepository derived queries), and explaining how they connect under the hood."
tags:
  - spring-boot
  - spring-boot-3
  - jdbc
  - hibernate
  - jpa
  - spring-data-jpa
  - orm
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
readTime: 08m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-02"
  moduleName: "Spring Boot Questions"
  lesson: "2.22"
---

> [!NOTE]
> This lesson covers one of the most frequently asked Spring Boot & Java persistence interview topics: **JDBC vs. Hibernate vs. JPA vs. Spring Data JPA**. Instead of treating them as isolated buzzwords, we implement the exact same query across **all four approaches** in one Spring Boot project and trace how each layer sits on top of the one below it.

## The Database Table & Common Setup

Suppose our MySQL database has an `employee` table with three columns (`id`, `name`, `dept`), and we want our Spring Boot application to run one query four different ways:

```sql
SELECT *
FROM employee
WHERE name = 'Shivam' AND dept = 'Tech';
```

To keep results focused, each `(name, dept)` pair returns a single matching row.

### Project Structure & Dependencies

The project uses a standard four-package layout:
- **`controller`**: `EmployeeController` exposing four endpoints (`/jdbc`, `/hibernate`, `/jpa`, `/spring-data-jpa`).
- **`service`**: Four service classes (`jdbc`, `hibernate`, `jpa`, `springdatajpa`) acting as the industry-standard bridge between controllers and repositories so controllers never talk directly to the database layer.
- **`repository`**: Four repository classes—one per persistence approach—containing the actual DB access code.
- **`entity`**: `Employee` class representing the `employee` table.

In `pom.xml`, you only need **two dependencies**:
1. **`spring-boot-starter-data-jpa`**: Automatically brings in **Spring Data JPA**, **Hibernate Core**, **JDBC (`spring-jdbc`)**, and the **JPA specification (`jakarta.persistence`)** packaged alongside Hibernate Core.
2. **`mysql-connector-j`**: Establishes the actual driver connection to MySQL (using URL and credentials configured in `application.properties`).

![How Spring Data JPA, JPA, Hibernate, and JDBC Stack Together](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_jdbc-hibernate-jpa-spring-data-stack.svg)

---

## Mapping SQL Tables to Java Objects (`Employee` Entity)

SQL works with **tables, rows, and columns** (`dept`), while Java works with **classes, objects, and fields** (`department`). To bridge the two, we annotate `Employee` using JPA annotations from **`jakarta.persistence`**:

```java
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "employee")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "dept")
    private String department;
}
```

- **`@Entity`**: Declares that `Employee` represents a database table.
- **`@Table(name = "employee")`**: Maps the class to the SQL table `employee`.
- **`@Id` & `@GeneratedValue`**: Marks `id` as the primary key and configures how primary key values are generated.
- **`@Column(name = "dept")`**: Maps SQL column `dept` to Java field `department`—so Java code doesn't have to mirror database naming conventions.

---

## Approach 1: JDBC (`JdbcTemplate`)

In `JdbcEmployeeRepository`, we autowire **`JdbcTemplate`** (from `spring-jdbc`) and execute raw SQL:

```java
@Repository
public class JdbcEmployeeRepository {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public Employee findByNameAndDepartment(String name, String department) {
        String sql = "SELECT * FROM employee WHERE name = ? AND dept = ?";

        return jdbcTemplate.queryForObject(
            sql,
            (rs, rowNum) -> {
                Employee emp = new Employee();
                emp.setId(rs.getLong("id"));
                emp.setName(rs.getString("name"));
                emp.setDepartment(rs.getString("dept"));
                return emp;
            },
            name,
            department
        );
    }
}
```

Notice two crucial details about JDBC:
1. **Uses raw SQL names and `?` positional placeholders:** You must write SQL's `dept` column name—not Java's `department` field name—and bind `name`, `department` in the exact `?` order.
2. **Requires a manual `RowMapper`:** Even though `@Entity`, `@Table`, and `@Column(name = "dept")` already exist on `Employee`, **JDBC completely ignores them** because those annotations come from `jakarta.persistence` (JPA), not JDBC! Queries return a raw `ResultSet`, forcing you to instantiate `Employee` and map every field manually.
3. **Other limitation:** Built-in declarative transaction management is not handled automatically out of the box the way higher ORM/Spring layers manage it.

Calling `/jdbc` (for example with `Naman` and `Legal`) returns the mapped `Employee` object cleanly.

---

## Approach 2: Hibernate (`SessionFactory` — ORM Tool)

To eliminate manual `ResultSet` mapping boilerplate, **Hibernate** was introduced as an **ORM (Object-Relational Mapping)** tool—automatically converting relational database rows into Java objects and back.

> [!IMPORTANT]
> **How Hibernate & JPA connect:** Hibernate goes hand in hand with JPA (`jakarta.persistence`) and reads `@Entity`, `@Table`, `@Column`, and `@Id` automatically to map `employee` ↔ `Employee`. Specifically, **Hibernate is an implementation of the JPA specification** (and Spring Boot's default JPA implementation).

In `HibernateEmployeeRepository`, autowire **`SessionFactory`** (from `org.hibernate`), open a session (`openSession()`), write a query against the **entity class**, bind named parameters (`:name`, `:department`), and let Hibernate return `Employee` directly:

```java
@Repository
public class HibernateEmployeeRepository {

    @Autowired
    private SessionFactory sessionFactory;

    public Employee findByNameAndDepartment(String name, String department) {
        try (Session session = sessionFactory.openSession()) {
            String query = "FROM Employee WHERE name = :name AND department = :department";
            return session.createQuery(query, Employee.class)
                .setParameter("name", name)
                .setParameter("department", department)
                .uniqueResult();
        }
    }
}
```

Compare this directly against JDBC:
- **Java names instead of SQL names:** Capital **`Employee`** (the Java class) and **`department`** (the Java field)—not `dept`—because Hibernate operates on **entities**, not raw SQL tables.
- **Named colon parameters (`:name`, `:department`):** Bound via `.setParameter(...)` rather than positional `?` arguments.
- **Zero manual mapper:** Passing `Employee.class` + `.uniqueResult()` *(or `.list()` for multiple rows)* returns a populated `Employee` automatically!

Calling `/hibernate` with `Shivam` and `Tech` returns Shivam's `Employee` JSON with zero `ResultSet` boilerplate.

### Why Hibernate Alone Still Had a Problem

Hibernate isn't the only ORM tool—alternatives like **EclipseLink** and **MyBatis** also exist. Before standardization, every ORM defined its own proprietary APIs (`SessionFactory`, `openSession()`, custom query methods). Switching an enterprise app from one ORM to another meant rewriting repository classes everywhere.

---

## Approach 3: JPA (`EntityManager` — Specification Layer)

To standardize ORM tools behind a vendor-neutral contract, **JPA (Jakarta Persistence API)** was introduced as an **interface / specification layer** sitting above Hibernate, EclipseLink, and other ORM implementations.

> [!CAUTION]
> **Common Interview Mistake:** Many candidates say *"JPA means `JpaRepository`."* That is **incorrect**! **`JpaRepository`** belongs to **Spring Data JPA**. Core **JPA** is the **`jakarta.persistence.EntityManager`** interface (whose methods like `find()` and `createQuery()` are implemented under the hood by Hibernate's `Session` / `SessionFactory`).

Using JPA's `EntityManager` directly:

```java
@Repository
public class JpaEmployeeRepository {

    @PersistenceContext // or @Autowired
    private EntityManager entityManager;

    public Employee findByNameAndDepartment(String name, String department) {
        String query = "FROM Employee WHERE name = :name AND department = :department";
        return entityManager.createQuery(query, Employee.class)
            .setParameter("name", name)
            .setParameter("department", department)
            .getSingleResult();
    }
}
```

- **No manual `openSession()`:** Call `entityManager.createQuery(...)`, bind parameters, and finish with `.getSingleResult()`.
- **Swappable ORM implementation:** Because your code targets the standard `EntityManager` interface rather than Hibernate's `SessionFactory`, switching from Hibernate to another JPA provider (like EclipseLink) only swaps the underlying JPA implementation—your repository code stays intact.

Calling `/jpa` (with `Isha` and `Marketing`) fetches the record smoothly through `EntityManager`.

---

## Approach 4: Spring Data JPA (`JpaRepository` — Spring Boot Module)

Writing `EntityManager` queries for every CRUD operation and lookup still repeats boilerplate. **Spring Data JPA** is a **Spring Boot module** built **on top of JPA** to remove almost all repository implementation code.

All you write is an **interface** extending **`JpaRepository<Entity, PrimaryKeyType>`**:

```java
public interface SpringDataJpaEmployeeRepository extends JpaRepository<Employee, Long> {

    Employee findByNameAndDepartment(String name, String department);
}
```

### How It Works Under the Hood

1. **Generic parameters `<Employee, Long>`:** Tell Spring Data JPA which entity (`Employee`) and primary key type (`@Id Long`) this repository manages.
2. **Inherited methods (`save`, `findById`, `delete`, etc.):** Extending `JpaRepository` automatically inherits standard CRUD, paging, and sorting methods from parent Spring Data interfaces (`ListCrudRepository`, `PagingAndSortingRepository`, etc.).
3. **Delegation chain (`SimpleJpaRepository` → `EntityManager` → Hibernate):** At runtime, Spring provides the implementation via **`SimpleJpaRepository`**, which delegates to **`EntityManager` (JPA)**, which runs on **`Session` / `SessionFactory` (Hibernate)**!
4. **Derived Queries:** Declaring `findByNameAndDepartment(String name, String department)` (starting with `findBy`, capitalizing Java field names `Name` and `Department`, and joining with `And`) tells Spring Data JPA to **generate the entire query automatically from the method name** (just as `findByName(String name)` generates a single-field lookup, and keywords like `OrderBy` or `In` handle sorting and lists).

Calling `/spring-data-jpa` with `Rahul` and `Tech` executes the generated query and returns Rahul's `Employee` record with **zero implementation class**, no `openSession()`, no `createQuery()`, and no `RowMapper`.

![Same Query Compared Across JDBC, Hibernate, JPA, and Spring Data JPA](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_four-approaches-query-comparison.svg)

---

## Interview Cheat Sheet: One-Line Definitions

| Concept | Exact Definition for Interviews | Key API / Type |
| :--- | :--- | :--- |
| **JDBC** | Low-level Java API for executing raw SQL directly against a relational DB; requires manual `ResultSet` mapping and lacks ORM auto-mapping | `JdbcTemplate`, `ResultSet` |
| **Hibernate** | An **ORM tool** and **implementation of JPA** that auto-maps Java objects ↔ SQL tables via `@Entity`/`@Column` | `SessionFactory`, `Session` |
| **JPA** | A **specification / standard interface layer** above ORM tools so apps stay decoupled from any single ORM vendor | `jakarta.persistence.EntityManager` |
| **Spring Data JPA** | A **Spring Boot module** built **on top of JPA** providing `JpaRepository`, `SimpleJpaRepository`, and method-name **derived queries** | `JpaRepository<T, ID>` |
