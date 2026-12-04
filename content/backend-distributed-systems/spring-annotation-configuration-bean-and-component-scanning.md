---
title: "Annotation-Driven Configuration: @Configuration, @Bean & Component Scanning"
slug: spring-annotation-configuration-bean-and-component-scanning
subject: backend-distributed-systems
abstract: Compare stereotype annotations (@Component, @Service, @Repository) with @Configuration + @Bean factory methods, trace how @ComponentScan finds packages recursively, and uncover how @Configuration's CGLIB proxy prevents duplicate singleton creation.
tags:
  - spring-core
  - configuration
  - annotations
  - component-scan
  - spring-boot-3
  - java
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 11m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 4.2](/notes/spring-bean-lifecycle-callbacks-and-post-processors), we saw how Spring manages beans from `@PostConstruct` all the way to `@PreDestroy`. Along the way, we wrote `@Service` on `OrderService` in one place and `@Bean` inside a `@Configuration` class in another.

Wait—why does Spring have **two** completely different ways to register a bean? Why not just slap `@Component` onto everything and call it a day?

Try putting `@Component` on Jackson's `ObjectMapper`, Java's `HttpClient`, or a third-party Kafka client—**you can't!** Those `.class` files sit read-only inside external JARs in `BOOT-INF/lib/`. You don't own their source code!

In this lesson, we see when to use **stereotype scanning** (`@Component`, `@Service`, `@Repository`) vs. **`@Configuration` + `@Bean` factory methods**, how **`@ComponentScan`** actually walks your package folders, and how Spring's **CGLIB proxy** prevents subtle duplicate-bean bugs inside `@Configuration`.

---

## 01. Stereotypes vs. `@Bean` Factory Methods (Who Owns the Code?)

Keep one clear split in mind and configuration choices become effortless:

- **You wrote the class (`OrderService`, `PostgresOrderRepository`):** Put `@Service` / `@Repository` / `@Component` right on the class and let **`@ComponentScan`** auto-discover it.
- **A third-party library wrote the class (or building it needs custom `if/else` setup):** Write a **`@Bean` factory method** inside a **`@Configuration`** class and return the configured object cleanly.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Stereotype Scanning vs. @Configuration + @Bean              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. YOUR CODE (Auto-Discovered)       2. 3RD-PARTY / CUSTOM SETUP      │
│   ┌────────────────────────────┐       ┌─────────────────────────────┐  │
│   │ @Service                   │       │ @Configuration              │  │
│   │ public class OrderService  │       │ public class JacksonConfig  │  │
│   └─────────────┬──────────────┘       │   @Bean                     │  │
│                 │ found by             │   ObjectMapper mapper() {   │  │
│                 ▼                      │     return new ObjectMapper │  │
│         @ComponentScan                 │       .enable(...);         │  │
│      (scans your packages)             │   }                         │  │
│                                        └──────────────┬──────────────┘  │
│                                                       │ registers       │
│                                                       ▼                 │
│                         ApplicationContext BeanRegistry                 │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 02. How Stereotype Annotations & `@ComponentScan` Actually Work

Developers often ask: *"Is `@Service` secretly identical to `@Component`, or does Spring treat them differently?"*

Open `@Service`, `@Repository`, and `@Controller` inside Spring's source code and every one of them carries **`@Component`** as a meta-annotation on top! However, using the exact domain stereotype gives you both architectural clarity **and** extra Spring behavior where needed:

| Stereotype | Architectural Layer | Extra Spring Behavior Beyond `@Component` |
| :--- | :--- | :--- |
| **`@Component`** | Generic Spring-managed helper | Base stereotype for general utilities or adapters. |
| **`@Service`** | Business logic & domain rules | Marks service-layer intent cleanly (often where `@Transactional` sits). |
| **`@Repository`** | Data access / DAOs | Automatically enables **exception translation** (converting raw vendor SQL/JPA errors into Spring's unified `DataAccessException`). |
| **`@RestController`** | HTTP Web API layer | Combines `@Controller` + `@ResponseBody` so Spring MVC maps requests and serializes return values to JSON. |

### The Classic `@ComponentScan` Package Trap

Look at where `@SpringBootApplication` lives in a standard Spring Boot app. Remember from earlier lessons that `@SpringBootApplication` quietly bundles **`@ComponentScan`**!

By default, `@ComponentScan` scans **the exact package of your main class and every subpackage underneath it**:

```text
src/main/java/
└── com/
    └── store/
        ├── external/
        │   └── AuditHelper.java         ❌ IGNORED! Sits OUTSIDE com.store.app!
        └── app/
            ├── StoreApplication.java    ◀── @SpringBootApplication lives here!
            ├── service/
            │   └── OrderService.java    ✅ FOUND (subpackage of com.store.app)
            └── repo/
                └── OrderRepo.java       ✅ FOUND (subpackage of com.store.app)
```

Notice what happens if someone accidentally places `StoreApplication.java` inside `com.store.app`, while `AuditHelper.java` sits in `com.store.external` (a sibling folder): **`AuditHelper` is silently skipped**, and Spring crashes on startup saying it cannot find a bean of type `AuditHelper`!

Two clean fixes:
1. **Best Practice:** Always put your `@SpringBootApplication` main class at the **root package** (`com.store`) above *all* subpackages (`com.store.app`, `com.store.external`).
2. **Explicit Multi-Package Scan:** If a separate shared module sits under `org.company.common`, list both explicitly:
```java
@SpringBootApplication
@ComponentScan(basePackages = {"com.store", "org.company.common"})
public class StoreApplication { ... }
```
*(You can also filter noisy classes out with `excludeFilters = @ComponentScan.Filter(...)` if a shared library includes beans you don't want loaded.)*

:::solution{title="Checkpoint: If you annotate an interface (public interface OrderRepository) with @Repository, does Spring create a bean?"}
**No!** You cannot run `new` on an interface (`Java Core 1.15`). Spring ignores annotations on plain interfaces during component scanning—put `@Service` / `@Component` / `@Repository` on the **concrete implementation class** (or let Spring Data JPA generate a proxy for `JpaRepository` interfaces).
:::

---

## 03. Inside `@Configuration` + `@Bean` (The CGLIB Proxy Secret)

Now let's write a `@Configuration` class where one `@Bean` method calls another `@Bean` method directly in Java:

```java
@Configuration
public class PersistenceConfig {

    @Bean
    public ConnectionPool connectionPool() {
        System.out.println("Creating ConnectionPool...");
        return new ConnectionPool("jdbc:postgresql://localhost:5432/orders");
    }

    @Bean
    public OrderRepo orderRepo() {
        // Calling connectionPool() directly!
        return new OrderRepo(connectionPool());
    }

    @Bean
    public PaymentRepo paymentRepo() {
        // Calling connectionPool() a SECOND time!
        return new PaymentRepo(connectionPool());
    }
}
```

Stop and guess what prints to the console when Spring boots:
Does `"Creating ConnectionPool..."` print **once**, or **three times** (once for `connectionPool()`, once inside `orderRepo()`, and once inside `paymentRepo()`)?!

**It prints ONLY ONCE!** Both `orderRepo` and `paymentRepo` receive the **exact same `ConnectionPool` singleton instance** (`orderRepo.pool() == paymentRepo.pool()` is `true`)!

### Wait—How Did Java Stop `new ConnectionPool()` from Running Three Times?

In plain Java, calling `connectionPool()` three times **would** create three separate connection pools! Why didn't that happen here?

Because **`@Configuration` uses Full Mode (`proxyBeanMethods = true` by default)**. At startup, Spring generates a **CGLIB subclass proxy** wrapping `PersistenceConfig`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│            @Configuration CGLIB Proxy (Full Mode vs. Lite Mode)         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   orderRepo() calls connectionPool()                                    │
│          │                                                              │
│          ├── Full Mode: @Configuration (proxyBeanMethods = true)        │
│          │     ──▶ CGLIB Subclass intercepts call!                      │
│          │     ──▶ Checks ApplicationContext cache first                │
│          │     ──▶ Returns EXISTING ConnectionPool singleton! ✅        │
│          │                                                              │
│          └── Lite Mode: @Component OR proxyBeanMethods = false          │
│                ──▶ NO CGLIB proxy! Plain Java method runs directly!     │
│                ──▶ Runs "new ConnectionPool()" AGAIN (2nd pool!) ❌     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Full Mode vs. Lite Mode (`proxyBeanMethods = false`)

Put those exact same `@Bean` methods inside a plain `@Component`—or write `@Configuration(proxyBeanMethods = false)`—and Spring enters **Lite Mode**:
- **No CGLIB subclass proxy** is generated (saving startup CPU and memory, which is why many Spring Boot auto-configurations use `proxyBeanMethods = false`).
- **Inter-bean method calls (`orderRepo()` calling `connectionPool()`) bypass Spring** and invoke raw `new ConnectionPool()`, creating duplicate objects!
- **Best rule:** If `@Bean` methods don't call each other directly (instead accepting collaborators as **method parameters** like `public OrderRepo orderRepo(ConnectionPool pool)`), `proxyBeanMethods = false` is fast and safe—because Spring injects the cached singleton parameter cleanly!

:::callout{type="tip" title="Clean Alternative: Pass @Bean Dependencies as Method Parameters"}
Even inside `@Configuration`, passing dependencies as parameters instead of calling sibling methods works safely in **both** Full Mode and Lite Mode:

```java
@Bean
public OrderRepo orderRepo(ConnectionPool pool) {
    return new OrderRepo(pool); // Spring injects the singleton pool bean!
}
```
:::

---

## 04. Quick Check

1. Why do we use `@Bean` inside `@Configuration` instead of `@Component` for libraries like Jackson's `ObjectMapper`?
2. What happens if you set `@Configuration(proxyBeanMethods = false)` and have `@Bean` method A directly call `@Bean` method B (`return new Repo(connectionPool());`)?

:::solution{title="Check Your Answers"}
1. Third-party library classes live compiled inside external JARs whose source code you cannot annotate with `@Component`. `@Bean` factory methods let you instantiate and configure them cleanly inside your own `@Configuration` class.
2. Spring skips generating the CGLIB proxy (Lite Mode), so calling `connectionPool()` invokes the normal Java method directly and creates a **brand-new `ConnectionPool` instance** instead of reusing the singleton from the container!
:::

---

## 05. What Comes Next?

We now know how to register beans using `@Service`/`@ComponentScan` and `@Configuration`/`@Bean`. Now suppose you register **two** different implementations of `PaymentGateway` (`stripeGateway` and `payPalGateway`), and `OrderService` asks for *one* `PaymentGateway` in its constructor.

Spring immediately stops startup with **`NoUniqueBeanDefinitionException`**! How does Spring decide which candidate wins, how do `@Primary` and `@Qualifier` interact, and what if you actually want *all* matching implementations injected as a `List` or `Map`?

We solve **Bean Disambiguation** next in **Lesson 5.2**.

---

## 06. References & Official Docs

- [Spring Framework Reference — Classpath Scanning and Managed Components](https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html)
- [Spring Framework Reference — Java-based Container Configuration (`@Configuration` & `@Bean`)](https://docs.spring.io/spring-framework/reference/core/beans/java.html)
- [Spring Framework Reference — `@Bean` Method Inter-Dependencies & CGLIB Proxies](https://docs.spring.io/spring-framework/reference/core/beans/java/configuration-annotation.html)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Stereotype annotation** | `@Component`, `@Service`, `@Repository`, or `@Controller`, marking your classes for automatic container discovery. |
| **`@ComponentScan`** | Tells Spring which base packages (and subpackages) to scan recursively for stereotype-annotated classes. |
| **`@Configuration`** | Marks a class as a source of `@Bean` factory methods, wrapped in a CGLIB proxy by default to preserve singleton inter-bean calls. |
| **`@Bean`** | Method-level annotation instructing Spring to register the returned object as a managed bean (ideal for 3rd-party classes). |
| **Lite Mode (`proxyBeanMethods = false`)** | Disables `@Configuration` CGLIB proxying; `@Bean` methods skip container interception when called directly from sibling methods. |
