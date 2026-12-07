---
title: "Differences Between Spring and Spring Boot"
slug: spring-boot-differences-between-spring-and-spring-boot
subject: backend-distributed-systems
abstract: "A complete interview-ready breakdown of Spring vs. Spring Boot (asked 8 out of 10 times): why Auto-Configuration is the #1 differentiator (dissecting JpaRepositoriesAutoConfiguration, DataSourceAutoConfiguration with @EnableConfigurationProperties, DispatcherServletAutoConfiguration, and Tomcat auto-configuration inside spring-boot-autoconfigure.jar), why embedded Tomcat makes Spring Boot standalone, out-of-the-box H2 in-memory database + /h2-console setup, automatic dependency version management, and how to structure your answer when interviewers probe deeper."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - auto-configuration
  - tomcat
  - interview-guide
  - architecture
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 08m read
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
  lesson: "2.13"
---

# Differences Between Spring and Spring Boot

If you are preparing for a Java / Spring Boot interview, **"What is the difference between Spring and Spring Boot?"** is asked roughly **8 out of 10 times**.

You do not need to memorize hundreds of lines of internal framework source code. Instead, focus on understanding the **4 concrete mechanisms** that separate Spring Boot from traditional Spring—plus the **3 real auto-configuration classes** and exact interview follow-up points below.

![Why Spring Boot over Spring? Four Core Advantages](/images/content/backend-distributed-systems/spring-boot/why-spring-boot-over-spring.jpg)

---

## 1. The #1 Difference: Auto-Configuration (`spring-boot-autoconfigure`)

The single most important difference between Spring and Spring Boot is **Auto-Configuration**:

- **Traditional Spring:** You must manually write XML or Java `@Configuration` classes and define every infrastructure bean yourself (your `DataSource`, JPA `EntityManagerFactory`, `DispatcherServlet`, server setup, etc.).
- **Spring Boot:** Automatically creates and wires those configuration classes and internal beans for you based on what libraries are in `pom.xml` and what properties you set in `application.properties`.

### Where Does Auto-Configuration Live?

Create a basic Spring Boot web app with **`spring-boot-starter-web`** in `pom.xml` and open **External Libraries** in IntelliJ IDEA:
- If you temporarily comment out `spring-boot-starter-web` and reload Maven, almost every Spring JAR vanishes (leaving only the JDK).
- Restore `spring-boot-starter-web` and reload Maven: alongside Spring Core, MVC, Jackson, and Tomcat, you get a crucial JAR: **`spring-boot-autoconfigure`**.

Inside `spring-boot-autoconfigure.jar` live all of Spring Boot's pre-written auto-configuration classes. Let us examine **three real examples** you can cite directly in interviews.

---

### Example A — Database & JPA Auto-Configuration (`JpaRepositoriesAutoConfiguration` & `DataSourceAutoConfiguration`)

Open `org.springframework.boot.autoconfigure.data.jpa.JpaRepositoriesAutoConfiguration` inside `spring-boot-autoconfigure.jar`:

```java
@AutoConfiguration(...)
@ConditionalOnBean(DataSource.class)
@ConditionalOnClass(JpaRepository.class)
@ConditionalOnMissingBean({ JpaRepositoryFactoryBean.class, JpaRepositoryFactoryConfiguration.class })
public class JpaRepositoriesAutoConfiguration {
    // Registers JPA repository infrastructure, EntityManager / bootstrap beans, etc.
}
```

Look closely at **three things** happening here (don't worry about memorizing internal code syntax—focus on the mechanism):

1. **`@AutoConfiguration`:** Marks this class as an auto-configuration module. Inside it, `@Bean` methods pre-register the internal infrastructure beans JPA needs to run (such as JPA repository factories and `EntityManager` bootstrap configuration) inside the IoC Container automatically at startup.
2. **Conditional Activation (`@ConditionalOnClass(JpaRepository.class)`):** Spring Boot does **not** blindly initialize JPA on every project!
   - When our `pom.xml` only had `spring-boot-starter-web`, trying to jump to `JpaRepository.class` in IntelliJ fails (*"Cannot find declaration to go to"*) because JPA is not on the classpath yet—so the condition evaluates to `false` and Spring skips JPA setup cleanly.
   - The moment we add **`spring-boot-starter-data-jpa`** and **`mysql-connector-j`** to `pom.xml` and reload Maven, `JpaRepository.class` resolves on the classpath—the condition turns `true`, and Spring Boot auto-configures JPA beans at startup!

:::callout{type="tip" title="Key Takeaway #1 — Zero Manual Internal Beans"}
All the boilerplate code and internal beans required for a feature (like JPA/database access) are already written by Spring Boot. You simply add the starter dependency in `pom.xml` and start using the feature.
:::

Now open `org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration`:

```java
@AutoConfiguration(...)
@ConditionalOnClass({ DataSource.class, EmbeddedDatabaseType.class })
@EnableConfigurationProperties(DataSourceProperties.class)
public class DataSourceAutoConfiguration {
    // Creates PropertiesJdbcConnectionDetails, DataSource beans, etc.
}
```

Notice two extra details here:
1. It checks `@ConditionalOnClass({ DataSource.class, EmbeddedDatabaseType.class })` so database configuration only runs when JDBC classes exist.
2. **`@EnableConfigurationProperties(DataSourceProperties.class)`** binds fields inside `DataSourceProperties` (`url`, `username`, `password`, `driverClassName`, `name`) directly from your **`application.properties`** using the prefix **`spring.datasource`**:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/mydb
spring.datasource.username=root
spring.datasource.password=secret
```

Simply by placing those keys in `application.properties`, Spring Boot populates `DataSourceProperties`, creates `PropertiesJdbcConnectionDetails` and your `DataSource` bean in the IoC Container, and establishes your database connection automatically.

:::callout{type="tip" title="Key Takeaway #2 — Automatic Property Mapping"}
As a developer, you only add your properties (for example, DB connection details) inside `application.properties`, and Spring Boot automatically maps and injects them wherever the application needs them.
:::

---

### Example B — `DispatcherServlet` Auto-Configuration (`DispatcherServletAutoConfiguration`)

In Spring MVC web applications, **`DispatcherServlet`** acts as the **Front Controller**:

:::callout{type="info" title="Key Takeaway #3 — What DispatcherServlet Does"}
`DispatcherServlet` is the Front Controller. Every incoming HTTP request lands on `DispatcherServlet` first, which inspects the URL and routes it to the matching `@Controller` or `@RestController`.
:::

- **In traditional Spring:** You had to manually configure `DispatcherServlet` (in `web.xml` or via a `WebApplicationInitializer` / config class).
- **In Spring Boot:** `org.springframework.boot.autoconfigure.web.servlet.DispatcherServletAutoConfiguration` (inside `spring-boot-autoconfigure.jar`) uses `@AutoConfiguration` + `@ConditionalOnClass(DispatcherServlet.class)` (satisfied automatically by `spring-boot-starter-web`) and registers `DispatcherServlet` plus **`DispatcherServletRegistrationBean`** out of the box.

---

### Example C — Embedded Server Auto-Configuration (`EmbeddedWebServerFactoryCustomizerAutoConfiguration`)

Navigate to `org.springframework.boot.autoconfigure.web.embedded.EmbeddedWebServerFactoryCustomizerAutoConfiguration`:
- Because `spring-boot-starter-web` puts embedded Tomcat classes onto your classpath, its Tomcat condition (`@ConditionalOnClass(Tomcat.class)`) passes and Spring Boot automatically configures your embedded Tomcat server bean and settings.

---

## 2. Embedded Tomcat Server (Standalone Applications)

Notice what Example C unlocks as the **second major difference** between Spring and Spring Boot:

- **Traditional Spring:** You had to download and install an external application/servlet server (like standalone Apache Tomcat), configure it manually, package a `.war` artifact, and deploy it into the server.
- **Spring Boot:** Ships an **embedded Tomcat server** directly inside your application dependencies (`spring-boot-starter-tomcat` via `spring-boot-starter-web`) **along with its auto-configuration classes**.

That is why Spring Boot produces **standalone applications**—just run `main()` (or `java -jar app.jar`), and embedded Tomcat automatically boots on port `8080` with zero manual server installation or configuration.

---

## 3. Out-of-the-Box In-Memory Database Support (H2)

Earlier we connected to an external database server (e.g., MySQL running separately). For quick local testing, prototyping, or integration tests, **Spring Boot also supports embedded in-memory databases** such as **H2** straight inside the same JVM memory:

1. Add the H2 dependency in `pom.xml`:
   ```xml
   <dependency>
       <groupId>com.h2database</groupId>
       <artifactId>h2</artifactId>
       <scope>runtime</scope>
   </dependency>
   ```
2. Switch `application.properties` to H2 (using the `jdbc:h2:mem:...` in-memory URL, `org.h2.Driver`, Hibernate's `H2Dialect`, and enabling the built-in browser H2 console):
   ```properties
   spring.datasource.url=jdbc:h2:mem:testdb
   spring.datasource.driver-class-name=org.h2.Driver
   spring.datasource.username=sa
   spring.datasource.password=password

   spring.jpa.database-platform=org.hibernate.dialect.H2Dialect

   spring.h2.console.enabled=true
   spring.h2.console.path=/h2-console
   ```
3. Run the application:
   - Startup logs confirm Tomcat started on `:8080` **and** `H2 console available at '/h2-console'` (backed by `H2ConsoleAutoConfiguration`).
   - Open `http://localhost:8080/h2-console` in Chrome—since H2 runs in-memory inside the same Spring Boot JVM, it shares port `8080`! Enter the JDBC URL (`jdbc:h2:mem:testdb`), username, and password, click **Connect**, and you can run SQL queries like `SHOW TABLES;` directly against the live in-memory database.

---

## 4. Automatic Dependency Version Management

The **fourth difference** involves `pom.xml` dependency versioning:

- **Traditional Spring:** Whenever you added dependencies (Spring Core, Spring WebMVC, Jackson, Hibernate, Tomcat), you had to manually specify `<version>` tags and research online which exact version of Library A worked cleanly with Library B. One incompatible minor version caused subtle runtime crashes.
- **Spring Boot:** Manages dependency versions centrally via its parent BOM (`spring-boot-starter-parent`) and starter descriptors. For almost all core ecosystem dependencies, you omit `<version>` tags and Spring Boot resolves mutually compatible versions automatically.

---

## 5. Side-by-Side Comparison & Exact Interview Answer Strategy

| Feature | Traditional Spring Framework | Spring Boot |
| :--- | :--- | :--- |
| **Configuration** | Manual XML / Java `@Configuration` classes for `DataSource`, `EntityManager`, `DispatcherServlet`, etc. | **Auto-Configuration** (`spring-boot-autoconfigure.jar`) creates beans conditionally (`@ConditionalOnClass`) and maps `application.properties` automatically. |
| **Web Server / Deployment** | External server (Tomcat/WildFly) must be installed and configured; typically deployed as `.war`. | **Embedded Tomcat** + configuration included out of the box—runs **standalone** (`:8080`). |
| **In-Memory Database** | Requires manual `DataSource` and embedded DB setup. | First-class **H2** auto-configuration + built-in `/h2-console`. |
| **Dependency Versions** | Developer must specify `<version>` and manually verify cross-library compatibility. | **Starter dependencies & BOM** resolve mutually compatible versions automatically. |

### How to Answer This Question in an Interview (for Full Marks)

Structure your response in this exact order:

1. **Lead with Auto-Configuration (#1 point):** Explain that Spring Boot automatically generates configuration classes and internal beans that traditional Spring required manually, and name the **three concrete examples** (`DataSourceAutoConfiguration` / `JpaRepositoriesAutoConfiguration`, `DispatcherServletAutoConfiguration`, and Tomcat's `EmbeddedWebServerFactoryCustomizerAutoConfiguration`).
2. **If probed *"How does auto-configuration actually work?"*:** Explain `@AutoConfiguration`, conditional triggers like `@ConditionalOnClass`, `@Bean` registration into the IoC container, and `@EnableConfigurationProperties` binding values from `application.properties`.
3. **Follow with Embedded Tomcat (#2 point):** Highlight that Spring Boot embeds Tomcat and configures it automatically, turning apps into standalone executables.
4. **Add In-Memory DB & Version Management (#3 & #4):** Mention native support for in-memory databases like **H2** (with `/h2-console`) and automatic compatible dependency version resolution via starters.

---

## 6. Authoritative References & Further Reading

1. [Spring Boot Reference — Auto-Configuration (`@EnableAutoConfiguration` & Conditions)](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html)
2. [Spring Boot Reference — Externalized Configuration & `@ConfigurationProperties`](https://docs.spring.io/spring-boot/reference/features/external-config.html)
3. [Spring Boot Reference — Working with SQL & Embedded H2 Databases](https://docs.spring.io/spring-boot/reference/data/sql.html)
4. [Spring Boot Reference — Embedded Web Servers (Tomcat)](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.embedded-container)
