---
title: "IoC Container, ApplicationContext, @SpringBootApplication & All Dependency Injection Types"
slug: spring-boot-ioc-applicationcontext-componentscan-and-all-dependency-injection-types
subject: backend-distributed-systems
abstract: "A hands-on tutorial covering how Spring Boot runs under the hood: Inversion of Control (IoC), IoC Container vs. ApplicationContext, @Component and Spring Beans, @SpringBootApplication (@Configuration + @EnableAutoConfiguration + @ComponentScan), base-package scanning failures and fixes (Car & Dog demo), NullPointerException vs. singleton Bean sharing, and a complete breakdown of all Dependency Injection types (Constructor, Setter, Field, and Lookup/ObjectProvider injection)."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - ioc
  - dependency-injection
  - application-context
  - component-scan
  - autowired
  - beans
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 14m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-03"
  moduleName: "Inversion of Control (IoC) & Dependency Injection (DI)"
  lesson: "3.1"
---

# IoC Container, ApplicationContext, `@SpringBootApplication` & All Dependency Injection Types

Earlier in this roadmap, we covered *why* Spring Boot exists, how to bootstrap a project with Spring Initializr, how Maven and `pom.xml` / Maven Wrapper work, and what each file in a generated project does. Now we step inside **actual Spring Boot execution** to answer the core questions:

- When you run a Spring Boot project, **how does it actually start and wire everything together?**
- What do **IoC**, **IoC Container**, **`ApplicationContext`**, and **Spring Bean** really mean?
- What happens behind `@SpringBootApplication`, `@Component`, `@ComponentScan`, `@RestController`, and `@Autowired`?
- What are **all the types of Dependency Injection** in Spring, and which one should you use?

---

## 1. Inversion of Control (IoC), IoC Container & `ApplicationContext`

In plain Java, whenever you need an object of a class—say `Car`—you instantiate it yourself:

```java
Car car = new Car();
```

Notice who holds the control here: **you** (the developer) create, initialize, and manage the lifecycle of `car` with the `new` keyword.

With **Spring / Spring Boot**, you externalize object creation. Instead of creating `Car` yourself, you hand that responsibility over to Spring and simply ask Spring to give you the `Car` instance when you need it.

Because control over object creation has flipped from your application code to the framework, this principle is called **Inversion of Control (IoC)**.

### What Is the IoC Container (`ApplicationContext`)?

Think of the **IoC Container** as a **box (or bag)** managed by Spring that holds ready-to-use objects from your application:

- Instead of running `Car c = new Car();`, your code asks the **IoC Container** for `Car`, and the container supplies it.
- In Spring, the interface that implements and represents the IoC Container is **`ApplicationContext`**.
- For day-to-day understanding, you can use **IoC Container** and **`ApplicationContext`** interchangeably—`ApplicationContext` *is* the IoC Container managing your application's objects.

```text
┌─────────────────────────────┐         Previously: Car c = new Car()         ┌──────────────────────────────────┐
│    Your Application Code    │ ────────────────────────────────────────────► │  Manual Creation (Tight Control) │
└─────────────────────────────┘                                               └──────────────────────────────────┘
               ▲
               │  Supplies managed instance
               │
┌──────────────┴───────────────────────────────┐      Inversion of Control      ┌──────────────────────────────┐
│  IoC Container / ApplicationContext          │ ◄───────────────────────────── │     Spring Boot Runtime      │
│  (Holds Car Bean, Dog Bean, ...)             │                                └──────────────────────────────┘
└──────────────────────────────────────────────┘
```

---

## 2. Annotations, `@Component`, and What a "Spring Bean" Actually Means

Suppose your project contains 100 classes (for example, `class Car { private int price; }`, `Student`, `Bus`, `Scooter`). How does the IoC Container decide *which* classes to instantiate and keep inside its box, and which plain data classes to leave alone?

### Step 1: Scanning Packages for Annotations

At startup, the IoC Container **scans** a base package (for example `com.edigest.myFirstProject`) looking for classes annotated with **`@Component`** (or specialized stereotype annotations built on top of `@Component`):

```java
package com.edigest.myFirstProject;

import org.springframework.stereotype.Component;

@Component
public class MyComponent {
    // Business logic...
}
```

### What Is an Annotation?

An **annotation** (anything written with `@`, such as `@Component`, `@Autowired`, `@RestController`) attaches structured metadata/instructions to Java elements:
- On a **class** (`@Component`, `@RestController`)
- On an **interface**
- On a **method** (`@GetMapping`, `@Bean`)
- On a **field** (`@Autowired`, `@Value`)

Depending on which annotation you apply, Spring reads that metadata and knows what action to take.

### What Is a Spring Bean?

When you place `@Component` on a class like `MyComponent`, you are telling Spring: *"Scan this class, create an instance of it, and put it inside the IoC Container (`ApplicationContext`)."*

In Spring terminology, **any object created and managed inside the IoC Container is called a Spring Bean**:

1. Annotate a class with `@Component` → Spring registers it automatically as a **Spring Bean**.
2. Once it lives in the IoC Container as a Bean, any other component can request and reuse it **without writing `Student student = new Student();` manually**.

---

## 3. Inside `MyFirstProjectApplication` & `@SpringBootApplication`

Open the main class generated by Spring Initializr (for example `MyFirstProjectApplication` inside `src/main/java/com/edigest/myFirstProject`):

```java
package com.edigest.myFirstProject;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyFirstProjectApplication {

    public static void main(String[] args) {
        SpringApplication.run(MyFirstProjectApplication.class, args);
    }
}
```

Two key observations:
1. **`main(...)` is the single JVM entry point** for the entire Spring Boot application—right-clicking and running this file boots Spring and embedded Tomcat.
2. **`@SpringBootApplication`** sits directly above the main class and bundles **three core annotations** into one:

| Composite Annotation Inside `@SpringBootApplication` | Responsibility |
| :--- | :--- |
| **`@Configuration`** | Marks a class as a source of Bean definitions. Together with **`@Bean`** on **methods** (unlike `@Component`, which goes on classes), it lets you construct and register Beans programmatically. |
| **`@EnableAutoConfiguration`** | Automatically configures infrastructure based on classpath dependencies in `pom.xml` and properties in `application.properties` (for example, add MongoDB in `pom.xml` + host/port/username/password in `application.properties`, and Spring Boot wires the database connection automatically with zero manual boilerplate). |
| **`@ComponentScan`** | Tells the IoC Container (`ApplicationContext`) to scan packages for `@Component` / `@RestController` / `@Service` / `@Repository` classes and register them as Spring Beans. |

:::callout{type="tip" title="`@Component` vs. `@Bean` in One Sentence"}
You put **`@Component`** on a **class** you own so `@ComponentScan` picks it up automatically; you put **`@Bean`** on a **method/function** inside a **`@Configuration`** class when you want explicit control over constructing or registering an object (especially third-party library classes where you cannot edit the source).
:::

---

## 4. Base Package Scanning: Why Package Placement Matters (`Car` & `Dog` Demo)

Where does `@ComponentScan` search by default? It treats the **package containing your `@SpringBootApplication` main class** as the **base package**, scanning that package and all of its sub-packages.

Let us verify what happens when a `@Component` is placed **outside** versus **inside** the base package.

### Experiment 1: Placing `Dog` Outside the Base Package (Startup Failure)

Suppose `MyFirstProjectApplication` and `Car` live in **`com.edigest.myFirstProject`**, while `Dog` lives in a sibling package **`com.edigest.something`** (outside `myFirstProject`):

```text
src/main/java/
└── com/
    └── edigest/
        ├── myFirstProject/              <-- Base Package (@SpringBootApplication lives here)
        │   ├── MyFirstProjectApplication.java
        │   └── Car.java                 (@RestController)
        └── something/                   <-- OUTSIDE the Base Package!
            └── Dog.java                 (@Component)
```

Here is `Dog.java` inside `com.edigest.something`:

```java
package com.edigest.something;

import org.springframework.stereotype.Component;

@Component
public class Dog {

    public String fun() {
        return "Something";
    }
}
```

And here is `Car.java` inside `com.edigest.myFirstProject`, exposing a `GET /ok` endpoint and injecting `Dog`:

```java
package com.edigest.myFirstProject;

import com.edigest.something.Dog;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Car {

    @Autowired
    private Dog dog;

    @GetMapping("ok")
    public String ok() {
        return dog.fun();
    }
}
```

Notice `@RestController`: just like `@Component`, it registers `Car` as a Spring Bean inside the IoC Container—plus specialized web behavior to expose HTTP endpoints (`@GetMapping("ok")`).

**Run `MyFirstProjectApplication` now:** startup **fails** with an error like:

```text
APPLICATION FAILED TO START
Description:
Field dog in com.edigest.myFirstProject.Car required a bean of type 'com.edigest.something.Dog' that could not be found.

Action:
Consider defining a bean of type 'com.edigest.something.Dog' in your configuration.
```

**Why did it fail?** Because `@ComponentScan` started from `com.edigest.myFirstProject`. Even though `Dog` had `@Component` on it, `com.edigest.something` sits **outside** the base package, so Spring never scanned `Dog` and never created a `Dog` Bean!

### Experiment 2: Moving `Dog` Inside `com.edigest.myFirstProject` (Fixed)

Refactor/move `Dog.java` into `com.edigest.myFirstProject` (and delete the empty `something` package), then re-run `MyFirstProjectApplication`:

- Embedded **Tomcat starts cleanly on port `8080`**.
- Opening `http://localhost:8080/ok` in your browser returns **`Something`**!

`@ComponentScan` scanned `com.edigest.myFirstProject`, registered both `Car` and `Dog` as Spring Beans in `ApplicationContext`, and `@Autowired` injected the `Dog` Bean into `Car`.

---

## 5. Dependency Injection in Action: `@Autowired`, `NullPointerException`, and Why `new Dog()` Breaks Singleton Reuse

In the working `Car` example above, `Car` depends on `Dog`—so `Dog` is a **dependency** of `Car`, and injecting `Dog` into `Car` via `@Autowired` is **Dependency Injection (DI)** (specifically **Field Injection**).

Let us see what happens if we bypass `@Autowired` in two ways:

### Test A: Removing `@Autowired` Without `new Dog()` → `NullPointerException`

Remove `@Autowired` from `private Dog dog;` inside `Car`:

```java
@RestController
public class Car {

    private Dog dog; // No @Autowired and no "= new Dog()"!

    @GetMapping("ok")
    public String ok() {
        return dog.fun(); // dog is null -> NullPointerException!
    }
}
```

- The application actually **starts** (because Spring is no longer looking for a Bean to inject).
- As soon as you hit `http://localhost:8080/ok`, Spring throws **`java.lang.NullPointerException`** because `dog` is `null` and calling `.fun()` on `null` crashes at runtime!

### Test B: Writing `private Dog dog = new Dog();` Manually → Wastes Objects & Defeats IoC

What if you fix the `NullPointerException` manually with `new`:

```java
private Dog dog = new Dog();
```

Hitting `http://localhost:8080/ok` returns `"Something"`—so why not just do this everywhere?

Suppose your project grows to **100 classes** (`Car`, `Bike`, `Truck`, and 97 other components) that all need `Dog`:
- If every class runs `private Dog dog = new Dog();`, Java creates **100 separate `Dog` objects** in memory, none managed by Spring (and if `Dog` itself needs other injected Beans, `new Dog()` leaves all of *its* dependencies `null`!).
- With **`@Autowired`**, Spring creates **one singleton `Dog` Bean** inside `ApplicationContext` and hands that exact shared Bean reference to `Car`, `Bike`, `Truck`, and all 100 classes!

---

## 6. All Types of Dependency Injection in Spring Boot

In the `Car` and `Dog` demo above, we wrote `@Autowired` directly on the field (`private Dog dog;`). While concise for quick demos, **Field Injection is only one of several Dependency Injection mechanisms** in Spring.

In fact, Spring provides **three primary types of Dependency Injection**, plus **Method / Lookup Injection** for scope mismatches:

1. **Constructor Injection** *(Recommended default)*
2. **Setter Injection** *(Optional or reconfigurable dependencies)*
3. **Field Injection** *(Quick demos; discouraged in production)*
4. **Method / Lookup Injection (`@Lookup` or `ObjectProvider<T>`)** *(When a singleton bean needs a fresh prototype bean on every call)*

Let us rewrite the **same `Car` and `Dog` example** across every injection type so you can see exactly how each behaves.

---

### Type 1: Constructor Injection (Gold Standard)

In **Constructor Injection**, dependencies are passed directly through the class constructor:

```java
@RestController
public class Car {

    private final Dog dog;

    // Since Spring 4.3+, @Autowired is optional if there is only one constructor
    public Car(Dog dog) {
        this.dog = dog;
    }

    @GetMapping("ok")
    public String ok() {
        return dog.fun();
    }
}
```

**Why Constructor Injection is the industry standard:**
- **Immutability (`final`):** `dog` can be declared `private final`, guaranteeing it can never be reassigned after `Car` is constructed.
- **Null-safety by design:** You cannot instantiate `Car` in plain Java or in Spring without providing `Dog`—eliminating the `NullPointerException` bug structurally.
- **Fast, container-free unit tests:** You can instantiate `new Car(new Dog())` or `new Car(mockDog)` in a 2 ms JUnit test without starting Spring or using reflection.
- **Fail-fast circular dependency detection:** If `Car` requires `Dog` and `Dog` requires `Car`, Spring refuses to start immediately rather than silently hiding design coupling.

*(Note: If a class defines **multiple constructors**, annotate the constructor Spring should use with `@Autowired`.)*

---

### Type 2: Setter Injection

In **Setter Injection**, Spring constructs `Car` using its default no-argument constructor first, then invokes a `@Autowired`-annotated setter method to supply `Dog`:

```java
@RestController
public class Car {

    private Dog dog;

    @Autowired
    public void setDog(Dog dog) {
        this.dog = dog;
    }

    @GetMapping("ok")
    public String ok() {
        return dog.fun();
    }
}
```

**When Setter Injection makes sense:**
- **Optional dependencies:** Pair it with `@Autowired(required = false)` when `Car` can still function safely if a secondary collaborator Bean is absent.
- **Reconfiguration / Legacy circular dependencies:** Because object construction happens before dependencies are injected, Setter Injection can break rare circular chains without failing instantiation (though refactoring the cycle is still cleaner).

**Trade-offs:** `dog` **cannot** be `final`, and someone calling `new Car()` in plain code could forget `setDog(...)` and trigger a `NullPointerException`.

---

### Type 3: Field Injection (`@Autowired` on a Field)

In **Field Injection**, Spring uses Java **Reflection** to write the `Dog` bean straight into the `private` field after constructing `Car`:

```java
@RestController
public class Car {

    @Autowired
    private Dog dog;

    @GetMapping("ok")
    public String ok() {
        return dog.fun();
    }
}
```

**Pros:** Minimal boilerplate (`@Autowired` on one line), great for concise beginner tutorials.

**Why production codebases avoid Field Injection:**
1. **No `final` immutability:** Fields must remain non-`final`.
2. **Harder plain unit testing:** Calling `new Car()` in a JUnit test leaves `dog == null` because there is no constructor parameter or setter—forcing you to load a heavy Spring context or use reflection (`ReflectionTestUtils`).
3. **Hidden coupling & Single Responsibility violations:** Because adding another `@Autowired` field takes one line, classes quietly accumulate 10–15 dependencies without visible constructor bloat warning you to split the class.
4. **Startup initialization order traps:** During `Car`'s constructor execution, `@Autowired` fields are still `null` (they are populated *after* the constructor finishes).

---

### Type 4: Method / Lookup Injection (`@Lookup` & `ObjectProvider<T>`)

All three types above assume `Car` and `Dog` share compatible lifecycles (both singletons). **What if `Car` is a singleton, and `Dog` is a `@Scope("prototype")` bean where you need a brand-new `Dog` instance on every `/ok` call?**

If you inject `Dog` via Constructor, Setter, or Field Injection, `Car` receives `Dog` **only once** at startup—so `car.ok()` reuses the exact same `Dog` forever!

Spring solves this **Method Injection** scenario in two ways:

#### Option A: `ObjectProvider<T>` (Clean, Preferred)

```java
@RestController
public class Car {

    private final ObjectProvider<Dog> dogProvider;

    public Car(ObjectProvider<Dog> dogProvider) {
        this.dogProvider = dogProvider;
    }

    @GetMapping("ok")
    public String ok() {
        Dog freshDog = dogProvider.getObject();
        return freshDog.fun();
    }
}
```

#### Option B: `@Lookup` Method Override (CGLIB Proxy)

```java
@RestController
public class Car {

    @Lookup
    public Dog getDog() {
        return null; // Spring overrides this dynamically via CGLIB to fetch from ApplicationContext
    }

    @GetMapping("ok")
    public String ok() {
        return getDog().fun();
    }
}
```

---

### Side-by-Side Comparison of All Dependency Injection Types

| DI Type | `final` Field Supported? | Plain JUnit Testing (No Spring) | Null-Safe at Construction? | Recommended Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Constructor Injection** | **Yes** | `new Car(mockDog)` (trivial) | **Yes** | **Default choice for all mandatory dependencies** |
| **Setter Injection** | No | `car.setDog(mockDog)` | Only if setter called | Optional dependencies (`required = false`) or breaking cycles |
| **Field Injection** | No | Requires reflection or Spring context | No (`null` inside constructor) | Quick prototypes/demos only; avoid in production services |
| **Method / Lookup (`ObjectProvider` / `@Lookup`)** | Yes (`ObjectProvider`) | Pass fake `ObjectProvider` | Yes | Singleton Bean requesting fresh `prototype` Beans per call |

---

## 7. Authoritative References & Further Reading

1. [Spring Framework Reference — The IoC Container (`ApplicationContext` & Beans)](https://docs.spring.io/spring-framework/reference/core/beans/basics.html)
2. [Spring Framework Reference — Dependency Injection (Constructor vs. Setter & `@Lookup`)](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
3. [Spring Boot Reference — Using the `@SpringBootApplication` Annotation & Structuring Code](https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html)
4. [Spring Framework Reference — `@Component` Scanning & Managed Components](https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html)
