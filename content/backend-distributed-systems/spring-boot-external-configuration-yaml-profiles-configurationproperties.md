---
title: "External Configuration: YAML Hierarchy, Profiles & @ConfigurationProperties"
slug: spring-boot-external-configuration-yaml-profiles-configurationproperties
subject: backend-distributed-systems
abstract: Keep secrets and environment settings out of Java code. Master Spring Boot's property precedence stack, YAML vs. .properties formatting, @Profile environment isolation, and fail-fast Java 21 @ConfigurationProperties records with Bean Validation.
tags:
  - spring-boot
  - spring-boot-3
  - configuration
  - yaml
  - profiles
  - configuration-properties
  - architecture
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

Never hardcode a production database URL, password, or Stripe live API key inside Java code! Your **exact same `order-service.jar`** built once in CI needs to connect to Postgres on `localhost:5432` when running on your laptop, `staging-db` in QA, and `prod-db` inside Kubernetes—without recompiling a single line!

That is why Spring Boot externalizes configuration. Let's inspect **`.properties` vs. `.yml`**, trace **which config wins** when two sources disagree, isolate environments cleanly with **Profiles (`dev` / `prod`)**, and bind settings safely onto **validated Java 21 `record`s** using `@ConfigurationProperties`.

---

## 01. `application.properties` vs. `application.yml`

Spring Boot reads `src/main/resources/application.properties` or `application.yml` out of the box. Notice why most microservice teams prefer YAML's tree structure over repeating long key prefixes:

```properties title="application.properties"
spring.datasource.url=jdbc:postgresql://localhost:5432/orders
spring.datasource.username=postgres
spring.datasource.hikari.maximum-pool-size=20
```

```yaml title="application.yml"
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/orders
    username: postgres
    hikari:
      maximum-pool-size: 20
```

:::callout{type="warning" title="Don't Keep Both Files in the Same Folder!"}
If a project has **both** `application.properties` and `application.yml` inside `src/main/resources/`, **`application.properties` silently overrides `application.yml`**—confusing teammates who keep editing YAML and wonder why nothing changes! Pick one format per project (usually `application.yml`).
:::

---

## 02. Which Value Wins? (Property Precedence Order)

Suppose `application.yml` sets `server.port: 8080`, an environment variable sets `SERVER_PORT=9000`, and Kubernetes launches your JAR with `--server.port=9090`. Which port does Tomcat open?

Spring Boot merges sources in a strict hierarchy where **more specific runtime overrides always beat packaged JAR defaults**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│            Spring Boot Property Precedence (Highest Wins!)              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. Command-line arguments (--server.port=9090)          ◀── HIGHEST   │
│   2. OS Environment Variables (SERVER_PORT=9000)                        │
│   3. External profile file (./config/application-prod.yml)              │
│   4. Packaged profile file (classpath:application-prod.yml)             │
│   5. Packaged base file (classpath:application.yml)                     │
│   6. Default values in code (@Value("${port:8080}"))      ◀── LOWEST    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

So in our example, **`9090` wins**! Notice also **Relaxed Binding**: OS environment variables cannot contain dots, so Spring automatically matches uppercase `SERVER_PORT` or `SPRING_DATASOURCE_URL` to `server.port` and `spring.datasource.url`!

---

## 03. Environment Profiles (`dev`, `prod`, `@Profile`)

How do you keep local laptop settings completely separate from production Kubernetes settings? With **Spring Profiles**:

- **`application.yml`**: Shared defaults common to *all* environments (`spring.application.name: order-service`).
- **`application-dev.yml`**: Loaded **only** when `dev` profile is active (`show-sql: true`, local DB).
- **`application-prod.yml`**: Loaded **only** when `prod` profile is active (`server.shutdown: graceful`, pooled DB via `${DB_PASSWORD}`).

Activate a profile via CLI (`--spring.profiles.active=prod`), env var (`SPRING_PROFILES_ACTIVE=prod`), or `application.yml` locally!

You can also toggle entire `@Bean`s or services by profile using **`@Profile`**:

```java
@Component
@Profile("!prod") // Active in dev/staging — NEVER loaded in production!
public class FakePaymentGateway implements PaymentGateway { ... }

@Component
@Profile("prod")
public class StripePaymentGateway implements PaymentGateway { ... }
```

*(Bonus Spring Boot 3 tip: **Profile Groups** like `spring.profiles.group.production: prod,metrics,postgres-tls` let you switch on multiple config slices using one `--spring.profiles.active=production` flag!)*

:::solution{title="Checkpoint: If application.yml sets pool-size: 10 and application-prod.yml sets pool-size: 50, what is the pool size when dev is active vs. prod?"}
- When **`dev`** is active: `application-prod.yml` is ignored completely, so **`10`** from `application.yml` applies.
- When **`prod`** is active: `application.yml` loads first, and **`application-prod.yml` overrides** matching keys—setting pool size to **`50`**!
:::

---

## 04. Type-Safe Config: `@ConfigurationProperties` (Java 21 `record`) vs. `@Value`

Earlier we saw `@Value("${stripe.api-key}")`. Wait—what goes wrong when a service grows and needs *five* Stripe settings (`apiKey`, `timeoutMs`, `maxRetries`, `webhookSecret`, `baseUrl`)?

Writing five `@Value` annotations across your class is noisy, untyped, and fails only when that line runs if a key is missing.

**The clean Spring Boot 3 solution:** Group related keys into an immutable **Java 21 `record`** annotated with `@ConfigurationProperties` + Jakarta **`@Validated`**:

```yaml title="application.yml"
stripe:
  base-url: https://api.stripe.com
  api-key: ${STRIPE_API_KEY}
  timeout-ms: 3000
  max-retries: 3
```

```java
package com.store.payment.config;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "stripe")
public record StripeProperties(
    @NotBlank String baseUrl,
    @NotBlank String apiKey,
    @Min(100) int timeoutMs,
    @Min(0) int maxRetries
) {}
```

Enable scanning for records on your main class with `@ConfigurationPropertiesScan`, then inject `StripeProperties` via normal constructor injection (`Lesson 3.2`):

```java
@Component
public class StripePaymentGateway implements PaymentGateway {
    private final StripeProperties props;

    public StripePaymentGateway(StripeProperties props) {
        this.props = props; // Type-safe: props.timeoutMs(), props.apiKey()
    }
}
```

Look at the two huge wins here:
1. **Immutability & Cleanliness:** `StripeProperties` is an immutable `record` with exact `int`/`String` types—zero scattered `${...}` magic strings in your business service!
2. **Fail-Fast Startup Validation:** Forget to set `STRIPE_API_KEY` or set `timeout-ms: 10` (below `@Min(100)`)? Spring Boot aborts startup *immediately* with a crystal-clear `BindValidationException` before your pod ever accepts live customer traffic!

---

## 05. Quick Check

1. If `application.yml` sets `server.port: 8080`, `SERVER_PORT=9000` is exported in Docker, and `--server.port=7070` is passed on `java -jar`, which port binds?
2. Why is `@ConfigurationProperties` + `@Validated` safer than sprinkling `@Value` fields across multiple services?

:::solution{title="Check Your Answers"}
1. **`7070`**, because command-line arguments sit at the very top of Spring Boot's property precedence order, beating both environment variables and YAML files.
2. It groups related settings into one strongly-typed, immutable record/class and enforces Bean Validation constraints (`@NotBlank`, `@Min`) at **startup time**, failing fast before broken config reaches production traffic.
:::

---

## 06. What Comes Next?

We now have starters (`8.1`), auto-configuration (`8.2`), Tomcat with Virtual Threads (`8.3`), and type-safe external config (`8.4`). Now how does Spring Boot turn your whole project into one self-contained **Executable Fat JAR**—how can `java -jar` read JARs nested inside `BOOT-INF/lib/`, and how does **CDS (Class Data Sharing)** slash pod startup time in Spring Boot 3.3+?

We wrap up Module 08 with **Executable Packaging & CDS Optimization** in **Lesson 8.5**.

---

## 07. References & Official Docs

- [Spring Boot Reference — Externalized Configuration & Precedence Order](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- [Spring Boot Reference — Profiles](https://docs.spring.io/spring-boot/reference/features/profiles.html)
- [Spring Boot Reference — Type-Safe Configuration Properties & Validation](https://docs.spring.io/spring-boot/reference/features/external-config.html#features.external-config.typesafe-configuration-properties)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Relaxed binding** | Automatic mapping across naming styles (`SERVER_PORT` env var → `server.port`, `base-url` YAML → `baseUrl` Java field). |
| **Spring Profile** | Named environment slice (`dev`, `prod`) activating profile-specific YAML files (`application-prod.yml`) and `@Profile` beans. |
| **`@ConfigurationProperties`** | Type-safe binding of a config prefix (`stripe.*`) directly onto an immutable Java class or `record`. |
| **Fail-fast validation** | Combining `@Validated` + Jakarta constraints (`@NotBlank`, `@Min`) so missing/invalid config stops startup cleanly. |
