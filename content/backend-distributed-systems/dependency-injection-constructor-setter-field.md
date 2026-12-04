---
title: "Types of Dependency Injection in Spring"
slug: dependency-injection-constructor-setter-field
subject: backend-distributed-systems
abstract: A practical, tutor-led guide to Constructor, Setter, and Field Injection in Spring Boot 3 and Java 21. Learn the object construction contract, why Constructor Injection guarantees final immutability and 2ms tests, when Setter Injection fits optional dependencies, and the five traps of Field Injection.
tags:
  - spring-core
  - dependency-injection
  - spring-boot
  - java
  - architecture
  - clean-code
  - testing
published: true
publishDate: Nov 12, 2026
updatedDate: Dec 05, 2026
readTime: 20m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 3.1](/notes/why-dependency-injection-decoupling-testability-separation-of-concerns), we saw *why* letting business services run `new PostgresOrderRepository()` locks your codebase down and ruins unit testing. Passing collaborators in from outside fixes both cleanly.

That leads straight to the everyday coding question: **how** should Spring hand those collaborators into your class? Spring gives you three options:

1. **Constructor Injection**
2. **Setter Injection**
3. **Field Injection** (`@Autowired` on a `private` field)

At first glance, all three seem to achieve the exact same thing: `OrderService` ends up holding an `OrderRepository`. Yet choosing the wrong one quietly decides whether your fields can be `final`, whether bugs fail at startup or crash at 2:00 AM with a `NullPointerException`, and whether unit tests run in **2 milliseconds** or **12 seconds**!

Let's inspect all three variants from plain Java up through modern Java 21 and Spring Boot 3 idioms so you know *why* Constructor Injection is the gold standard.

---

## 01. First Principles: Mandatory vs. Optional Collaborators

Before touching any Spring annotation, ask one plain Java question about every class you write:

> **What does this object strictly need just to exist in a valid state?**

Think about a car (just like `NiceCar` in Java Core Lesson 1.15):
- **Mandatory (`Engine`):** Can a car drive without an engine? **No.** Without an engine, it is broken from birth.
- **Optional (`AirConditioner`):** Can a car still start, steer, and brake if AC is missing? **Yes.**

```text
┌────────────────────────────────────────────────────────┐
│                      CAR OBJECT                        │
├────────────────────────────────────────────────────────┤
│  Mandatory: Engine                                     │
│  ├── Must be supplied the moment Car is constructed    │
│  └── Invalid / broken without it                       │
├────────────────────────────────────────────────────────┤
│  Optional:  AirConditioner                             │
│  ├── Can be attached later or defaulted to off/noop    │
│  └── Car still works safely without it                 │
└────────────────────────────────────────────────────────┘
```

Translate that straight to backend services:
- `OrderService` **cannot** place an order without `OrderRepository` and `PaymentGateway` → **mandatory**.
- `ReportService` might ping an optional `SlackNotifier` if configured, or skip it quietly → **optional**.

**The Cardinal Rule:** Never expose an object in a half-initialized state. When `new OrderService(...)` finishes running, every mandatory field must already be non-null and ready!

---

## 02. Constructor Injection (The Gold Standard)

With **Constructor Injection**, every required collaborator comes in through the class constructor—just like plain Java:

```java
public class OrderService {

    private final OrderRepository orderRepository;
    private final PaymentGateway paymentGateway;

    public OrderService(OrderRepository orderRepository, PaymentGateway paymentGateway) {
        if (orderRepository == null) throw new IllegalArgumentException("orderRepository cannot be null");
        if (paymentGateway == null) throw new IllegalArgumentException("paymentGateway cannot be null");
        this.orderRepository = orderRepository;
        this.paymentGateway = paymentGateway;
    }

    public OrderResponse placeOrder(OrderRequest request) {
        paymentGateway.charge(request.amount());
        return orderRepository.save(new Order(request));
    }
}
```

Look how clean that becomes inside Spring Boot 3: **if a class has only one constructor, `@Autowired` is completely optional (since Spring 4.3)**!

```java
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final PaymentGateway paymentGateway;

    // Single constructor: Spring wires both beans automatically!
    public OrderService(OrderRepository orderRepository, PaymentGateway paymentGateway) {
        this.orderRepository = orderRepository;
        this.paymentGateway = paymentGateway;
    }

    public OrderResponse placeOrder(OrderRequest request) {
        paymentGateway.charge(request.amount());
        return orderRepository.save(new Order(request));
    }
}
```

### The 4 Big Payoffs of Constructor Injection

1. **True Immutability (`final`):** Because fields are assigned inside the constructor, you mark them `private final`—making accidental reassignment impossible and helping thread safety across concurrent HTTP requests.
2. **Fail-Fast Null Safety:** Nobody (neither Spring nor a caller in a test) can construct a broken `OrderService` missing `orderRepository`.
3. **Zero-Framework Unit Tests:** Need a unit test? Pass Mockito mocks straight into `new OrderService(mockRepo, mockGateway)` in under **2 milliseconds**—no `@SpringBootTest` needed!
4. **Immediate Circular-Dependency Catch:** If `ServiceA` needs `ServiceB` in its constructor and `ServiceB` needs `ServiceA`, neither can be constructed first! Spring catches the cycle immediately on startup with a clear error:
```text
BeanCurrentlyInCreationException: Error creating bean with name 'serviceA':
Requested bean is currently in creation: Is there an unresolvable circular reference?
```
*(Forcing you to fix the messy design—e.g., extracting shared logic into `ServiceC`—instead of letting cycles rot in production.)*

---

## 03. Setter Injection (Strictly for Optional Collaborators)

In **Setter Injection**, Spring calls a no-arg constructor first, then invokes `@Autowired` setter methods afterward:

```java
@Service
public class ReportService {

    private NotificationChannel notificationChannel; // Cannot be final!

    public ReportService() {}

    @Autowired(required = false)
    public void setNotificationChannel(NotificationChannel notificationChannel) {
        this.notificationChannel = notificationChannel;
    }

    public void generateReport() {
        // Business logic...

        // Mandatory null check because the channel might be absent!
        if (notificationChannel != null) {
            notificationChannel.notifyComplete();
        }
    }
}
```

**When does Setter Injection make sense?**
Only when a collaborator is **genuinely optional** (like an optional Slack notification plugin or a no-op telemetry sink) or needs **live runtime reconfiguration** via JMX without restarting the app.

Watch out for its three trade-offs for anything mandatory:
- You lose `final` immutability.
- Between `new ReportService()` and `setNotificationChannel(...)`, the bean sits briefly half-baked (*temporal coupling*).
- Every method using that dependency must guard against `null`.

:::solution{title="Checkpoint: If your class has two constructors (one no-arg, one with dependencies), what happens in Spring if you omit @Autowired?"}
Remember Spring's rule: `@Autowired` is optional *only* when there is **a single constructor**. With two constructors, Spring won't guess which one to use—it defaults to the no-arg constructor and leaves your dependency fields `null` unless you mark your main injection constructor with `@Autowired`!
:::

---

## 04. Field Injection (Why `@Autowired` on Private Fields Is a Trap)

When learning Spring tutorials online, this is usually the first pattern people see—and the one architects spend years removing:

```java
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public void registerUser(String email, String password) {
        String hash = passwordEncoder.encode(password);
        userRepository.save(new User(email, hash));
        emailService.sendWelcome(email);
    }
}
```

Why do beginners love it? Zero constructor code! Three tiny `@Autowired` lines look super neat. Wait until you hit the **five real-world costs** hiding behind that neatness:

```text
┌────────────────────────────────────────────────────────┐
│             THE 5 TRAPS OF FIELD INJECTION             │
├────────────────────────────────────────────────────────┤
│ 1. Reflection Magic:   Bypasses private encapsulation  │
│ 2. Testing Pain:       Cannot test as a plain Java obj │
│ 3. Hidden SRP Bloat:   15 dependencies look "clean"    │
│ 4. Masked Cycles:      Hides circular design bugs      │
│ 5. Zero Immutability:  Fields can NEVER be final       │
└────────────────────────────────────────────────────────┘
```

1. **Relies on Reflection Hacks:** Because `userRepository` is `private` with no constructor or setter, Spring literally breaks Java encapsulation via reflection (`field.setAccessible(true); field.set(instance, repo);`). Your class cannot wire itself in plain Java.
2. **Makes Fast Unit Testing Awful:** Try writing a 2ms unit test:
```java
UserService service = new UserService();
service.registerUser("test@example.com", "secret"); // 💥 NullPointerException!
```
   You have **no way** to pass `mockRepo` into `service`! Either you write brittle string hacks like `ReflectionTestUtils.setField(service, "userRepository", mockRepo)` (which breaks silently at runtime if you rename the field!), or you boot the entire `@SpringBootTest` context—turning a 2ms test into a **12-second** test!
3. **Hides Single Responsibility Bloat:** With Constructor Injection, adding a 10th dependency creates an ugly 10-argument constructor that forces you to say: *"Hold on, this service is doing way too much—let's split it!"* With Field Injection, stacking 15 `@Autowired` fields looks misleadingly tidy, creating massive "God classes."
4. **Masks Circular Dependencies:** Spring constructs both beans with empty constructors first and injects fields later, hiding tangled cycles until proxy or lifecycle bugs bite you later.
5. **Forbids `final`:** Writing `@Autowired private final UserRepository userRepository;` won't even compile because `final` fields must be assigned during construction, not later via reflection!

---

## 05. Modern Production Shortcuts (Zero Boilerplate + Full Constructor Safety)

You don't have to write tedious 10-line constructors by hand to get Constructor Injection's safety! Modern Java 21 + Spring Boot 3 gives you two clean shortcuts:

### 1. Lombok `@RequiredArgsConstructor`

Combine Lombok's `@RequiredArgsConstructor` with `private final` fields:

```java
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public void registerUser(String email, String password) {
        String hash = passwordEncoder.encode(password);
        userRepository.save(new User(email, hash));
        emailService.sendWelcome(email);
    }
}
```

At compile time, Lombok automatically generates the exact constructor (`public UserService(UserRepository ..., EmailService ..., PasswordEncoder ...)`) directly in bytecode—so you keep `private final` immutability, zero reflection, and instant unit tests with minimal source code!

### 2. Java 21 `record` Components

Even better for lightweight clients or adapters: Java 17/21 `record` components are implicitly `private final`, and Java automatically generates a single canonical constructor that Spring Boot 3 uses directly:

```java
@Component
public record CurrencyExchangeClient(
    RestClient restClient,
    ExchangeProperties properties
) {
    public BigDecimal getRate(String sourceCurrency) {
        return restClient.get()
            .uri(properties.baseUrl() + "/rates/" + sourceCurrency)
            .retrieve()
            .body(BigDecimal.class);
    }
}
```

---

## 06. Side-by-Side Test Speed & Decision Matrix

Look at the night-and-day difference when writing one simple test:

```text
CONSTRUCTOR INJECTION TEST                  FIELD INJECTION TEST
┌────────────────────────────────┐         ┌────────────────────────────────┐
│ @Test                          │         │ @SpringBootTest // SLOW!       │
│ void testOrder() {             │         │ class OrderServiceTest {       │
│   var repo = mock(Repo.class); │         │   @Autowired OrderService svc; │
│   var svc = new Service(repo); │         │   @MockBean Repo repo;         │
│   svc.execute();               │         │   @Test void test() { ... }    │
│ }                              │         │ }                              │
└────────────────────────────────┘         └────────────────────────────────┘
  Execution time: ~2ms                       Execution time: ~12,000ms
```

| Architectural Dimension | Constructor Injection | Setter Injection | Field Injection |
| :--- | :--- | :--- | :--- |
| **Immutability (`final`)** | **Yes** (`private final`) | No | No (compile error!) |
| **Fail-Fast Null Safety** | **Construction time** | Runtime null checks | Runtime NPE hazard |
| **Pure Java Unit Testing** | **2ms (`new Service(...)`)** | Moderate (`new` + setters) | Needs reflection / `@SpringBootTest` |
| **Circular Dependency Catch** | **Fails clearly on boot** | Delayed | Delayed / Masked |
| **SRP Bloat Visibility** | **Immediately obvious** | Moderate | Hidden |
| **Official Spring Choice** | **Recommended Standard** | **Optional Dependencies Only** | **Discouraged Anti-Pattern** |

:::callout{type="tip" title="Three Simple Rules for Every New Spring Class"}
1. **Default to Constructor Injection** (or `@RequiredArgsConstructor` + `private final`) for 99% of beans; omit `@Autowired` when there is one constructor.
2. **Use Setter Injection** (`@Autowired(required = false)`) only for genuinely optional hooks, checking for `null` before calling them.
3. **Never write new Field Injection (`@Autowired` on fields)**—refactor legacy field injection into constructors whenever you touch an older class so you can unit-test it cleanly.
:::

---

## 07. Quick Check

1. Why does writing `@Autowired private final OrderRepository repo;` fail to compile?
2. Which single advantage of `@RequiredArgsConstructor` + `private final` makes it preferred over `@Autowired` on private fields?

:::solution{title="Check Your Answers"}
1. A **`final`** field in Java must be assigned inline or inside a **constructor** before object creation finishes. Field injection happens *after* construction via reflection, which Java rejects for `final` fields.
2. `@RequiredArgsConstructor` generates an actual public **constructor** at compile time, preserving `private final` immutability, circular-dependency detection, and framework-free 2ms unit testing (`new UserService(mockRepo, ...)`).
:::

---

## 08. What Comes Next?

We now know *why* Spring's IoC container wires objects (`3.1`) and *how* to inject them safely via constructors (`3.2`). Next question: **when Spring scans `@Service` or `@Component`, how many copies of that object live inside the `ApplicationContext`, how does Spring name them, and what happens if two threads use the same singleton bean at once?**

We kick off **Module 04: Spring ApplicationContext & Bean Lifecycle** by peeking inside **`Spring Bean Definitions, Naming & Scopes`** in **Lesson 4.1**.

---

## 09. References & Official Docs

- [Spring Framework Official Documentation — Dependencies & Collaborators](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
- [Spring Framework Official Documentation — Constructor-Based vs. Setter-Based DI](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html#beans-setter-injection)
- [Martin Fowler — Inversion of Control Containers and the Dependency Injection Pattern](https://martinfowler.com/articles/injection.html)
- [Robert C. Martin (Clean Coder) — Framework Bound](https://blog.cleancoder.com/uncle-bob/2014/05/11/FrameworkBound.html)

---

## 10. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Constructor Injection** | Supplying mandatory collaborators as arguments when instantiating the object, enabling `final` fields and fail-fast construction. |
| **Setter Injection** | Passing optional collaborators via public `@Autowired` setter methods after the object is constructed. |
| **Field Injection** | Placing `@Autowired` directly on `private` fields, forcing Spring to inject via reflection (`setAccessible(true)`). |
| **Temporal Coupling** | A hazard where an object temporarily exists in an invalid, partially initialized state between construction and setter invocation. |
| **`@RequiredArgsConstructor`** | Lombok annotation that generates a constructor covering all `final` and `@NonNull` fields at compile time. |
