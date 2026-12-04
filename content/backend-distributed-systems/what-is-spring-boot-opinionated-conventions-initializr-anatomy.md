---
title: "What is Spring Boot? Opinionated Conventions & Initializr Anatomy"
slug: what-is-spring-boot-opinionated-conventions-initializr-anatomy
subject: backend-distributed-systems
abstract: Understand what Spring Boot actually adds on top of Spring Framework—why manual XML and version juggling hurt before Boot, how Starter POMs and BOM dependency management work, and what every file from start.spring.io does.
tags:
  - spring-boot
  - spring-boot-3
  - conventions
  - starters
  - initializr
  - maven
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

In Phase 1 (`Modules 3–7`), we spent several lessons understanding **Spring Framework**—containers, beans, `@Configuration`, and AOP. Now ask yourself a super practical question:

> *"If Spring Framework already handles DI and AOP, what is **Spring Boot**—and why does almost every job posting ask for Spring Boot 3?"*

Here is the clearest way to picture it:
Imagine building a Spring web app back in 2013 without Spring Boot. Just to print `"Hello World"` over HTTP, you had to:
1. Manually pick compatible versions of Spring WebMVC, Jackson, Hibernate Validator, Servlet API, and Logback—praying they didn't throw `NoSuchMethodError` at runtime.
2. Write boilerplate `DispatcherServlet` config and XML/Java setup files.
3. Download Tomcat separately, package a `.war` archive, drop it into Tomcat's `webapps/` folder, and boot the external server.

Every team spent two days just wiring plumbing before writing one line of business code! **Spring Boot is NOT a replacement for Spring Framework**—it is an **opinionated wrapper and starter kit** sitting *on top of* Spring Framework that gives you sensible defaults, tested library versions, and an embedded web server so `main()` starts in seconds.

---

## 01. Three Core Ideas Behind Spring Boot

Spring Boot works by combining three simple building blocks you already recognize from Maven (`Module 01`) and Spring Core (`Modules 3–7`):

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Spring Framework vs. Spring Boot (What Boot Adds)           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. STARTERS & BOM   ──▶ Curated dependency bundles + tested versions  │
│                           (One line: spring-boot-starter-web)           │
│                                                                         │
│   2. AUTO-CONFIG      ──▶ Automatically wires Tomcat, Jackson, Hikari   │
│                           based on what sits on your classpath          │
│                                                                         │
│   3. EMBEDDED SERVER  ──▶ Bundles Tomcat inside your JAR so plain       │
│                           "java -jar app.jar" runs standalone           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

In short, the diagram above shows the three layers Spring Boot places on top of Spring Framework: curated **Starters & BOMs** manage library compatibility, **Auto-Config** wires defaults from your classpath, and the **Embedded Server** turns your app into a self-contained runnable JAR.

### "Opinionated, Yet Overridable"

Notice what **opinionated** means: Spring Boot picks clean defaults **for 90% of apps** right out of the box (Tomcat on port `8080`, HikariCP for DB connection pooling, Jackson for JSON, Logback for logging)—**yet never locks you in!** Want Undertow instead of Tomcat, or port `9090` instead of `8080`, or a custom `ObjectMapper`? Override one line and Spring Boot steps aside immediately.

![Spring Boot Runtime Execution Architecture](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_mod-08_lesson-8.1_runtime-execution-architecture.svg "Spring Boot Runtime Execution Architecture")

**What this runtime diagram shows:** When an HTTP request arrives on port `:8080`, **01. Embedded Tomcat** hands it through `FilterChainProxy` to **02. `DispatcherServlet`**, which uses `HandlerMapping` and `HandlerAdapter` to invoke **03. Application Beans** (`@RestController` → `@Service` → `@Repository`). Supporting the entire pipeline underneath is the **`Spring ApplicationContext`**, where `AutoConfiguration.imports` wires defaults conditionally, `BeanFactory` manages the singleton lifecycle, and Actuator + Micrometer expose live `/actuator/health` and metrics telemetry.

---

## 02. Starters & The Parent BOM (`pom.xml` Without Version Hell)

Look at what `start.spring.io` puts inside your `pom.xml` when you pick Spring Web:

```xml title="pom.xml"
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.0</version>
</parent>

<dependencies>
    <!-- ONE starter brings WebMVC + Embedded Tomcat + Jackson JSON + Validation! -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
        <!-- Notice: NO <version> tag needed! -->
    </dependency>
</dependencies>
```

Look closely at two things happening right there:
1. **Starters (`spring-boot-starter-*`):** Think of a starter like ordering a combo meal instead of buying fries, burger, and drink individually. `spring-boot-starter-web` pulls in Spring MVC, Jackson JSON, Jakarta Validation, and embedded Tomcat together; `spring-boot-starter-data-jpa` pulls in Hibernate + Spring Data + HikariCP; `spring-boot-starter-test` pulls in JUnit 5 + Mockito + AssertJ!
2. **The Parent BOM (`spring-boot-starter-parent`):** Why didn't we write `<version>` on `spring-boot-starter-web`? Because `spring-boot-starter-parent` inherits a **Bill of Materials (BOM)** (`spring-boot-dependencies`) listing hundreds of libraries already tested together by the Spring team! Remember Maven's `<dependencyManagement>` from Lesson 1.1? The BOM acts like that giant central price list so versions never clash.

:::callout{type="tip" title="Already Using a Corporate Company Parent POM?"}
If your company's repo forces `<parent>` to point to an internal corporate POM, you don't lose the Spring Boot BOM! Remember `<scope>import</scope>` from Lesson 1.1? Import `spring-boot-dependencies` directly inside `<dependencyManagement>` with `<type>pom</type>` and `<scope>import</scope>`.
:::

---

## 03. Anatomy of a Generated Initializr Project (`start.spring.io`)

Whether you generate a project on [start.spring.io](https://start.spring.io) or with `curl` (Lesson 1.3), Spring gives you the exact same clean layout:

```text
order-service/
├── pom.xml                                  <-- Parent BOM + starters + spring-boot-maven-plugin
├── mvnw / mvnw.cmd                          <-- Maven Wrapper (pinned Maven version)
├── .mvn/wrapper/maven-wrapper.properties
└── src/
    ├── main/
    │   ├── java/com/store/orders/
    │   │   └── OrderApplication.java        <-- Entry point (@SpringBootApplication + main)
    │   └── resources/
    │       ├── application.properties       <-- External configs (ports, DB URLs, profiles)
    │       ├── static/                      <-- Static HTML/CSS/JS assets
    │       └── templates/                   <-- Server templates (Thymeleaf, etc.)
    └── test/
        └── java/com/store/orders/
            └── OrderApplicationTests.java   <-- Default @SpringBootTest smoke test
```

Notice how that Initializr layout follows Maven's exact convention: `OrderApplication.java` sits at the root package above subpackages so component scanning discovers everything underneath, `src/main/resources/` holds `application.properties`, and `./mvnw` locks your team's Maven version.

And look at `OrderApplication.java`—just 10 lines long:

```java
package com.store.orders;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OrderApplication {

    public static void main(String[] args) {
        SpringApplication.run(OrderApplication.class, args);
    }
}
```

When `SpringApplication.run(...)` executes, Spring Boot creates the `ApplicationContext`, runs auto-configuration, wires all your `@Service`/`@Repository` beans, boots embedded Tomcat on port `8080`, and starts accepting HTTP requests!

:::solution{title="Checkpoint: If you replace Tomcat with Undertow in spring-boot-starter-web, do you need to rewrite your Java code?"}
**No!** In `pom.xml`, you simply `<exclude>` `spring-boot-starter-tomcat` inside `spring-boot-starter-web` and add `spring-boot-starter-undertow`. Your controllers, services, and `main()` stay 100% untouched—Spring Boot automatically switches the embedded server based on what sits on your classpath!
:::

---

## 04. Quick Check

1. What is the difference between **Spring Framework** and **Spring Boot**?
2. Why don't you type `<version>` tags on `spring-boot-starter-web` or `jackson-databind` inside a Spring Boot `pom.xml`?

:::solution{title="Check Your Answers"}
1. **Spring Framework** provides core DI, IoC, AOP, MVC, and transaction primitives. **Spring Boot** layers on top of it to automate setup via starters, BOM version alignment, auto-configuration, and embedded servers.
2. **`spring-boot-starter-parent`** imports Spring Boot's curated **BOM (`spring-boot-dependencies`)**, which pins mutually compatible versions for hundreds of ecosystem libraries automatically.
:::

---

## 05. What Comes Next?

Look back at those 10 lines in `OrderApplication.java`: we wrote literally **one** annotation (`@SpringBootApplication`), yet somehow Spring scanned our beans, wired Jackson, and started Tomcat without a single `@Bean` method from us!

What actually sits inside **`@SpringBootApplication`**, how does Spring Boot decide *which* of its 140+ auto-configurations to turn on, and how do you tell it to back off cleanly? We pop the hood on **`@SpringBootApplication`** next in **Lesson 8.2**.

---

## 06. References & Official Docs

- [Spring Boot Reference — Getting Started & Core Features](https://docs.spring.io/spring-boot/reference/using/index.html)
- [Spring Boot Reference — Dependency Management & Starters](https://docs.spring.io/spring-boot/reference/using/build-systems.html#using.build-systems.starters)
- [Spring Initializr (`start.spring.io`)](https://start.spring.io/)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Spring Boot Starter** | A single curated Maven dependency (`spring-boot-starter-web`) bundling everything needed for a capability. |
| **BOM (Bill of Materials)** | A central version lookup table (`spring-boot-dependencies`) keeping all Spring and third-party JAR versions compatible. |
| **Opinionated defaults** | Pre-chosen sensible defaults (Tomcat, HikariCP, Jackson, Logback) that work immediately yet can be swapped anytime. |
| **Spring Initializr** | Web/API scaffolding generator (`start.spring.io`) creating ready-to-run Spring Boot project skeletons. |
