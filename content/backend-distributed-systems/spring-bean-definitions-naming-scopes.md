---
title: "Spring Bean Definitions, Naming & Scopes"
slug: spring-bean-definitions-naming-scopes
subject: backend-distributed-systems
abstract: Understand why Spring stores BeanDefinition recipes before creating objects, how bean names work (including the two-uppercase-letters trap), how singleton, prototype, and web scopes behave, and how to fix the classic prototype-inside-singleton bug.
tags:
  - spring-core
  - beans
  - bean-scopes
  - architecture
  - concurrency
  - spring-boot-3
  - java
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 14m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 3.1](/notes/spring-boot-ioc-applicationcontext-componentscan-and-all-dependency-injection-types), we saw how Spring manages beans inside `ApplicationContext` and injects dependencies like `Dog` into `Car`. Now stop and ask a few practical questions that every backend developer eventually hits:

- When Spring starts up and scans `@Service` on `OrderService`, does it just run `new OrderService(...)` right on the spot?
- What **name** does Spring give that bean inside the container—and what breaks if two classes in different packages share the same name?
- Does Spring create **one** `OrderService` shared by 10,000 users at once, or a new copy per request?

In this lesson, we open up Spring's `ApplicationContext` to inspect **Bean Definitions** (the recipes), **Bean Naming rules**, **Bean Scopes** (`singleton`, `prototype`, `request`, `session`), and a sneaky scoping bug that trips up even experienced Spring engineers.

---

## 01. Why Spring Builds `BeanDefinition` Recipes First (Before Any `new`)

When `SpringApplication.run(...)` boots, you might picture Spring scanning classes and immediately calling `new` on every `@Service`.

Actually, Spring pauses and creates a **recipe card** first—an internal metadata object called a **`BeanDefinition`**.

Think of a restaurant kitchen:
- A **`BeanDefinition`** is the **recipe card** (class name, constructor rules, scope, `@Lazy` flag, `${...}` config placeholders, init/destroy methods).
- A **Bean Instance** is the **cooked dish** sitting on the table (the live object in heap memory).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             From Annotations to BeanDefinition to Live Beans            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   @Service / @Bean          BeanDefinitionRegistry        Bean Cache    │
│   ┌──────────────┐          ┌────────────────────┐      ┌────────────┐  │
│   │ OrderService │ ─scan──▶ │ Recipe Card:       │ ─new▶│ Singleton  │  │
│   │ URLParser    │          │ • className        │      │ Instance   │  │
│   └──────────────┘          │ • scope=singleton  │      └────────────┘  │
│                             │ • lazyInit=false   │                      │
│                             │ • initMethod       │ ─new▶ Fresh Copy     │
│                             └────────────────────┘      (if prototype!) │
│                                      ▲                                  │
│                                      │                                  │
│                       BeanFactoryPostProcessor                          │
│                       edits recipes BEFORE any new!                     │
│                       (e.g., resolves ${db.url})                        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Why bother with a two-step recipe?** Two huge reasons:
1. **Editing before cooking:** Helper hooks (`BeanFactoryPostProcessor`) can inspect and tweak recipes—like replacing `${stripe.api-key}` with the real key from `application.yml`—*before* a single bean object exists!
2. **Stamping multiple copies:** If a bean uses `prototype` scope, Spring keeps that single `BeanDefinition` recipe on file and stamps out fresh objects from it whenever your app asks for one.

---

## 02. How Spring Names Beans (And Why Collisions Happen)

Every bean inside Spring's registry sits under a unique `String` key (its **bean name** or ID). How does Spring pick that name?

| How You Declared the Bean | Default Name Generated | Custom Override |
| :--- | :--- | :--- |
| **`@Component` / `@Service` / `@Repository`** | Lower-camelCase short class name (`OrderService` → **`orderService`**) | `@Service("customOrderSvc")` |
| **Two+ leading uppercase letters** | Keeps original casing (`URLParser` → **`URLParser`**!) | `@Component("urlParser")` |
| **`@Bean` method inside `@Configuration`** | Exact **method name** (`public ObjectMapper fastMapper()` → **`fastMapper`**) | `@Bean("jsonMapper")` |

Wait—look closely at row 2 (`URLParser` → `URLParser`, **not** `uRLParser`)!
Spring uses standard JavaBeans `Introspector.decapitalize()` rules: if **both** the first and second characters are uppercase (like `URLParser` or `HTTPClient`), Spring leaves the name untouched as `URLParser` instead of creating an awkward `uRLParser`.

### Two Classic Naming Errors You Will See

1. **`ConflictingBeanDefinitionException`:** Suppose `com.app.billing.Validator` and `com.app.orders.Validator` are *both* annotated with `@Component`. Even though they live in different packages, both try to claim the default short name **`"validator"`**—and Spring aborts startup! **Fix:** Give one an explicit name (`@Component("billingValidator")`).
2. **`NoUniqueBeanDefinitionException`:** Suppose both `StripeGateway` and `PayPalGateway` implement `PaymentGateway` (`stripeGateway` and `payPalGateway`). Names don't collide, **but** when `OrderService(PaymentGateway gateway)` asks Spring for *one* `PaymentGateway` by type, Spring finds two candidates and stops unless you clarify with `@Primary` or `@Qualifier`.

```java
// Checking exact bean names & instances inside ApplicationContext
String[] names = context.getBeanDefinitionNames();
OrderService svc = context.getBean("orderService", OrderService.class);
```

:::solution{title="Checkpoint: What bean name does Spring assign to @Service public class DBConnectionPool?"}
Notice the first **two** characters (`DB`) are both uppercase! Following `Introspector.decapitalize()`, Spring keeps the name **`DBConnectionPool`** instead of turning it into `dBConnectionPool`.
:::

---

## 03. Bean Scopes: How Long Does a Bean Live?

Once Spring knows the recipe and name, the next rule in `BeanDefinition` is **Scope**: *how many instances should Spring create from this recipe, and who shares them?*

| Scope | Instances Created | Created When? | Thread-Safe by Default? | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **`singleton`** *(default)* | **1 per `ApplicationContext`** | At startup *(unless `@Lazy`)* | **Only if stateless!** | Services, Repositories, REST clients |
| **`prototype`** | **New object every request** | When requested / injected | Yes *(each caller gets own)* | Stateful builders, per-task objects |
| **`request`** *(web)* | **1 per HTTP request** | On HTTP request start | Yes *(scoped to 1 request)* | Request correlation ID, trace context |
| **`session`** *(web)* | **1 per user HTTP session** | On user session start | Mostly *(careful with async tabs)* | Shopping cart, user preferences |
| **`application`** *(web)* | **1 per `ServletContext`** | On web app startup | Only if stateless | Global web metadata cache |

### 1. Spring `singleton` ≠ Java GoF `Singleton` (Crucial Distinction!)

Remember Lesson 1.7 in Java Core where we wrote `private static Singleton instance;`?
- **Java GoF `Singleton`:** One instance per **JVM / ClassLoader**.
- **Spring `singleton`:** One instance per **`ApplicationContext` container**, mapped by bean name! If you declare two `@Bean` methods returning `RestClient` named `"fastClient"` and `"slowClient"`, you have **two** `RestClient` objects in the same Spring container—each is a singleton *under its own bean name*.

:::callout{type="warning" title="Never Store Per-Request State Inside a Singleton Bean!"}
Because **all concurrent HTTP threads share the exact same `OrderService` singleton**, putting mutable fields on a `@Service` causes race conditions between users:

```java
@Service
public class OrderService {
    private String currentCustomerId; // ❌ DANGER! User B will overwrite User A's ID!
}
```
Keep Spring singletons **stateless**: store per-request values in local method variables or request-scoped objects, never in service fields!
:::

### 2. `prototype` Scope (And the Hidden Cleanup Rule)

Mark a bean with `@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)` (or `"prototype"`):

```java
@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class ShoppingCartDraft {
    private final List<String> items = new ArrayList<>();
}
```

Ask Spring for it twice (`context.getBean(ShoppingCartDraft.class)`), and `cart1 == cart2` returns **`false`**—two completely separate objects on the heap!

**Watch out for cleanup:** Spring constructs and injects a `prototype` bean, hands it to you, and then **forgets it exists** (so it doesn't track thousands of short-lived objects in memory). Because of that, **Spring does NOT call `@PreDestroy` on `prototype` beans** when the app shuts down!

---

## 04. The Classic Trap: Injecting a `prototype` Bean into a `singleton`

Look carefully at this code—9 out of 10 developers expect `process()` to get a brand-new `PrototypeTask` on every HTTP call:

```java
@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class PrototypeTask {
    private final String id = UUID.randomUUID().toString();
    public String getId() { return id; }
}

@Service // Default singleton scope!
public class ReportController {
    private final PrototypeTask task;

    public ReportController(PrototypeTask task) {
        this.task = task;
    }

    public String run() {
        return task.getId(); // Prints the EXACT SAME UUID every single time!
    }
}
```

Wait—we marked `PrototypeTask` as `prototype`! **Why did `run()` print the exact same UUID for every single user?!**

Think back to Lesson 3.2: **`ReportController` is a `singleton`, so its constructor ran ONLY ONCE when Spring started up!** Spring asked the container for one `PrototypeTask`, injected it into `this.task`, and never called the constructor again—making `PrototypeTask` effectively trapped as a singleton!

### Two Clean Fixes in Spring Boot 3

```text
┌─────────────────────────────────────────────────────────────────────────┐
│        Fixing Prototype / Request Bean Inside a Singleton Service       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Fix 1: ObjectProvider<T>           Fix 2: Scoped Proxy Mode           │
│   ┌──────────────────────────┐       ┌───────────────────────────────┐  │
│   │ ReportController         │       │ ReportController              │  │
│   │  └─ ObjectProvider<Task> │       │  └─ Proxy$$Task (singleton!)  │  │
│   └────────────┬─────────────┘       └──────────────┬────────────────┘  │
│                │ .getObject()                       │ forwards call     │
│                ▼                                    ▼                   │
│         [ Fresh Task #1 ]                  [ Fresh Task per Request ]   │
│         [ Fresh Task #2 ]                    (CGLIB proxy looks up real │
│                                               bean behind the scenes)   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Fix 1: Inject `ObjectProvider<T>` (Cleanest for `prototype`!)
```java
@Service
public class ReportController {
    private final ObjectProvider<PrototypeTask> taskProvider;

    public ReportController(ObjectProvider<PrototypeTask> taskProvider) {
        this.taskProvider = taskProvider;
    }

    public String run() {
        // Pulls a fresh PrototypeTask instance lazily on EVERY call!
        PrototypeTask freshTask = taskProvider.getObject();
        return freshTask.getId();
    }
}
```

#### Fix 2: `@RequestScope` / `ScopedProxyMode.TARGET_CLASS` (For Web Beans!)
When you use web scopes like `@RequestScope` (`@Scope(value = "request", proxyMode = ScopedProxyMode.TARGET_CLASS)`), Spring automatically injects a lightweight **CGLIB proxy** into your `singleton` service. Each time your service calls `requestContext.getTraceId()`, the proxy intercepts the call and routes it to the real `RequestContext` object belonging to *that thread's current HTTP request*!

:::solution{title="Checkpoint: Why do @RequestScope and @SessionScope use proxyMode = TARGET_CLASS by default?"}
Because almost every `@Service` and `@RestController` injecting them is a `singleton` created once at startup—when zero HTTP requests exist yet! A proxy lets Spring wire the singleton cleanly at boot time and look up the active request/session bean dynamically at runtime.
:::

---

## 05. Quick Check

1. What is the difference between a **`BeanDefinition`** and a live **Bean instance**?
2. Why does injecting `@Scope("prototype") Helper` directly into a `@Service` constructor give every HTTP request the exact same `Helper` object?

:::solution{title="Check Your Answers"}
1. A **`BeanDefinition`** is Spring's metadata *recipe* (class, scope, constructor/init metadata) editable before instantiation, whereas a **Bean instance** is the actual object created from that recipe on the heap.
2. A `@Service` is a `singleton` whose constructor runs **only once at startup**, so the single `Helper` passed during startup gets cached forever inside that service's field. Use `ObjectProvider<Helper>` or a scoped proxy instead.
:::

---

## 06. What Comes Next?

We now know how Spring builds `BeanDefinition` recipes, names every bean, and decides how many instances live in memory. Wait—what happens **right after** Spring creates that object, or **right before** your Kubernetes pod shuts down?

Suppose a bean needs to warm up an in-memory cache using `@Value` config (which isn't set during field injection yet!), wrap itself with `@Transactional` proxy magic, or cleanly close a thread pool on `SIGTERM`. That brings us to **Bean Lifecycle Callbacks & `BeanPostProcessor`s** in **Lesson 4.2**.

---

## 07. References & Official Docs

- [Spring Framework Reference — Bean Overview & Naming](https://docs.spring.io/spring-framework/reference/core/beans/definition.html)
- [Spring Framework Reference — Bean Scopes (`singleton`, `prototype`, `request`, `session`, Scoped Proxies)](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html)
- [Spring Framework API — `ObjectProvider`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/beans/factory/ObjectProvider.html)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`BeanDefinition`** | Metadata recipe card describing how Spring should create, configure, and scope a bean. |
| **`singleton` scope** | Default Spring scope creating one shared bean instance per `ApplicationContext` (under that bean name). |
| **`prototype` scope** | Scope creating a fresh bean instance every time it is requested; Spring does not manage its destruction. |
| **`@RequestScope` / `@SessionScope`** | Web scopes tying bean lifespan to one HTTP request or one user session via a scoped proxy. |
| **`ObjectProvider<T>`** | Lazy factory injected into singletons to fetch fresh `prototype` instances safely on demand. |
