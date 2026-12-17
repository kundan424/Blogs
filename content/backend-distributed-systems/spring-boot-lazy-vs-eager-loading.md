---
title: "Lazy vs. Eager Loading in Spring Boot: Intuition, Proxies, Pitfalls & Use Cases"
slug: spring-boot-lazy-vs-eager-loading
subject: backend-distributed-systems
abstract: "Deep dive into Lazy vs. Eager loading in Spring Boot—building intuition for JPA/Hibernate FetchType.LAZY vs. FetchType.EAGER, tracing generated SQL and dynamic proxies, solving LazyInitializationException and the N+1 query problem with JOIN FETCH and @EntityGraph, plus distinguishing JPA fetching from Spring Bean @Lazy initialization."
tags:
  - spring-boot
  - spring-boot-3
  - hibernate
  - jpa
  - spring-data-jpa
  - performance
  - database
  - interview-guide
published: true
publishDate: Dec 16, 2026
updatedDate: Dec 16, 2026
readTime: 07m read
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
  lesson: "2.24"
---

> [!NOTE]
> When interviewers ask about **Lazy vs. Eager Loading in Spring Boot**, they almost always mean **JPA / Hibernate entity relationship fetching (`FetchType.LAZY` vs. `FetchType.EAGER`)**—though occasionally they also contrast it with **Spring Bean initialization (`@Lazy`)**. This guide walks through the core intuition, exact mechanics, famous production pitfalls, and practical use cases for both.

## 1. The Core Intuition

Imagine you model a `Department` entity that has **100 `Employee` rows** linked via `@OneToMany`, or a `User` who has placed **500 `Order` rows**.

Now consider an API endpoint `GET /departments/1/summary` that only returns the department's name (`"Tech"`)—it never inspects `department.getEmployees()`.

- **Eager Loading intuition:** You walk into a grocery store just to buy a bottle of milk (`department.name`), and the store loads **every item from every aisle** (`all 100 employees`) into your trunk upfront—just in case you look at them later. You pay the memory, database I/O, and network cost even when you never touch that data.
- **Lazy Loading intuition:** The store hands you **only** the bottle of milk (`department.name`) along with a tiny **claim ticket** (`Hibernate Proxy`). If your code never reads `getEmployees()`, the database never queries the `employee` table. Only if and when you actually ask for `getEmployees()` does Hibernate redeem that ticket and fetch the employees on demand.

---

## 2. How Both Work Under the Hood

Let's map `Department` (`@OneToMany`) and `Employee` (`@ManyToOne`) with JPA:

```java
@Entity
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // Default for @OneToMany is FetchType.LAZY
    @OneToMany(mappedBy = "department", fetch = FetchType.LAZY)
    private List<Employee> employees = new ArrayList<>();
}
```

### Default JPA Fetch Types (Must-Know Table)

Before changing anything, know what JPA picks by default—this comes up constantly in interviews:

| Relationship Annotation | Default `FetchType` | Intuition Behind the Default |
| :--- | :---: | :--- |
| **`@OneToMany`** | **`LAZY`** | A parent can point to thousands of children; loading all of them by default is dangerous |
| **`@ManyToMany`** | **`LAZY`** | Collections on both sides can explode memory if loaded eagerly |
| **`@ManyToOne`** | **`EAGER`** | Points to a single parent row (1 record), so JPA assumes fetching 1 parent is cheap |
| **`@OneToOne`** | **`EAGER`** | Points to at most 1 related row |

> [!TIP]
> Easy memory rule: annotations ending in **`-Many`** default to **`LAZY`**; annotations ending in **`-One`** default to **`EAGER`**. In production, many teams explicitly override `@ManyToOne(fetch = FetchType.LAZY)` as well so even single parent lookups aren't triggered unnecessarily!

### What `FetchType.EAGER` Actually Executes

If you mark `@OneToMany(fetch = FetchType.EAGER)` and call:

```java
Department dept = departmentRepository.findById(1L).orElseThrow();
System.out.println(dept.getName());
```

Even though your code **never calls `dept.getEmployees()`**, Hibernate immediately executes SQL joining or loading every employee belonging to Department 1 (`SELECT d.*, e.* FROM department d LEFT JOIN employee e ON ...`), allocating all 100 `Employee` objects on the JVM heap right away.

### What `FetchType.LAZY` Actually Executes (The Proxy Mechanism)

Keep `fetch = FetchType.LAZY` and run the exact same two lines:

1. `findById(1L)` runs **only**:
   `SELECT id, name FROM department WHERE id = 1;`
2. Hibernate does **not** put `null` inside `dept.employees`—it injects a **dynamic Proxy / lazy collection wrapper (`PersistentBag`)** generated at runtime.
3. Because your code only calls `dept.getName()`, **zero queries** hit the `employee` table.
4. If later *inside an open Hibernate Session* your code calls `dept.getEmployees().size()`, the proxy intercepts that method call and fires:
   `SELECT * FROM employee WHERE department_id = 1;`

![FetchType.EAGER vs FetchType.LAZY SQL and Proxy Mechanics](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_lazy-vs-eager-fetching-sql.svg)

---

## 3. Two Classic Pitfalls & How to Solve Them

### Pitfall 1: `LazyInitializationException`

Suppose your `@Service` method has `@Transactional` and returns the raw `Department` entity directly to your `@RestController`:

```java
// Inside @RestController (Session ALREADY CLOSED!)
@GetMapping("/departments/{id}")
public Department getDepartment(@PathVariable Long id) {
    return departmentService.findById(id); // returns Entity containing lazy Proxy!
}
```

Once `departmentService.findById(id)` returns, its `@Transactional` block finishes and **closes the Hibernate Session**. Moments later, Spring/Jackson serializes `Department` to JSON by calling every getter—including `dept.getEmployees()`!

The lazy proxy tries to query the DB with no open session and crashes with:

```text
org.hibernate.LazyInitializationException: failed to lazily initialize a collection of role:
Department.employees: could not initialize proxy - no Session
```

**How to fix it cleanly:**
1. **Return DTOs mapped inside the `@Transactional` service** (best practice): copy only the fields that endpoint actually needs into a plain DTO before the session closes.
2. **Fetch on demand when children are truly needed** using `JOIN FETCH` or `@EntityGraph` on that repository method (so the proxy isn't left uninitialized).
3. *(Avoid enabling `spring.jpa.open-in-view=true` as a crutch—holding DB connections open during JSON rendering hurts connection pool scalability.)*

### Pitfall 2: The `N + 1` Query Problem

Suppose you fetch **10 departments** with `departmentRepository.findAll()` (`1` SQL query) and loop over them calling `dept.getEmployees().size()`:
- Query 1 fetches all 10 departments.
- Each iteration fires an extra `SELECT * FROM employee WHERE department_id = ?` → **10 extra queries** (`1 + N` total!).
- Worse, marking `@OneToMany(fetch = FetchType.EAGER)` does **not** magically eliminate `N+1`! Hibernate's JPQL `findAll()` (`SELECT d FROM Department d`) still loads the 10 departments first and then fires `N` immediate `SELECT` statements to eagerly populate each collection on *every* call.

**How to fix it cleanly (`JOIN FETCH` / `@EntityGraph`):**

Keep the relationship `FetchType.LAZY` globally, and create a targeted query for endpoints that explicitly need parent + children together in **1 SQL query**:

```java
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    @Query("SELECT DISTINCT d FROM Department d JOIN FETCH d.employees")
    List<Department> findAllWithEmployees();
}
```

*(Alternatively, add `@EntityGraph(attributePaths = "employees")` on the repository method to achieve the same single-query join without writing JPQL!)*

![LazyInitializationException and N+1 Query Problem vs JOIN FETCH](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_lazy-init-exception-and-n-plus-one.svg)

---

## 4. When to Use Lazy vs. Eager (Use Cases)

| Scenario | Recommended Strategy | Why |
| :--- | :---: | :--- |
| Collections (`@OneToMany`, `@ManyToMany`) such as `orders`, `comments`, `employees` | **`LAZY`** | Prevents loading unbounded rows into memory when only parent fields are needed |
| List / search / summary APIs (`GET /users`, `GET /departments`) | **`LAZY` + DTO** | Keeps SQL fast and payloads small |
| Endpoints that *do* need parent + children together (order detail page) | **`LAZY` + `JOIN FETCH` / `@EntityGraph`** | Gives eager-like 1-query speed *only* for that endpoint without slowing down every other query |
| Small 1-to-1 / lookup relation almost always rendered alongside parent (`User` ↔ small `Role`) | **`EAGER`** *(or `LAZY` + `JOIN FETCH`)* | Fetching 1 constant lookup row is inexpensive—though staying `LAZY` remains safer as models grow |

---

## 5. Bonus Clarification: JPA Fetching vs. Spring Bean `@Lazy`

Because interviewers sometimes mean **Spring Bean initialization** instead of **database loading**, keep both concepts clearly separated:

| Dimension | **JPA Entity Loading (`FetchType`)** | **Spring Bean Creation (`@Lazy`)** |
| :--- | :--- | :--- |
| **What is loaded?** | Database child rows / associations | Spring singleton beans inside the IoC container |
| **Eager (Default)** | `@ManyToOne`, `@OneToOne` load DB rows immediately on parent query | `@Component` / `@Bean` singletons instantiate immediately at app startup |
| **Lazy** | `FetchType.LAZY` puts a Hibernate Proxy until getter is accessed | `@Lazy` (or `spring.main.lazy-initialization=true`) creates the bean only when first injected/used |
| **Main Use Case** | Preventing unnecessary SQL joins & memory bloat | Faster app startup/testing and breaking circular bean initialization dependencies |

In short: default to **`FetchType.LAZY`** for JPA relationships and fetch explicitly via **DTOs + `JOIN FETCH` / `@EntityGraph`** when needed; and leave Spring beans eager by default unless startup time or circular wiring calls for **`@Lazy`**.
