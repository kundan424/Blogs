---
title: "@RestController vs. @Service vs. @Component vs. @Repository in Spring Boot"
slug: spring-boot-restcontroller-service-component-repository-comparison
subject: backend-distributed-systems
abstract: "A complete code-driven comparison of @RestController, @Service, @Repository, and @Component in Spring Boot: why all four create Spring Beans via @Component aliasing, proving with EmployeeController/Service/Repository why replacing @RestController with @Component fails with 404, why @Service and @Component are functionally identical, and proving live with getSingleResult() on a missing DB row how @Repository translates NoResultException into Spring's EmptyResultDataAccessException (DataAccessException)."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - annotations
  - component
  - rest-controllers
  - interview-guide
  - architecture
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 07m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-05"
  moduleName: "Spring Configuration Approaches"
  lesson: "5.1"
---

# `@RestController` vs. `@Service` vs. `@Component` vs. `@Repository` in Spring Boot

One of the classic Spring Boot interview questions asks you to compare **`@RestController`**, **`@Service`**, **`@Repository`**, and **`@Component`**. To answer it cleanly without guessing, you need to explain **both** what makes them **similar** and the **exact runtime behavior** (or lack of it) that separates each one.

In this guide, we use a real Spring Boot + database example (`EmployeeController`, `EmployeeService`, `EmployeeRepository`) to test swapping each annotation with `@Component` and observe exactly what breaks, what stays identical, and what changes under exceptions.

---

## 1. Sample Application Overview (`Employee` API + Database)

Suppose we have a Spring Boot application connected to a database containing an `employee` table with one row:

| `id` | `name` |
| :---: | :--- |
| `1` | `Rohit` |

Our application follows a standard three-tier flow:
1. **`EmployeeController`** (`@RestController`): exposes `/employee`, accepts `id` as input, and calls `EmployeeService`.
2. **`EmployeeService`** (`@Service`): calls `EmployeeRepository` to retrieve matching employees.
3. **`EmployeeRepository`** (`@Repository`): queries the database for employees matching the input `id` and returns the list.

```text
GET /employee?id=1
       │
       ▼
EmployeeController (@RestController)
       │
       ▼
EmployeeService    (@Service)
       │
       ▼
EmployeeRepository (@Repository) ──► Database (id = 1, name = "Rohit")
```

---

## 2. The Similarity: Every Stereotype Is an Alias of `@Component`

Before jumping into differences, tell your interviewer the **shared foundation** connecting all four annotations: **they are all aliases (direct or indirect) of `@Component`**.

If you open Spring's source code for each annotation:
- **`@Service`**: annotated with `@Component` (`@AliasFor(annotation = Component.class)`).
- **`@Repository`**: annotated with `@Component` (`@AliasFor(annotation = Component.class)`).
- **`@RestController`**: annotated with `@Controller`, and opening `@Controller` reveals **`@Component`** (`@AliasFor(annotation = Component.class)`), making `@RestController` an **indirect alias** of `@Component`.

Because placing `@Component` on a class instructs Spring Boot to register a **Spring Bean** in the IoC Container, **all four annotations share the exact same baseline capability: creating a managed Bean at startup**.

### Proof at Startup

Add a no-arg constructor with a `System.out.println(...)` inside `EmployeeController`, `EmployeeService`, and `EmployeeRepository`, and start the application:
- All three constructor print statements appear immediately in the startup console logs—proving that `@RestController`, `@Service`, and `@Repository` each created a Bean inside the IoC Container.
- Calling `GET /employee?id=1` returns `[ { "id": 1, "name": "Rohit" } ]`.

Now let us test replacing each stereotype with `@Component` one by one!

---

## 3. `@RestController` vs. `@Component` (HTTP Request Handling)

Since `@RestController` is an alias of `@Component`, what happens if we swap `@RestController` on `EmployeeController` with `@Component`?

```java
// Replacing @RestController with @Component on the controller class
@Component
public class EmployeeController {
    // @GetMapping("/employee") ...
}
```

Restart the project and observe what happens:
1. **Startup still succeeds:** Embedded Tomcat starts on port `8080`, and `EmployeeController`'s constructor print statement **still prints** (because `@Component` created the `EmployeeController` Bean).
2. **Hitting `/employee` fails with `404 Not Found`!**

**Why did `/employee` return `404`?**
Even though `@RestController` includes `@Component`'s Bean creation, **`@RestController` adds an essential extra capability: handling HTTP requests** (so Spring MVC registers its `@GetMapping` / `@PostMapping` endpoints and writes return values into the response body).

- Neither `@Component`, `@Service`, nor `@Repository` handles HTTP endpoint mapping.
- Therefore, **`@RestController` is NOT interchangeable with `@Component`, `@Service`, or `@Repository`**—you must use `@RestController` (or `@Controller`) on controller classes.

---

## 4. `@Service` vs. `@Component` (100% Interchangeable at Runtime)

Restore `@RestController` on `EmployeeController`, and now replace `@Service` on `EmployeeService` with `@Component`:

```java
@Component
public class EmployeeService {
    // Calls EmployeeRepository...
}
```

Restart the application and hit `GET /employee?id=1`:
- **`EmployeeService` Bean is created** at startup.
- **`GET /employee?id=1` returns `200 OK` with `[ { "id": 1, "name": "Rohit" } ]`!**

In fact, even if you placed `@RestController` on `EmployeeService`, the app still boots and returns the exact same `200 OK` data—because `EmployeeController` simply needs *a Bean* of `EmployeeService` autowired into it, and `EmployeeService` contains no HTTP mappings.

**Key interview fact:**
- Spring Boot adds **zero special runtime behavior** to `@Service` beyond `@Component`!
- **`@Service` and `@Component` are functionally identical and 100% interchangeable.**
- **Why do developers still use `@Service`?** For **readability and architectural intent**—signaling clearly to teammates (and tools/AOP pointcuts) that the class holds business service logic, while leaving `@Component` for generic helpers.

---

## 5. `@Repository` vs. `@Component` (Persistence Exception Translation)

Restore `@Service` on `EmployeeService`, and now replace `@Repository` on `EmployeeRepository` with `@Component`:

```java
@Component
public class EmployeeRepository {
    // Queries employee table...
}
```

Restart and call `GET /employee?id=1`:
- **`200 OK` with `[ { "id": 1, "name": "Rohit" } ]`!**

At first glance, `@Repository` looks identical to `@Component` when queries succeed. **So is there actually no difference between `@Repository` and `@Component`?**

**No—there IS one specific difference!**

### The Hidden Difference: Translating Persistence Exceptions to `DataAccessException`

Whenever a **database / persistence exception** occurs inside a `@Repository`-annotated class, Spring automatically intercepts that low-level vendor/JPA exception and **translates it into an unchecked runtime exception in Spring's `DataAccessException` hierarchy**. With `@Component`, no translation occurs.

Let us prove this live by forcing a missing-row error:

1. Wrap the call in a `try/catch` printing `e.getClass()` and returning `null` on failure.
2. Change the repository query from `getResultList()` to **`getSingleResult()`** (which expects at least one matching row and throws an exception if none exists).
3. Call the endpoint with **`id = 2`** (which does **not** exist in our database table):

```java
// Case A: EmployeeRepository annotated with @Component
// Calling GET /employee?id=2 (missing row) catches:
// -> jakarta.persistence.NoResultException (extends PersistenceException)

// Case B: EmployeeRepository annotated with @Repository
// Calling GET /employee?id=2 (missing row) catches:
// -> org.springframework.dao.EmptyResultDataAccessException
//      extends IncorrectResultSizeDataAccessException
//        extends DataAccessException (Spring's unified unchecked runtime hierarchy!)
```

- **With `@Component`:** you receive the raw JPA **`NoResultException`** (`PersistenceException`).
- **With `@Repository`:** Spring automatically translates it into **`EmptyResultDataAccessException`**, a subclass of **`DataAccessException`**.

This keeps your service layer decoupled from specific database/ORM vendors (JDBC, JPA, Hibernate)—regardless of which persistence driver throws the underlying error, `@Repository` translates it cleanly into Spring's uniform `DataAccessException` hierarchy.

---

## 6. Interview Summary Comparison

| Annotation | Alias Of | Creates Bean? | Extra Runtime Behavior Beyond `@Component` | Interchangeable with `@Component`? | Typical Layer |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **`@Component`** | Root stereotype | Yes | None (base Bean registration). | — | Generic helper / utility classes |
| **`@RestController`** | `@Controller` → `@Component` | Yes | **Handles HTTP requests** (endpoint mapping + `@ResponseBody` response serialization). | **No** (gives `404` for endpoints) | Web / REST API controllers |
| **`@Service`** | `@Component` | Yes | **None** (semantically marks the business logic layer for readability). | **Yes** (behaves identically) | Business / Service layer |
| **`@Repository`** | `@Component` | Yes | **Persistence exception translation** (converts raw DB/JPA errors like `NoResultException` into Spring's **`DataAccessException`** hierarchy). | Only on happy path (no exception translation on DB errors) | Persistence / DAO layer |

---

## 7. Authoritative References & Further Reading

1. [Spring Framework Reference — Stereotype Annotations (`@Component`, `@Service`, `@Repository`, `@Controller`)](https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html#beans-stereotype-annotations)
2. [Spring Framework Javadoc — `DataAccessException`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/dao/DataAccessException.html)
3. [Spring Framework Reference — DAO Support & Exception Translation](https://docs.spring.io/spring-framework/reference/data-access/dao.html)
