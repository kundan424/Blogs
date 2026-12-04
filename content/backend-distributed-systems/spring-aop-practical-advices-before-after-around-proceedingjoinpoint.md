---
title: "Practical Advices: Intercepting Logging, Performance Timing & Transactions"
slug: spring-aop-practical-advices-before-after-around-proceedingjoinpoint
subject: backend-distributed-systems
abstract: Write production Spring AOP advices in Spring Boot 3—comparing @Before, @AfterReturning, @AfterThrowing, @After, and @Around with ProceedingJoinPoint, building a @TrackLatency timer, and ordering multiple aspects cleanly with @Order.
tags:
  - spring-aop
  - telemetry
  - observability
  - spring-core
  - spring-boot-3
  - java
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 10m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 7.1](/notes/spring-aop-core-primitives-pointcuts-joinpoints-and-proxies), we saw how Spring wraps beans inside CGLIB proxies and uses **Pointcuts** (`execution`, `within`, `@annotation`) to choose *which* methods to intercept.

Now comes the action step: **Advice**—the code that runs when a method matches!

Ask yourself what you might want an Aspect to do around `OrderService.checkout(...)`:
- Check or log incoming arguments **before** `checkout()` starts?
- Audit the returned `OrderResult` **only if** `checkout()` succeeds?
- Send a Slack alert **if** `checkout()` throws an exception?
- Wrap **both** sides so you can measure total elapsed milliseconds with a stopwatch?

Spring gives you **five Advice types** for those exact jobs. Let's trace how they wrap a method like layers of an onion, build a real `@TrackLatency` timing aspect, and watch out for the classic `@Around` return bug.

---

## 01. The Five Advice Types (The Method Execution Timeline)

Picture your AOP Proxy wrapping the target method like two halves of a sandwich:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                How the Five Advices Wrap checkout()                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Caller ──▶ [ 1. @Around (Before pjp.proceed()) ]                      │
│                  │                                                      │
│                  ▼                                                      │
│              [ 2. @Before ]                                             │
│                  │                                                      │
│                  ▼                                                      │
│              ┌──────────────────────────────────┐                       │
│              │   REAL TARGET: checkout() runs   │                       │
│              └───────┬──────────────────┬───────┘                       │
│          (succeeds)  │                  │  (throws Exception)           │
│                      ▼                  ▼                               │
│          [ 3a. @AfterReturning ]  [ 3b. @AfterThrowing ]                │
│                      │                  │                               │
│                      └────────┬─────────┘                               │
│                               ▼                                         │
│              [ 4. @After (always runs, like finally) ]                  │
│                               │                                         │
│                               ▼                                         │
│              [ 5. @Around (After pjp.proceed(), returns result) ]       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

| Advice Annotation | When It Runs | Can Cancel Target Call? | Best Practical Use Case |
| :--- | :--- | :---: | :--- |
| **`@Before`** | Right before the method starts | Yes *(by throwing)* | Request argument logging, permission checks |
| **`@AfterReturning`** | Only after normal return *(reads `returning`)* | No | Success audit logs (`returning = "result"`) |
| **`@AfterThrowing`** | Only if an exception is thrown *(reads `throwing`)* | No *(re-throws by default)* | Error alerts / failure metrics |
| **`@After`** | Always after method finishes *(like Java `finally`)* | No | Clearing thread-local `MDC` trace context |
| **`@Around`** | Wraps **both** before & after via `ProceedingJoinPoint` | **Yes!** | Execution timing, retries, caching, transactions |

---

## 02. Hands-On Advices in Spring Boot 3 (`spring-boot-starter-aop`)

First, add Spring Boot's AOP starter in `pom.xml` (Spring Boot 3 auto-configures AspectJ proxying cleanly—no XML needed):

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aop</artifactId>
</dependency>
```

### 1. `@Before`, `@AfterReturning` & `@AfterThrowing`

Notice how `@Before` accepts **`JoinPoint`** (to inspect the method name and arguments), while `@AfterReturning` and `@AfterThrowing` can bind the return value or thrown exception safely:

```java
@Aspect
@Component
@Slf4j
public class OrderAuditAspect {

    @Before("execution(* com.store.service.OrderService.checkout(..))")
    public void logMethodEntry(JoinPoint joinPoint) {
        log.info("Starting {} with args={}",
                joinPoint.getSignature().toShortString(),
                Arrays.toString(joinPoint.getArgs()));
    }

    @AfterReturning(
        pointcut = "execution(* com.store.service.OrderService.checkout(..))",
        returning = "result"
    )
    public void auditSuccess(JoinPoint joinPoint, OrderResult result) {
        log.info("Completed {} -> orderId={}",
                joinPoint.getSignature().getName(),
                result.getOrderId());
    }

    @AfterThrowing(
        pointcut = "execution(* com.store.service.OrderService.*(..))",
        throwing = "ex"
    )
    public void alertOnFailure(JoinPoint joinPoint, Exception ex) {
        log.error("Exception in {}: {}", joinPoint.getSignature().getName(), ex.getMessage());
    }
}
```

*(Notice `auditSuccess` binds `OrderResult result` directly! If `checkout()` returns something *other* than `OrderResult`, Spring safely skips calling `auditSuccess`.)*

---

## 03. `@Around` & `ProceedingJoinPoint` (Building a Performance Timer)

To measure **how fast** any `@TrackLatency` method runs, we need `@Before` *and* `@After` sharing the exact same start timestamp—which is what **`@Around`** does cleanly!

Look at how `@Around` uses **`ProceedingJoinPoint`** (a subclass of `JoinPoint` with one extra superpower method: **`.proceed()`**):

```java
@Aspect
@Component
@Slf4j
public class PerformanceAspect {

    @Around("@annotation(com.store.aop.TrackLatency)")
    public Object measureExecutionTime(ProceedingJoinPoint pjp) throws Throwable {
        long startNanos = System.nanoTime();
        try {
            // Execute the real target method (or next aspect in chain)
            Object result = pjp.proceed();
            return result; // CRITICAL: Always return the target's result!
        } finally {
            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000;
            String method = pjp.getSignature().toShortString();
            if (elapsedMs > 500) {
                log.warn("[SLOW CALL] {} took {} ms", method, elapsedMs);
            } else {
                log.info("[PERF] {} took {} ms", method, elapsedMs);
            }
        }
    }
}
```

Tag any slow service method cleanly—zero timing clutter inside your business code:

```java
@Service
public class OrderService {

    @TrackLatency
    @Transactional
    public OrderResult checkout(OrderRequest request) {
        // 100% pure business code!
        ...
    }
}
```

:::callout{type="warning" title="Two Classic @Around Mistakes That Break Production"}
1. **Forgetting `pjp.proceed()`:** Your real target method is **never called**—it silently skips execution!
2. **Calling `pjp.proceed()` as `void` and returning `null` (or declaring `public void` on the advice):** Every caller of `orderService.checkout(...)` suddenly receives **`null`** even though `checkout()` saved the order! Always capture `Object result = pjp.proceed();` and **`return result;`**.
:::

:::solution{title="Checkpoint: Why did we put elapsedMs logging inside a finally block in measureExecutionTime?"}
If the target method throws an exception inside `pjp.proceed()`, any code sitting *below* `pjp.proceed()` without `finally` gets skipped! Using **`try { return pjp.proceed(); } finally { ... }`** guarantees latency is recorded even when a method crashes—while letting the exception propagate cleanly up to callers.
:::

---

## 04. Built-In Spring Features Using `@Around` & Ordering Multiple Aspects

Notice our `checkout()` method above had **both** `@TrackLatency` and `@Transactional`! Yes—Spring's own `@Transactional`, `@Cacheable`, and `@Retryable` are built right on top of AOP `@Around` interception!

When **two** aspects match the same method, how do you control which wraps which? Use **`@Order(n)`** (lower numbers sit on the **outside** of the onion):

```text
@Order(1) PerformanceAspect  ──▶ enters 1st (starts stopwatch)
    @Order(2) TransactionAspect  ──▶ enters 2nd (opens DB transaction)
        checkout() runs
    TransactionAspect closes  ──▶ commits or rolls back DB transaction
PerformanceAspect logs ms ──▶ exits last (includes DB commit time!)
```

If `PerformanceAspect` didn't have lower order (`@Order(1)`) than the transaction interceptor, your timing log might miss the database commit duration!

### Pragmatic Rule: When *Not* to Use AOP

Keep aspects strictly for **cross-cutting observability and policies** (timing, audit logging, rate limits, transactions). **Never** put core business math (like calculating discounts or mutating cart totals silently inside an `@Around` advice)—if a teammate reads `OrderService.checkout()`, all business logic should be visible right there in plain Java!

:::solution{title="Checkpoint: If AspectA has @Order(1) and AspectB has @Order(2), which @Before advice runs first, and which @Around finishes LAST?"}
**`AspectA` (`@Order(1)`) runs its `@Before` first and finishes its `@Around` LAST!** Just like nested parentheses `(A (B target B) A)`, the lower `@Order` sits on the outer shell—entering first on the way in, and exiting last on the way out.
:::

---

## 05. Quick Check

1. Which Advice annotation should you pick if you want to log a method's return value *without* altering or wrapping the call itself?
2. What breaks if an `@Around` advice calls `pjp.proceed()` and forgets `return result;`?

:::solution{title="Check Your Answers"}
1. **`@AfterReturning`** (using `returning = "result"`), which runs cleanly only when the target succeeds and leaves return flow untouched.
2. Callers receive **`null`** instead of the method's real return value (and non-`void` primitive returns like `int` or `boolean` crash with a `NullPointerException` during unboxing!).
:::

---

## 06. What Comes Next?

Congratulations—with **Lesson 7.2**, you have finished **Phase 1: Spring Framework Core**! You now understand IoC & Dependency Injection (`3.1`–`3.2`), Bean Definitions, Scopes & Lifecycles (`4.1`–`4.2`), Configuration & Disambiguation (`5.1`–`5.2`), and Spring AOP Proxies & Advices (`7.1`–`7.2`).

Now it's time to step into **Phase 2: Spring Boot 3 Core & REST APIs** (`Module 08`)—seeing how Spring Boot automates `@Configuration`, `@ComponentScan`, BOMs, and embedded servers so you stop writing endless setup code in **Lesson 8.1: What is Spring Boot? Opinionated Conventions & Initializr Anatomy**.

---

## 07. References & Official Docs

- [Spring Framework Reference — Declaring an Aspect & Advices (`@Before`, `@After`, `@Around`)](https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/advice.html)
- [Spring Framework Reference — Advice Ordering (`@Order`)](https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/advice.html#aop-ataspectj-advice-ordering)
- [Spring Boot Reference — AOP Starter](https://docs.spring.io/spring-boot/reference/features/aop.html)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Advice** | The action taken by an Aspect (`@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`) at a matched method. |
| **`JoinPoint`** | Parameter passed to non-around advices giving metadata like method signature and arguments. |
| **`ProceedingJoinPoint`** | `@Around`-only handle whose `.proceed()` method actually triggers the target method execution. |
| **`@Order`** | Annotation controlling nesting order when multiple aspects intercept the same method (lowest runs outermost). |
