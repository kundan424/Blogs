---
title: "Environment Properties & Spring Profiles (@Profile, Fallback & Priority)"
slug: spring-boot-environment-properties-and-profiles
subject: backend-distributed-systems
abstract: "Master Spring Boot environment properties and profiles—configuring application.properties, external file overrides with internal JAR fallback, Spring Profiles (dev/test/prod), left-to-right multi-profile priority order, dynamic -Dspring.profiles.active VM arguments, and environment-conditional beans using @Profile."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - profiles
  - configuration
  - annotations
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
readTime: 06m read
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
  lesson: "2.19"
---

> [!NOTE]
> This lesson covers another essential Spring Boot interview topic: **What are environment properties, why do we need them, and how do Spring Profiles and `@Profile` work across dev, test, and production?**

## Why Do We Need Environment Properties?

Imagine your Spring Boot application runs smoothly on your local machine connected to a local database. The moment you deploy that exact application to **production**, if it tries connecting to that same local database URL, everything collapses.

Real-world teams run the same codebase across multiple environments:
- **Dev:** Where developers build and test changes locally.
- **Testing:** Where QA verifies the build.
- **Production:** Where the live application runs for end users.

Each environment uses a separate database with a different URL (`spring.datasource.url`). You cannot hardcode one value and expect it to work everywhere. **Environment properties** store configuration as **key-value pairs** where the **key** stays fixed (`spring.datasource.url`, `server.port`, `spring.application.name`) while its **value** changes cleanly per environment.

---

## Configuring Properties in `application.properties`

Spring Boot supports two main configuration file formats inside `src/main/resources/`:
1. **`application.properties`** (key=value format, used throughout this walkthrough)
2. **`application.yml`** (YAML format)

Without any `server.port` entry in `application.properties`, Spring Boot starts Tomcat on its default port **`8080`**. Setting `server.port=8070`:

```properties
server.port=8070
```

When you rerun the project, the server boots on **`8070`**. Hitting a controller endpoint like `/message` on port `8080` now fails to connect, whereas calling `localhost:8070/message` succeeds.

Now suppose we want **different values for the same key (`server.port`)** in dev (`8081`), test (`8082`), and prod (`8083`). There are **two ways** to do this.

---

## Approach 1: External Property Files (Outside the JAR)

In this approach, you create three separate property files placed **outside** the compiled application JAR:
- Dev external file: `server.port=8081`
- Test external file: `server.port=8082`
- Prod external file: `server.port=8083`

When launching the application on a server, you pass the path to that host's external file as a command-line argument (changing environment behavior without touching application code).

### Override and Fallback Mechanism (`spring.application.name`)

Your internal `application.properties` does **not** disappear—it remains packaged inside the JAR and acts as a **default fallback**:
- If a key exists in **both** the external file and internal `application.properties`, the **external file wins** (priority override).
- If a key is **missing** from the external file, Spring Boot **falls back** to the value inside the JAR's `application.properties`.

Trace this with `spring.application.name`:
- **Internal JAR (`application.properties`):** `spring.application.name=interview practice app`
- **Dev external file:** `spring.application.name=dev app` → resolves to **`dev app`**
- **Test external file:** `spring.application.name=test app` → resolves to **`test app`**
- **Prod external file:** property omitted → falls back to **`interview practice app`**

![External Config Override and Internal JAR Fallback](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_external-vs-internal-properties-fallback.svg)

### Drawback of External Files

Because an external file lives outside the codebase, manual human edits or accidental replacement at that file path can silently corrupt production configuration. Keeping environment files **inside** the application ensures every configuration change travels through dev testing, QA testing, and demos before reaching production.

---

## Approach 2: Spring Profiles (`application-{profile}.properties`)

Inside `src/main/resources/`, keep the default `application.properties` alongside one file per environment:

```text
src/main/resources/
├── application.properties        (server.port=8070)
├── application-dev.properties    (server.port=8081)
├── application-test.properties   (server.port=8082)
└── application-prod.properties   (server.port=8083)
```

If you simply create these files and rerun the app, Spring Boot **still starts on `8070`**, because it only reads `application.properties` by default until you explicitly **activate** a profile.

### Activating a Single Profile

The profile name must match whatever follows the hyphen (`application-<profile>.properties`). Activate one inside `application.properties`:

```properties
server.port=8070
spring.profiles.active=dev
```

On startup:
1. Console logs: `The following 1 profile is active: "dev"`.
2. Spring reads `application-dev.properties` and overrides `server.port=8070` with **`8081`**.
3. Switching to `test` runs on **`8082`**; switching to `prod` runs on **`8083`**.
4. If you delete `server.port` from `application-prod.properties` while `prod` is active, Spring Boot falls back to the default `application.properties` and runs on **`8070`**.

---

## Multiple Active Profiles & Priority Order

You can activate multiple profiles together as a comma-separated list:

```properties
spring.profiles.active=prod,test,dev
```

When multiple profiles are active at once, **priority runs from left to right**:
- **`prod`** (leftmost) has the **lowest** priority.
- **`dev`** (rightmost) has the **highest** priority and wins on conflicts.

Trace what happens step by step when `prod,test,dev` are all active:
1. With `dev` = `8081`, `test` = `8082`, `prod` = `8083`, `default` = `8070` → starts on **`8081`** (`dev` wins).
2. Remove `server.port` from `dev` → falls to next-highest active profile `test` → starts on **`8082`**.
3. Remove `server.port` from both `dev` and `test` → falls to `prod` → starts on **`8083`**.
4. Remove `server.port` from `dev`, `test`, and `prod` → falls back to `application.properties` → starts on **`8070`**.

> [!IMPORTANT]
> **Inactive profiles are completely ignored.** If you set `spring.profiles.active=dev` (without `test` and `prod`) and remove `server.port` from `application-dev.properties`, Spring Boot skips `test` and `prod` entirely and jumps straight back to default `application.properties` (`8070`).

![Multiple Spring Profiles: Priority Order and Fallback Chain](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_spring-profiles-priority-chain.svg)

---

## Why We Set Active Profiles Dynamically via CLI / VM Options

Hardcoding `spring.profiles.active` inside `application.properties` creates a deployment problem: **we deploy the same compiled JAR to dev, test, and production**. If `dev` has highest priority inside the JAR, then deploying that JAR to test or production would wrongly run with `dev` settings!

Instead, leave `spring.profiles.active` dynamic and pass it as a **command-line / VM argument** when launching the app. In IntelliJ: **Run Configuration → Modify Options → Add VM options**:

```text
-Dspring.profiles.active=dev
```

Changing `-Dspring.profiles.active=dev` (`8081`) to `-Dspring.profiles.active=test` (`8082`—or `8070` if `test` omits `server.port`) switches the active environment cleanly with zero code changes or rebuilds.

---

## Conditional Beans with `@Profile`

Sometimes you want an entire Spring bean created **only in specific environments** (for example, creating `Employee` in `dev`, not in `prod` or `test`). Annotate the component with **`@Profile`**:

```java
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("dev")
public class Employee {

    public Employee() {
        System.out.println("This is Employee bean");
    }
}
```

- When active profile is **`dev`**: `"This is Employee bean"` prints on startup (bean is initialized).
- When active profile is **`test`**: the `Employee` bean is **not created**.

You can also target **multiple environments** with an array:

```java
@Component
@Profile({"dev", "test"})
public class Employee {

    public Employee() {
        System.out.println("This is Employee bean");
    }
}
```

Now `Employee` is initialized when running with `dev` **or** `test`, and skipped when running with `prod`.

![Single Application JAR with Dynamic VM Options and @Profile Beans](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_dynamic-vm-option-and-at-profile.svg)
