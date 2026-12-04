---
title: "Bean Lifecycle Callbacks: Initialization, Destruction & Post-Processors"
slug: spring-bean-lifecycle-callbacks-and-post-processors
subject: backend-distributed-systems
abstract: Trace every step of a Spring bean's life from instantiation to graceful shutdown—comparing @PostConstruct/@PreDestroy, InitializingBean/DisposableBean, and @Bean init/destroy methods, plus seeing how BeanPostProcessor powers @Transactional proxies.
tags:
  - spring-core
  - bean-lifecycle
  - post-processors
  - spring-boot-3
  - architecture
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

In [Lesson 4.1](/notes/spring-bean-definitions-naming-scopes), we watched Spring turn `@Service` and `@Bean` into `BeanDefinition` recipes and store singletons inside the `ApplicationContext`.

Now imagine a real backend service that needs to:
1. Warm up a currency exchange cache from an API or verify external credentials **right after** all dependencies and `@Value` settings are wired in.
2. Cleanly shut down a background `ExecutorService` thread pool **right before** Kubernetes kills the pod.

Ask yourself: **why not put that warm-up code straight inside the constructor, and cleanup inside `finalize()`?**
Remember two big catches from earlier lessons:
- Any setter-injected or `@Value`-annotated properties aren't even populated yet while a no-arg constructor runs—and doing heavy network I/O inside a constructor makes unit testing miserable!
- Java's `finalize()` is deprecated and non-deterministic (Java Core Lesson 1.4)—it gives zero guarantee your threads will close cleanly when the server stops.

Instead, Spring gives every managed bean a predictable, ordered **Bean Lifecycle**. Let's trace every single step from birth to shutdown—and uncover how **`BeanPostProcessor`** secretly wraps your beans in `@Transactional` and `@Async` proxies!

---

## 01. The Complete Bean Lifecycle (Step by Step)

When Spring creates a singleton bean from its `BeanDefinition` recipe, it walks through these steps in strict order:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Spring Bean Lifecycle Execution Order                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. Instantiate Bean             ──▶ Runs Constructor                  │
│          │                                                              │
│          ▼                                                              │
│   2. Populate Properties          ──▶ Injects @Autowired / @Value fields│
│          │                                                              │
│          ▼                                                              │
│   3. Aware Callbacks              ──▶ BeanNameAware, ApplicationContext │
│          │                                                              │
│          ▼                                                              │
│   4. BeanPostProcessor (BEFORE)   ──▶ postProcessBeforeInitialization() │
│          │                                                              │
│          ▼                                                              │
│   5. Initialization Callbacks     ──▶ 1) @PostConstruct                 │
│          │                            2) InitializingBean.afterPropsSet()│
│          │                            3) @Bean(initMethod = "...")       │
│          ▼                                                              │
│   6. BeanPostProcessor (AFTER)    ──▶ postProcessAfterInitialization()  │
│          │                            ★ Wraps bean in @Transactional /  │
│          │                              @Async AOP Proxy!               │
│          ▼                                                              │
│   7. Bean Ready in Context        ──▶ Serves live HTTP requests         │
│          │                                                              │
│          ▼  (On Application Shutdown / SIGTERM)                         │
│   8. Destruction Callbacks        ──▶ 1) @PreDestroy                    │
│                                       2) DisposableBean.destroy()       │
│                                       3) @Bean(destroyMethod = "...")   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Look closely at steps **4, 5, and 6**—that ordering explains one of the most famous behaviors in Spring:
- Step **2** populates dependencies first, so by step **5** (`@PostConstruct`), all `@Autowired` collaborators and `@Value` properties are 100% ready.
- Step **6** (`postProcessAfterInitialization`) runs **after** `@PostConstruct`—giving Spring's AOP engine a chance to wrap the fully initialized bean inside a Proxy!

---

## 02. Three Ways to Hook Init & Destroy (And Which One to Pick)

Spring gives you three ways to run setup (`init`) and cleanup (`destroy`) methods on a bean:

### Approach 1: `@PostConstruct` and `@PreDestroy` (Recommended Default!)

These standard Jakarta annotations (`jakarta.annotation.*` in Spring Boot 3) work with zero coupling to Spring interfaces:

```java
package com.store.cache;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Component;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Component
public class CurrencyRateCache {

    private ExecutorService refresherPool;

    public CurrencyRateCache() {
        // Phase 1: Keep constructor light and fast!
    }

    @PostConstruct
    public void warmUpCache() {
        // Phase 5: Dependencies & @Value properties are guaranteed wired here
        this.refresherPool = Executors.newSingleThreadExecutor();
        System.out.println("Currency cache warmed up and background refresher started.");
    }

    @PreDestroy
    public void shutdown() {
        // Phase 8: Clean shutdown when Spring ApplicationContext closes
        if (refresherPool != null) {
            refresherPool.shutdown();
            System.out.println("Background refresher pool closed cleanly.");
        }
    }
}
```

:::callout{type="warning" title="Spring Boot 3 Import Trap: jakarta.annotation vs. javax.annotation"}
Starting with Spring Boot 3 (Jakarta EE 10), import **`jakarta.annotation.PostConstruct`** and **`jakarta.annotation.PreDestroy`**—the older `javax.annotation` package is gone unless added manually, and older imports won't work out of the box!
:::

### Approach 2: `InitializingBean` & `DisposableBean` Interfaces

Spring also defines two framework interfaces (`afterPropertiesSet()` and `destroy()`):

```java
@Component
public class LegacyWorker implements InitializingBean, DisposableBean {

    @Override
    public void afterPropertiesSet() {
        System.out.println("InitializingBean.afterPropertiesSet() called");
    }

    @Override
    public void destroy() {
        System.out.println("DisposableBean.destroy() called");
    }
}
```

**Why avoid this in new code?** It couples your domain class directly to `org.springframework.beans.factory` interfaces. Prefer `@PostConstruct` and `@PreDestroy` so your class stays plain Java!

### Approach 3: `@Bean(initMethod = "...", destroyMethod = "...")`

Wait—what if you want Spring to run `connect()` on startup and `close()` on shutdown for a **third-party library class** whose source code you cannot edit or annotate with `@PostConstruct`?

Use `@Bean`'s `initMethod` and `destroyMethod` inside a `@Configuration` class:

```java
@Configuration
public class MessagingConfig {

    @Bean(initMethod = "connect", destroyMethod = "disconnect")
    public ThirdPartyBrokerClient brokerClient() {
        return new ThirdPartyBrokerClient("tcp://broker.internal:9092");
    }
}
```

| Hook Style | Spring Coupling | Works on 3rd-Party Classes? | Execution Order (if combined) |
| :--- | :--- | :--- | :--- |
| **`@PostConstruct` / `@PreDestroy`** | None (Jakarta standard) | No (requires source edits) | **1st** (runs before others) |
| **`InitializingBean` / `DisposableBean`** | High (Spring interface) | No (requires source edits) | **2nd** |
| **`@Bean(initMethod / destroyMethod)`** | Zero inside target class | **Yes!** Ideal for external libs | **3rd** |

:::solution{title="Checkpoint: If a single bean uses BOTH @PostConstruct AND InitializingBean, which runs first?"}
**`@PostConstruct` runs first!** Under the hood, Spring invokes `@PostConstruct` inside `InitDestroyAnnotationBeanPostProcessor` (step 4/early init) right *before* `InitializingBean.afterPropertiesSet()` and `@Bean(initMethod = "...")`. Same for destruction: `@PreDestroy` fires first, followed by `DisposableBean.destroy()`, then `destroyMethod`.
:::

---

## 03. `BeanPostProcessor`: The Engine Behind `@Transactional` & Proxies

Look back at steps 4 and 6 of our lifecycle diagram—what is a **`BeanPostProcessor`**, and why does Spring run it for **every single bean** in your container?

Think of `BeanPostProcessor` as a global **factory inspector** sitting on the assembly line: every bean created by Spring passes through `postProcessBeforeInitialization()` and `postProcessAfterInitialization()`, where the processor can inspect, validate, or even **replace** the bean with a wrapped proxy!

```java
@Component
public class StartupAuditPostProcessor implements BeanPostProcessor {

    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) {
        // Runs BEFORE @PostConstruct for every bean in the context
        return bean;
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) {
        // Runs AFTER @PostConstruct — Spring's AOP engine returns a Proxy here!
        if (beanName.endsWith("Service")) {
            System.out.println("[Audit] Initialized service bean: " + beanName);
        }
        return bean;
    }
}
```

**Why does this explain half of Spring Boot's "magic"?**
- When you annotate a method with `@Transactional`, `@Async`, or `@Cacheable`, a built-in Spring `BeanPostProcessor` (`AnnotationAwareAspectJAutoProxyCreator`) intercepts your service in step 6 (`postProcessAfterInitialization`) and returns a **CGLIB Proxy** wrapping your real `OrderService`!
- That proxy opens the database transaction before your method runs and commits (or rolls back) right after.

### Quick Distinction: `BeanFactoryPostProcessor` vs. `BeanPostProcessor`

| Hook Interface | When It Runs | What It Receives | Real-World Example |
| :--- | :--- | :--- | :--- |
| **`BeanFactoryPostProcessor`** | **Before** any bean object exists (`Lesson 4.1`) | **`BeanDefinition` recipes** | Replacing `${db.url}` placeholders from `application.yml` |
| **`BeanPostProcessor`** | **During** bean initialization (steps 4 & 6) | **Live bean instances** | Wrapping beans in `@Transactional` / `@Async` AOP proxies |

---

## 04. Graceful Shutdown & The `prototype` Destruction Catch

Two practical production reminders before you ship lifecycle hooks:

1. **Enable Graceful Shutdown in Spring Boot 3:** In Kubernetes, sending `SIGTERM` stops a pod. Setting `server.shutdown=graceful` in `application.yml` tells Spring to finish active HTTP requests cleanly before invoking **`@PreDestroy`** hooks—saving your database pools and background workers from mid-flight kills! *(Note: `kill -9` / `SIGKILL` skips JVM shutdown hooks completely, so `@PreDestroy` will not run on a hard crash.)*
2. **Remember `prototype` beans (`Lesson 4.1`):** Spring manages `@PreDestroy` **only** for `singleton` (and web-scoped) beans. If a bean is `@Scope("prototype")`, Spring creates it, runs `@PostConstruct`, hands it to you, and never calls `@PreDestroy`!

:::solution{title="Checkpoint: Why do @Transactional proxies get created in postProcessAfterInitialization instead of before @PostConstruct?"}
First, your bean finishes setting up its own state inside `@PostConstruct`. Only *after* initialization succeeds does `BeanPostProcessor.postProcessAfterInitialization()` wrap the finished object cleanly in an AOP proxy—and notice a corollary: calling a `@Transactional` method *inside* `@PostConstruct` won't trigger a transaction because the proxy wrapper hasn't been applied yet!
:::

---

## 05. Quick Check

1. Which lifecycle callback works cleanly on a third-party class where you cannot add `@PostConstruct`?
2. What is the difference between **`BeanFactoryPostProcessor`** and **`BeanPostProcessor`**?

:::solution{title="Check Your Answers"}
1. **`@Bean(initMethod = "...", destroyMethod = "...")`** inside a `@Configuration` class, letting Spring call the library class's public setup/teardown methods without modifying its source code.
2. `BeanFactoryPostProcessor` inspects/modifies **`BeanDefinition` recipes before instantiation**, whereas `BeanPostProcessor` inspects/modifies or wraps **live bean instances** right before and after initialization callbacks.
:::

---

## 06. What Comes Next?

You now understand the entire lifecycle of a Spring bean (`4.1`–`4.2`)—from `BeanDefinition` recipes, naming, and scopes through `@PostConstruct`, `BeanPostProcessor` proxies, and `@PreDestroy`.

Look back at how we declared beans along the way: `@Service`, `@Component`, and `@Bean` inside `@Configuration`. Wait—**what happens inside a `@Configuration` class when one `@Bean` method calls another `@Bean` method directly (`orderService()` calling `orderRepo()`)?** Does Java run `new PostgresOrderRepository()` twice, or does Spring do something clever with CGLIB?

We kick off **Module 05: Spring Configuration Approaches** with **`@Configuration`, `@Bean` & Component Scanning** in **Lesson 5.1**.

---

## 07. References & Official Docs

- [Spring Framework Reference — Customizing the Nature of a Bean (Lifecycle Callbacks)](https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html)
- [Spring Framework Reference — Container Extension Points (`BeanPostProcessor` & `BeanFactoryPostProcessor`)](https://docs.spring.io/spring-framework/reference/core/beans/factory-extension.html)
- [Spring Boot Reference — Graceful Shutdown](https://docs.spring.io/spring-boot/reference/web/graceful-shutdown.html)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`@PostConstruct`** | Jakarta annotation marking a method that runs automatically once right after dependencies are injected. |
| **`@PreDestroy`** | Jakarta annotation marking a cleanup method invoked right before the container destroys a singleton bean. |
| **`InitializingBean` / `DisposableBean`** | Spring interfaces offering `afterPropertiesSet()` and `destroy()` hooks (less preferred than annotations). |
| **`BeanPostProcessor`** | Hook interface running before and after initialization on every bean, enabling proxy wrapping like `@Transactional`. |
| **`BeanFactoryPostProcessor`** | Hook interface running before any beans are constructed, modifying `BeanDefinition` metadata directly. |
