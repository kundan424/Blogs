---
title: "application.properties vs. application.yml in Spring Boot"
slug: spring-boot-application-properties-vs-application-yml
subject: backend-distributed-systems
abstract: "Why developers prefer application.yml over application.properties in Spring Boot—exploring hierarchical indentation for spring.datasource and spring.jpa blocks, YAML's built-in duplicate-key guard, multi-document Spring Profiles with --- dividers, and default document fallback."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - yaml
  - profiles
  - configuration
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
readTime: 04m read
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
  lesson: "2.20"
---

> [!NOTE]
> This is **Part 2** of the Environment Properties series. In **Part 1** ([Environment Properties & Spring Profiles](/note/spring-boot-environment-properties-and-profiles)), we configured `dev`, `test`, and `prod` environments using four `.properties` files and `@Profile`. Here we answer a classic Spring Boot interview question: **why do we even need `application.yml` when `.properties` already works?**

There are **two key reasons** teams prefer `application.yml` over `application.properties`:
1. **Hierarchical structure** (cleaner visual grouping + duplicate-key safety)
2. **Multi-document support** (managing all Spring Profiles inside a single file)

---

## Reason 1: Hierarchical Structure Instead of Flat Keys

Compare how a simple `server.port` entry looks in both formats:

```properties
# application.properties (flat)
server.port=8070
```

```yaml
# application.yml (indentation-based hierarchy)
server:
  port: 8070
```

With a single key, both feel similar. Once configuration grows—such as adding **datasource** and **JPA** properties together—the difference becomes obvious.

### Flat `spring.datasource` & `spring.jpa` in `.properties`

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/app_db
spring.datasource.username=root
spring.datasource.password=secret

# ...other unrelated properties in a large file...

spring.jpa.show-sql=true
spring.jpa.hibernate.ddl-auto=update
```

In a `.properties` file:
- Every key is completely flat with repeated `spring.datasource...` / `spring.jpa...` prefixes.
- In real projects, `spring.datasource` might live near the top of the file while `spring.jpa` is written hundreds of lines below—making it hard to tell at a glance that both belong to the same database configuration block.

### Grouped Hierarchy in `application.yml`

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/app_db
    username: root
    password: secret
  jpa:
    show-sql: true
    hibernate:
      ddl-auto: update
```

In YAML, `datasource` and `jpa` sit visually nested as clean sub-blocks inside one `spring:` root—making large configurations far easier to read, scan, and maintain.

![Flat .properties Keys vs. Hierarchical .yml Nesting](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_properties-vs-yml-hierarchy.svg)

### YAML's Built-In Duplicate-Key Guard

Suppose a YAML document already starts with a `spring:` key (for example, `spring.config.activate.on-profile: dev`), and later in the same document you try writing another `spring:` block for `datasource`:

```yaml
spring:
  config:
    activate:
      on-profile: dev

# Later in the SAME document:
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/dev_db
```

Your IDE immediately flags an error: **`key spring is duplicated`**. Because YAML forbids repeating top-level keys inside the same document, you **must** place `datasource` directly under the existing `spring:` block:

```yaml
spring:
  config:
    activate:
      on-profile: dev
  datasource:
    url: jdbc:mysql://localhost:3306/dev_db
```

That structural constraint makes it impossible to scatter `spring.*` settings across unrelated parts of a file.

---

## Reason 2: All Spring Profiles in One Multi-Document File (`---`)

In Part 1, supporting a default config plus three environments required **four separate `.properties` files**:
- `application.properties` (`server.port=8070`)
- `application-dev.properties` (`server.port=8081`)
- `application-test.properties` (`server.port=8082`)
- `application-prod.properties` (`server.port=8083`)

By design, **`application.yml` supports multi-document YAML**. Writing three dashes (**`---`**) splits the file into independent logical documents, so you can delete all four `.properties` files and manage every profile inside **one `application.yml`**:

```yaml
# Document 1: Default / Fallback configuration
server:
  port: 8070

---
# Document 2: dev profile
spring:
  config:
    activate:
      on-profile: dev
server:
  port: 8081

---
# Document 3: test profile
spring:
  config:
    activate:
      on-profile: test
server:
  port: 8082

---
# Document 4: prod profile
spring:
  config:
    activate:
      on-profile: prod
server:
  port: 8083
```

Notice the profile activation key inside each profile document: **`spring.config.activate.on-profile`** designates which Spring profile (`dev`, `test`, or `prod`) activates that section.

![Multi-Document application.yml Replacing Four Separate .properties Files](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_yml-multi-document-profiles.svg)

### Verifying with `-Dspring.profiles.active` and `@Profile`

Keeping the same `Employee` bean (`@Profile({"dev", "test"})`) and passing the active profile via command-line / VM option (`-Dspring.profiles.active=...`):

- **`-Dspring.profiles.active=prod`** → Tomcat starts on port **`8083`**, and the `Employee` bean constructor is **not** called.
- **`-Dspring.profiles.active=test`** → Tomcat starts on port **`8082`**, and the `Employee` bean **is** created.
- **`-Dspring.profiles.active=dev`** → Tomcat starts on port **`8081`**, and the `Employee` bean **is** created.

### Default Document Fallback Still Works

If you comment out `server.port: 8081` inside the **`dev`** document while `-Dspring.profiles.active=dev` is active, Spring Boot automatically falls back to **Document 1** (the default document) and starts Tomcat on port **`8070`**.

---

## Summary Comparison

| Feature | `application.properties` | `application.yml` |
| :--- | :--- | :--- |
| **Syntax Style** | Flat `key=value` lines | Indentation-based hierarchy (`key: value`) |
| **Grouping & Organization** | Prefixes repeat; related keys can scatter anywhere | Related settings nest cleanly; duplicate top-level keys are disallowed |
| **Multi-Environment Setup** | Separate files (`application-dev.properties`, etc.) | **Multi-document (`---`)** in a single `application.yml` via `spring.config.activate.on-profile` |
| **Fallback Behavior** | Falls back to default `application.properties` | Falls back to Document 1 (default profile-less section) |
