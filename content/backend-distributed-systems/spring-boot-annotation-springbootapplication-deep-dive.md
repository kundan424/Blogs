---
title: "Understanding @SpringBootApplication: @SpringBootConfiguration, @ComponentScan & @EnableAutoConfiguration"
slug: spring-boot-annotation-springbootapplication-deep-dive
subject: backend-distributed-systems
abstract: "A complete interview-ready deep dive into @SpringBootApplication by splitting it into its 3 explicit annotations—@SpringBootConfiguration, @ComponentScan, and @EnableAutoConfiguration—and proving each with live examples: @Bean declarations in main vs. EmployeeConfig, multi-package scanning vs. basePackages restriction (and why @SpringBootConfiguration beans still load), and breaking startup with DispatcherServletPath by excluding DispatcherServletAutoConfiguration."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - annotations
  - component-scan
  - auto-configuration
  - interview-guide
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
  lesson: "2.14"
---

# Understanding `@SpringBootApplication`: `@SpringBootConfiguration`, `@ComponentScan` & `@EnableAutoConfiguration`

If an interview involves Spring Boot, you should almost certainly expect questions about **`@SpringBootApplication`**. Far from being a simple marker annotation that starts a Java app, `@SpringBootApplication` orchestrates configuration discovery, package scanning, and automatic infrastructure wiring.

---

## 1. Where `@SpringBootApplication` Sits & Its Three Building Blocks

You apply **`@SpringBootApplication`** at the **class level** directly above the main entry-point class containing `public static void main(String[] args)`:

```java
@SpringBootApplication
public class InterviewPracticeApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewPracticeApplication.class, args);
    }
}
```

In an interview, always open with **two points**:
1. **`@SpringBootApplication` is a composite annotation combining three annotations:**
   - **`@SpringBootConfiguration`**
   - **`@ComponentScan`**
   - **`@EnableAutoConfiguration`**
2. **Walk through each of the three** and explain what happens when you split them apart.

### Proof: Replacing `@SpringBootApplication` Explicitly

Start with a minimal Spring Boot project containing only **`spring-boot-starter-web`** in `pom.xml` and just `spring.application.name` inside `application.properties`. Running it with `@SpringBootApplication` boots embedded Tomcat on port `8080`.

Now remove `@SpringBootApplication` completely and replace it with the three individual annotations explicitly:

```java
@SpringBootConfiguration
@ComponentScan
@EnableAutoConfiguration
public class InterviewPracticeApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewPracticeApplication.class, args);
    }
}
```

Re-run the project—it still boots cleanly on port **`8080`** with zero issues! Let us examine what each of those three annotations actually does.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        @SpringBootApplication                           │
├───────────────────────────┬────────────────────────┬────────────────────┤
│ @SpringBootConfiguration  │ @ComponentScan         │ @EnableAutoConfig  │
│                           │                        │                    │
│ Marks main/config class   │ Scans packages for     │ Imports pre-written│
│ as a source of @Bean      │ stereotypes & configs  │ *AutoConfiguration │
│ definitions               │ so IoC creates Beans   │ beans on classpath │
└───────────────────────────┴────────────────────────┴────────────────────┘
```

---

## 2. `@SpringBootConfiguration` (Declaring Beans Inside Configuration Classes)

**Definition:** Whenever you place **`@SpringBootConfiguration`** on a class, **you mark that class as a source for Bean declarations** (via `@Bean`-annotated methods). Under the hood, `@SpringBootConfiguration` is itself meta-annotated with Spring Core's `@Configuration`.

### Experiment A: Declaring a `@Bean` Method Inside the Main Class

Suppose we have a plain `Employee` class with no `@Component` annotation, printing inside its constructor so we know the exact moment its Bean is created:

```java
public class Employee {

    public Employee() {
        System.out.println("Employee bean created");
    }
}
```

Inside `InterviewPracticeApplication` (which carries `@SpringBootConfiguration`), declare a `@Bean` factory method:

```java
@SpringBootConfiguration
@ComponentScan
@EnableAutoConfiguration
public class InterviewPracticeApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewPracticeApplication.class, args);
    }

    @Bean
    public Employee createEmployee() {
        return new Employee();
    }
}
```

Run the project: embedded Tomcat starts on `:8080`, and the console prints **`Employee bean created`**!

### Experiment B: Moving `@Bean` to a Separate `EmployeeConfig` Without the Annotation

Now remove `createEmployee()` from `InterviewPracticeApplication` and move it into a separate class named `EmployeeConfig` **without** `@SpringBootConfiguration` (or `@Configuration`):

```java
public class EmployeeConfig {

    @Bean
    public Employee createEmployee() {
        return new Employee();
    }
}
```

Re-run the project: Tomcat starts, **but `"Employee bean created"` never prints!** Why? Because `EmployeeConfig` is just a plain class—without `@SpringBootConfiguration` (or `@Configuration`), Spring does not treat it as a configuration source for `@Bean` declarations.

Now add **`@SpringBootConfiguration`** onto `EmployeeConfig` and re-run—**`"Employee bean created"` prints immediately!**

:::callout{type="note" title="Best Practice: `@SpringBootConfiguration` vs. `@Configuration` on Extra Config Classes"}
Technically `@SpringBootConfiguration` is a specialization of `@Configuration`, so both enable `@Bean` processing. In real multi-config projects, keep `@SpringBootConfiguration` (via `@SpringBootApplication`) **only on your root main class** and put **`@Configuration`** on secondary config classes like `EmployeeConfig`—so test utilities such as `@SpringBootTest` find one unambiguous root application configuration.
:::

---

## 3. `@ComponentScan` (Discovering Packages & Instantiating Beans)

Since all three annotations inside `@SpringBootApplication` somehow relate to Beans, candidates frequently confuse **`@SpringBootConfiguration`** with **`@ComponentScan`**:

- **`@SpringBootConfiguration` (`@Configuration`)** *permits* a class to serve as a source of Bean declarations.
- **`@ComponentScan`** actually **scans your packages at initialization**, finds classes/configs declaring Beans, and instructs the IoC Container to instantiate them.

:::callout{type="tip" title="Core Mental Model for @ComponentScan"}
`@ComponentScan` scans your project, looks out for declared beans (`@Component`, `@Service`, `@RestController`, `@Repository`, `@Configuration`), and actually creates those beans in the IoC Container.
:::

### Experiment A: Multi-Package Scanning (`controller`, `service`, `model`)

Delete `EmployeeConfig` and organize the project into three sub-packages under `com.techconcepts.interviewpractice`:

```text
com.techconcepts.interviewpractice
├── InterviewPracticeApplication.java   ◀── @ComponentScan starts here by default
├── controller/
│   └── EmployeeController.java         (@RestController)
├── service/
│   └── EmployeeService.java            (@Service)
└── model/
    └── Employee.java                   (@Component)
```

Add startup constructor logs in all three classes (`EmployeeController bean`, `Employee bean created`, `EmployeeService bean`), and also declare a `@Bean` method for a plain `Faculty` class directly inside `InterviewPracticeApplication`:

```java
@Bean
public Faculty faculty() {
    return new Faculty(); // Constructor prints "Faculty bean"
}
```

Run the application—all four Beans (`EmployeeController`, `Employee`, `EmployeeService`, and `Faculty`) print their constructor logs because `@ComponentScan` walked every sub-package under the main class package.

### Experiment B: Restricting `basePackages` to `controller` Only

Now restrict `@ComponentScan` explicitly to **only** the `controller` package:

```java
@SpringBootConfiguration
@ComponentScan(basePackages = "com.techconcepts.interviewpractice.controller")
@EnableAutoConfiguration
public class InterviewPracticeApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewPracticeApplication.class, args);
    }

    @Bean
    public Faculty faculty() {
        return new Faculty();
    }
}
```

Re-run the project and check the console output:
- **`EmployeeController bean`** prints ✅ *(lives inside the `controller` package we specified in `basePackages`)*
- **`EmployeeService bean`** and **`Employee bean created`** do **NOT** print ❌ *(sit inside `service` and `model`, which `@ComponentScan` skipped)*
- **`Faculty bean`** **STILL prints ✅** *(even though `InterviewPracticeApplication` sits above `controller`!)*

**Why did `Faculty` still get created when `basePackages` excluded the root package?**
Because `InterviewPracticeApplication` is the **primary configuration class** passed directly into `SpringApplication.run(InterviewPracticeApplication.class, args)` and annotated with `@SpringBootConfiguration`. Spring Boot **always** registers and processes the primary source class regardless of what `basePackages` filter you pass to `@ComponentScan`!

---

## 4. `@EnableAutoConfiguration` (Activating `spring-boot-autoconfigure`)

The third annotation, **`@EnableAutoConfiguration`**, tells Spring Boot to **turn on its auto-configuration engine**.

As covered in detail in [Lesson 2.13: Differences Between Spring and Spring Boot](/notes/spring-boot-differences-between-spring-and-spring-boot), `spring-boot-starter-web` includes **`spring-boot-autoconfigure.jar`**, which ships pre-written `*AutoConfiguration` classes (`DataSourceAutoConfiguration`, `JpaRepositoriesAutoConfiguration`, `DispatcherServletAutoConfiguration`, etc.) declaring essential infrastructure Beans conditionally based on your classpath dependencies.

At startup, `@EnableAutoConfiguration` triggers Spring Boot to scan `AutoConfiguration.imports`, evaluate each class's conditions, and register the required infrastructure Beans in the IoC Container automatically.

### Proof: Excluding `DispatcherServletAutoConfiguration` Breaks Startup

To see `@EnableAutoConfiguration` in action, explicitly exclude **`DispatcherServletAutoConfiguration`** on your main class:

```java
@SpringBootConfiguration
@ComponentScan
@EnableAutoConfiguration(exclude = { DispatcherServletAutoConfiguration.class })
public class InterviewPracticeApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewPracticeApplication.class, args);
    }
}
```

Run the application—**startup fails immediately!** Spring Boot's failure analyzer prints:

```text
APPLICATION FAILED TO START

Description:
Parameter ... required a bean of type 'org.springframework.boot.autoconfigure.web.servlet.DispatcherServletPath' that could not be found.

Action:
Consider defining a bean of type 'org.springframework.boot.autoconfigure.web.servlet.DispatcherServletPath' in your configuration.
```

**Why did it fail?** Embedded servlet web startup requires `DispatcherServlet` / `DispatcherServletPath` (`DispatcherServletRegistrationBean`), which is normally auto-created for you by `DispatcherServletAutoConfiguration`. Excluding it proves that **`@EnableAutoConfiguration`** is what brings Spring Boot's default web infrastructure Beans into existence.

---

## 5. Summary Table for Interview Revision

| Component Annotation | Core Purpose | Quick Example / Proof |
| :--- | :--- | :--- |
| **`@SpringBootConfiguration`** | Designates the class as a `@Bean` configuration source (specialization of `@Configuration`). | Adding `@Bean Employee` in a separate `EmployeeConfig` only runs when `@SpringBootConfiguration` / `@Configuration` is present. |
| **`@ComponentScan`** | Scans packages for `@Component` / `@Service` / `@RestController` / `@Repository` and creates Beans in the IoC Container. | Setting `basePackages = "...controller"` skips Beans in `service` and `model`, while still loading `@Bean`s in the primary `@SpringBootConfiguration` class. |
| **`@EnableAutoConfiguration`** | Enables automatic configuration from `spring-boot-autoconfigure.jar` based on classpath JARs. | Adding `exclude = { DispatcherServletAutoConfiguration.class }` crashes startup missing `DispatcherServletPath`. |

---

## 6. Authoritative References & Further Reading

1. [Spring Boot Reference — Using the `@SpringBootApplication` Annotation](https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html)
2. [Spring Boot Reference — Auto-Configuration & Excluding Auto-Configuration Classes](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html#using.auto-configuration.disabling-specific)
3. [Spring Boot Reference — `@SpringBootConfiguration` vs. `@Configuration`](https://docs.spring.io/spring-boot/reference/using/configuration-classes.html)
