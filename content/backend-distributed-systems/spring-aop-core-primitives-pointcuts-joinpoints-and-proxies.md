---
title: "AOP Core Primitives: Cross-Cutting Concerns, Pointcuts & JoinPoints"
slug: spring-aop-core-primitives-pointcuts-joinpoints-and-proxies
subject: backend-distributed-systems
abstract: Understand why Spring AOP exists alongside OOP to clean up cross-cutting concerns like logging and transactions, master Pointcut syntax (execution, within, @annotation), compare JDK Dynamic Proxy vs. CGLIB, and avoid the self-invocation proxy trap.
tags:
  - spring-aop
  - pointcuts
  - proxies
  - spring-core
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

Object-Oriented Programming (`OrderService`, `PaymentService`, `InventoryService`) splits your business rules cleanly into focused classes. Now ask yourself what happens the day your team lead says:

> *"Hey, we need execution timing logs, security checks, and audit trails on every public method across all 20 service classes!"*

Without a better tool, you open 20 files and copy-paste `long start = System.nanoTime(); ...` at the top and bottom of 80 methods! Two awful things happen at once:
1. **Code tangling:** Every business method gets buried inside logging and timing boilerplate.
2. **Code scattering:** Changing your timing log format later means editing 80 places across 20 files!

Notice that logging, security, caching, and database transactions cut *horizontally* across many unrelated classes—so we call them **Cross-Cutting Concerns**. **Spring AOP (Aspect-Oriented Programming)** lets you pull those concerns out into **one clean class (an Aspect)** and wrap your services automatically at runtime without touching business code.

---

## 01. The Five AOP Building Blocks (In Plain English)

Before writing any `@Aspect`, lock in the five core words Spring AOP uses:

| Term | Plain Meaning | Real-World Example |
| :--- | :--- | :--- |
| **Aspect** | The single class holding your shared cross-cutting logic (like `@Slf4j` timing or security). | `LoggingAspect` |
| **Target Object** | Your real business service being wrapped (`OrderService`). | `orderService` bean |
| **JoinPoint** | A specific point during execution where an aspect *could* plug in. *(In Spring AOP, a JoinPoint is **always a method call**.)* | Calling `orderService.checkout(...)` |
| **Pointcut** | A filter expression matching **which** JoinPoints should be intercepted. | *"Every method in `com.store.service`"* |
| **Advice** | The code that actually runs when a Pointcut matches (*when* + *what* to run: `@Before`, `@After`, `@Around`). | Measure elapsed ms & log it |

Think of it like airport security:
- Every passenger walking into the terminal is a **JoinPoint** (method call).
- The rule *"Screen all international departures"* is your **Pointcut**.
- The actual bag-scan procedure is your **Advice**, run by the Security **Aspect**!

---

## 02. Pointcut Expression Syntax (`execution`, `within`, `@annotation`)

How do you write a filter telling Spring *which* methods to intercept? Let's decode the most common expression piece by piece:

```text
execution(* com.store.service.*.*(..))
          │ └─────────┬───────┘ │ │ └── Any number/type of parameters (0 or more)
          │           │         │ └─── Any method name
          │           │         └──── Any class in com.store.service
          │           └───────────── Exact package
          └──────────────────────── Any return type (void, String, Order...)
```

*(Bonus wildcard rule: notice `service.*.*(..)` matches classes **directly inside** `service`, whereas adding two dots `service..*.*(..)` matches classes inside `service` **and all subpackages**!)*

In real Spring Boot projects, three Pointcut designators handle 95% of use cases:

1. **`execution(...)` — Match Specific Signatures:**
   ```java
   @Pointcut("execution(public * com.store.service..*(..))")
   public void allPublicServiceMethods() {} // Reusable named Pointcut!
   ```
2. **`within(...)` — Match Whole Classes or Packages:**
   ```java
   @Pointcut("within(com.store.controller..*)")
   public void inWebControllers() {}
   ```
3. **`@annotation(...)` — Match Explicit Custom Annotations (Cleanest!):**
   Instead of guessing package strings that might rename later, create your own marker annotation `@TrackLatency`:
   ```java
   @Target(ElementType.METHOD)
   @Retention(RetentionPolicy.RUNTIME)
   public @interface TrackLatency {}
   ```
   Then match *only* methods you explicitly opt in:
   ```java
   @Pointcut("@annotation(com.store.aop.TrackLatency)")
   public void trackedMethods() {}
   ```

You can also combine named Pointcuts just like Java booleans: `allPublicServiceMethods() && !trackedMethods()`.

:::solution{title="Checkpoint: What is the difference between execution(* com.store.service.*.*(..)) and execution(* com.store.service..*(..))?"}
One dot (`service.*.*`) matches classes sitting **directly** inside `com.store.service` only (ignoring `com.store.service.payment`). Two dots (`service..*`) match `com.store.service` **plus every subpackage underneath it** recursively!
:::

---

## 03. Under the Hood: JDK Dynamic Proxy vs. CGLIB (And The Self-Invocation Trap)

Remember in **Lesson 4.2** when we saw `BeanPostProcessor.postProcessAfterInitialization()`? **That is the exact moment Spring AOP builds a Proxy around your bean!**

When another class calls `orderService.checkout(...)`, it isn't talking directly to your raw `OrderService` object—it is talking to Spring's **AOP Proxy**, which runs your Advice first and then forwards the call to your real `OrderService`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             How Spring AOP Intercepts Calls (And Self-Invocation!)      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   External Caller (OrderController)                                     │
│          │                                                              │
│          ▼                                                              │
│   ┌──────────────────────────────────┐                                  │
│   │  AOP Proxy (CGLIB Subclass)      │  ◀── Advice runs here!           │
│   │  • Starts timer / opens TX       │                                  │
│   └──────────────────┬───────────────┘                                  │
│                      │ forwards call                                    │
│                      ▼                                                  │
│   ┌──────────────────────────────────┐                                  │
│   │  Real Target: OrderService       │                                  │
│   │  • checkout() runs               │                                  │
│   │  • Calls this.helper() directly ─┼──▶ ❌ BYPASSES THE PROXY!        │
│   └──────────────────────────────────┘      (Self-invocation ignores    │
│                                              @Aspect / @Transactional!) │
└─────────────────────────────────────────────────────────────────────────┘
```

### JDK Dynamic Proxy vs. CGLIB Proxy

| Feature | JDK Dynamic Proxy | CGLIB Proxy *(Spring Boot 2/3 Default)* |
| :--- | :--- | :--- |
| **Requirement** | Target **must** implement an interface (`OrderServiceImpl implements OrderService`) | Works on **any non-final class** even with zero interfaces! |
| **How it's built** | Uses `java.lang.reflect.Proxy` implementing your interfaces at runtime | Dynamically generates a **subclass** (`OrderService$$SpringCGLIB$$0`) extending your class |
| **Class/Method Limits** | Only intercepts interface methods | Cannot intercept **`final` classes** or **`final`/`private`/`static` methods** *(can't override `final`, Java Core 1.10!)* |

Notice how Java Core Module 1 connects right back here: because CGLIB works by **subclassing and overriding**, marking a Spring `@Service` class or method as **`final`** blocks CGLIB from proxying it! Same for `private` and `static` methods—only external calls hitting `public` (or package-private/protected non-final) methods through the proxy get intercepted!

:::callout{type="warning" title="Watch Out for the Self-Invocation Trap!"}
Suppose `OrderService.checkout()` calls `this.applyDiscount()` inside the same class, and `applyDiscount()` has `@TrackLatency` (or `@Transactional`). Because **`this`** points to the raw `OrderService` object—*not* the outer CGLIB proxy—your aspect **never runs**! Fix it by moving `applyDiscount()` into a separate injected bean (`DiscountService`) so the call crosses the proxy boundary cleanly.
:::

---

## 04. Quick Check

1. Why do we say Spring AOP intercepts **method executions only**, rather than field writes?
2. If you make `public final class PaymentService`, what happens when Spring Boot tries to wrap it in a CGLIB proxy for AOP?

:::solution{title="Check Your Answers"}
1. Because Spring AOP creates **runtime proxies** (JDK or CGLIB) wrapping method calls on Spring-managed beans—it does not modify bytecode for raw field access or local constructors (that would require compile-time/load-time AspectJ weaving).
2. Because CGLIB works by **generating a subclass** of `PaymentService`, marking the class `final` forbids inheritance—preventing CGLIB from extending or proxying its methods!
:::

---

## 05. What Comes Next?

We now know how to target methods with **Pointcuts**, how Spring wraps beans inside **CGLIB proxies**, and why `this.method()` skips the proxy. Next comes writing real production **Advices**!

When should you use `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, or `@Around` with `ProceedingJoinPoint`—and what one missing line inside `@Around` accidentally breaks every endpoint in your service? We build them step by step in **Lesson 7.2**.

---

## 06. References & Official Docs

- [Spring Framework Reference — Aspect Oriented Programming with Spring](https://docs.spring.io/spring-framework/reference/core/aop.html)
- [Spring Framework Reference — AOP Concepts & Pointcut Expressions](https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/pointcuts.html)
- [Spring Framework Reference — Proxying Mechanisms (JDK vs. CGLIB & Self-Invocation)](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Cross-cutting concern** | Infrastructure behavior (logging, timing, transactions, security) shared across many unrelated business classes. |
| **Aspect (`@Aspect`)** | A modular class containing Pointcuts and Advices to keep cross-cutting logic in one place. |
| **JoinPoint** | A point during execution where an aspect can plug in (in Spring AOP, always a method invocation). |
| **Pointcut (`@Pointcut`)** | Filter expression (`execution`, `within`, `@annotation`) selecting which methods get intercepted. |
| **JDK vs. CGLIB Proxy** | Two runtime wrapper strategies: implementing interfaces (`JDK`) vs. generating subclasses (`CGLIB`, Spring Boot default). |
| **Self-invocation** | Calling `this.otherMethod()` inside the same bean, bypassing the outer AOP proxy completely. |
