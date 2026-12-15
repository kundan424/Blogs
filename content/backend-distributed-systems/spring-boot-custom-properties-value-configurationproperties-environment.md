---
title: "Custom Environment Properties in Spring Boot (@Value, @ConfigurationProperties & Environment)"
slug: spring-boot-custom-properties-value-configurationproperties-environment
subject: backend-distributed-systems
abstract: "Configure your own environment-specific custom keys (feature.2fa.enabled and feature.2fa.provider) across dev, test, and prod—and compare all three ways to read them in Spring Boot: @Value, @ConfigurationProperties (recommended), and Environment."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - configuration
  - annotations
  - profiles
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
readTime: 05m read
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
  lesson: "2.21"
---

> [!NOTE]
> This is **Part 3** of the Environment Properties series. In Parts 1 and 2, we worked with Spring Boot's **built-in** keys (`server.port`, `spring.datasource.url`). Here we define **custom environment properties** of our own and compare all **three ways** to access them in Java code.

## Defining Custom Properties Across Environments

Suppose your application includes a hypothetical **two-factor authentication (2FA)** feature flag and delivery provider that must vary by environment *(without building full cryptographic 2FA logic—the focus here is toggling behavior cleanly across profiles)*:

- **`dev` & `test`:** 2FA disabled (`false`), provider set to **`SMS`**.
- **`prod`:** 2FA enabled (`true`), provider set to **`Email`**.

Define two custom keys (`feature.2fa.enabled` and `feature.2fa.provider`) inside `application.yml`:

```yaml
# dev profile (:8081)
feature:
  2fa:
    enabled: false
    provider: SMS

---
# test profile (:8082)
feature:
  2fa:
    enabled: false
    provider: SMS

---
# prod profile (:8083)
feature:
  2fa:
    enabled: true
    provider: Email
```

Now let's examine the **three ways** Spring Boot lets you read these custom properties inside your application:
1. **`@Value`** annotation
2. **`@ConfigurationProperties`** annotation *(recommended)*
3. **`Environment`** interface reference

![3 Ways to Access Custom Environment Properties in Spring Boot](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_custom-properties-three-ways.svg)

---

## Way 1: Using the `@Value` Annotation

Consider an endpoint `GET /2fa` returning `boolean is2faEnabled()`. You cannot hardcode `true` or `false`, because `dev` must return `false` while `prod` must return `true`. Declare a field and inject the key using **`@Value("${...}")`**:

```java
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FirstController {

    @Value("${feature.2fa.enabled}")
    private boolean is2FA;

    @GetMapping("/2fa")
    public boolean is2faEnabled() {
        return is2FA;
    }
}
```

### Testing Across Profiles
- With **`dev`** active (`:8081`) → `GET localhost:8081/2fa` returns **`false`**.
- With **`prod`** active (`:8083`) → `GET localhost:8083/2fa` returns **`true`**.

### Where `@Value` Starts Hurting

Suppose you create a second controller (`Controller2`) with `GET /send2FA` that first checks whether 2FA is enabled (throwing an error if not) and then branches on `feature.2fa.provider` (`"SMS"` vs `"Email"`):

```java
@RestController
public class Controller2 {

    @Value("${feature.2fa.enabled}")
    private boolean is2FAEnabled;

    @Value("${feature.2fa.provider}")
    private String provider;

    @GetMapping("/send2FA")
    public void send2FACode() {
        if (is2FAEnabled) {
            if (provider.equals("SMS")) {
                // send via SMS
            } else if (provider.equals("Email")) {
                // send via Email
            }
        } else {
            // throw error
        }
    }
}
```

Notice the duplication: `@Value("${feature.2fa.enabled}")` is now injected in **two separate controllers**. In large projects with dozens of properties reused across multiple classes, scattering `@Value` placeholders everywhere creates boilerplate—and renaming any key forces you to hunt down and edit every annotation site.

---

## Way 2: Using `@ConfigurationProperties` (Best Approach)

Instead of injecting raw property strings across controllers, consolidate every key under one prefix (`feature.2fa`) inside a dedicated POJO bean:

```java
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "feature.2fa")
public class TwoFactorAuthenticationProperties {

    private boolean enabled;
    private String provider;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
```

*(Spring Boot matches `feature.2fa.enabled` → `setEnabled(...)` and `feature.2fa.provider` → `setProvider(...)`; generate getters/setters in IntelliJ if Lombok isn't configured.)*

Now autowire **`TwoFactorAuthenticationProperties`** wherever needed:

```java
@RestController
public class FirstController {

    @Autowired
    private TwoFactorAuthenticationProperties twoFAProperties;

    @GetMapping("/2fa")
    public boolean is2faEnabled() {
        return twoFAProperties.isEnabled();
    }
}
```

```java
@RestController
public class Controller2 {

    @Autowired
    private TwoFactorAuthenticationProperties twoFAProperties;

    @GetMapping("/send2FA")
    public void send2FACode() {
        if (twoFAProperties.isEnabled()) {
            if (twoFAProperties.getProvider().equals("SMS")) {
                // send via SMS
            } else if (twoFAProperties.getProvider().equals("Email")) {
                // send via Email
            }
        }
    }
}
```

With **`prod`** active (`:8083`), hitting `GET localhost:8083/2fa` cleanly returns **`true`**. Property binding happens **once**, all 2FA settings stay organized in one class, and changing a key or prefix only touches a single file.

---

## Way 3: Using Spring's `Environment` Interface Reference

Spring Boot also provides a built-in **`Environment`** bean (an interface extending `PropertyResolver`), which exposes `getProperty(...)` for programmatic lookups:

```java
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Controller2 {

    @Autowired
    private Environment environment;

    @GetMapping("/send2FA")
    public void send2FACode() {
        Boolean is2FA = environment.getProperty("feature.2fa.enabled", Boolean.class);
        String provider = environment.getProperty("feature.2fa.provider");

        if (Boolean.TRUE.equals(is2FA)) {
            if ("SMS".equals(provider)) {
                System.out.println("SMS flow triggered");
            } else if ("Email".equals(provider)) {
                System.out.println("Email flow triggered");
            }
        }
    }
}
```

Notice the two `getProperty` overloads:
- **`environment.getProperty("feature.2fa.provider")`**: Returns a `String` by default.
- **`environment.getProperty("feature.2fa.enabled", Boolean.class)`**: Uses the 2-argument overloaded method to convert the property directly into `Boolean`.

### Testing `/send2FA` Across Profiles
- **`prod` active (`:8083`, `enabled=true`, `provider=Email`):** `GET localhost:8083/send2FA` prints **`Email flow triggered`**.
- **Flip `dev` `feature.2fa.enabled` to `true`** (`:8081`, `provider=SMS`): `GET localhost:8081/send2FA` prints **`SMS flow triggered`**.

![Runtime Behavior of /2fa and /send2FA Across Dev vs. Prod Profiles](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_2fa-feature-flag-profile-flow.svg)

---

## Which Approach Should You Recommend in Interviews?

| Approach | Binding Style | Key Rename / Refactor Cost | Verdict |
| :--- | :--- | :--- | :--- |
| **`@Value("${...}")`** | Per-field inline injection | High—must update every `@Value` site | Fine for 1–2 isolated keys; noisy at scale |
| **`@ConfigurationProperties`** | Prefix-bound single `@Component` class | Low—change in **one** properties class only | **Best choice:** clean, centralized, easy to debug |
| **`Environment.getProperty()`** | Imperative lookup via `PropertyResolver` | High—raw key strings scatter across callers | Useful only for dynamic/conditional lookups |
