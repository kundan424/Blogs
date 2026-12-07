---
title: "Spring Core, ApplicationContext & Beans"
slug: spring-core-applicationcontext-beandefinition-autowired-primary-qualifier
subject: backend-distributed-systems
abstract: "Step inside real Spring Core using spring-context in plain Java—replacing manual Main wiring with AnnotationConfigApplicationContext, Java Reflection & Class<T> metadata, @Configuration, @ComponentScan, @Component, @Autowired across Constructor/Setter/Field injection, the 7 internal ApplicationContext startup & BeanDefinition steps, @Primary vs. @Qualifier disambiguation, and why @Component alone hits limits."
tags:
  - spring-boot
  - spring-core
  - java
  - ioc
  - beans
  - application-context
  - autowired
  - component-scan
published: true
publishDate: Dec 07, 2026
updatedDate: Dec 07, 2026
readTime: 14m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-01"
  moduleName: "Core Spring Boot"
  lesson: "1.5"
---

# Spring Core, ApplicationContext & Beans

In Lesson 1.4, we explored **Dependency Injection (DI)** and **Inversion of Control (IoC)** purely as design principles in plain Core Java—without any Spring dependency.

Now let's bring the real **Spring Framework** into the picture! Every part of Spring Boot rests on **Spring Core**. Today we build a pure Spring Core console project (`spring-core-demo`)—no Spring Boot magic yet, no Spring MVC web server yet—so you see *exactly* how Spring's **IoC Container** discovers classes, stores `BeanDefinition` metadata, creates **Beans**, and wires dependencies automatically.

---

## 1. Quick DI Recap & Project Setup (`spring-core-demo`)

Create a fresh Maven project in IntelliJ IDEA:
- **Name / ArtifactId:** `spring-core-demo`
- **Build System:** `Maven` (JDK `23`, GroupId `in.coderarmy`, Version `1.0-SNAPSHOT`)

Let's model an e-commerce order placement flow with two classes:
- **`PaymentService`**: has `public void pay()` printing `"Payment Done"`.
- **`OrderService`**: depends on `PaymentService`, calling `paymentService.pay()` before printing `"Order Placed"`.

In Lesson 1.4, hardcoding `new PaymentService()` inside `OrderService` violated Single Responsibility, so we moved `new PaymentService()` out into `Main.java` and injected it through `OrderService`'s constructor:

```java
// Manual DI in Main (what we want Spring IoC Container to replace)
PaymentService service = new PaymentService();
OrderService order = new OrderService(service);
order.placeOrder();
```

Notice what `Main.java` was doing manually:
1. Creating `PaymentService`.
2. Creating `OrderService`.
3. Passing `PaymentService` into `OrderService`'s constructor.

Our goal today is to hand all three responsibilities over to Spring's **IoC Container**.

---

## 2. Adding `spring-context` to `pom.xml`

Should we add Spring Boot or Spring MVC dependencies? **No**—we aren't configuring auto-configuration or web endpoints yet; we are building a console application using Spring Core only.

Visit **`mvnrepository.com`**, search **`spring-context`**, choose a widely adopted Spring `7.x` release (compatible with Spring Boot 4—generally avoid picking the brand-new day-zero version in production, though any compatible `7.x` works for practice), and copy it into `pom.xml`:

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework</groupId>
        <artifactId>spring-context</artifactId>
        <version>7.x.x</version>
    </dependency>
</dependencies>
```

Click **Maven Reload / Sync**. Maven pulls `spring-context` along with its **transitive dependencies** (`spring-core`, `spring-beans`, `spring-aop`, `micrometer`, logging bridges, etc.).

### Two Ways to Configure Spring (And Beans vs. Objects)
- Regular instances created in Java are **Objects**; objects created and managed inside Spring's IoC Container are **Beans** (*"Every Bean is an Object, but not every Object is a Bean"*).
- Spring supports two configuration styles:
  1. **Annotation-based configuration** (modern standard—our focus here).
  2. **XML configuration** (legacy style still seen in older codebases).

---

## 3. Prerequisite Inside Java: Reflection API & `Class<T>` Metadata

Before writing Spring annotations, pause for one crucial Java concept that powers all of Spring Framework under the hood: **Java Reflection & the `Class` class**.

Suppose we temporarily imagine a `Student` class with fields (`String name`, `int age`), a constructor `Student()`, and methods (`getAttendance()`, `print()`):

- Normally, you create an instance:
  ```java
  Student s1 = new Student();
  ```
  `s1` holds a `Student` **object** in memory.
- Java also has a built-in generic class literally named **`Class<T>`** (similar to how `Object` is the root class):
  ```java
  Class<Student> c1 = Student.class;
  ```
  `c1` is **not** a `Student` instance—you cannot call `c1.name` or `c1.age`. Instead, `c1` stores the **complete metadata (blueprint)** of the `Student` class:
  - Class name (`Student`)
  - Declared fields (`name`, `age`) and their types
  - Constructors (`Student()`)
  - Methods (`getAttendance`, `print`) and access modifiers (`public` / `private`)
  - **Annotations** placed on the class, constructors, fields, or methods!

Whenever Spring needs to read your `@Component` annotations, inspect constructors, or instantiate objects dynamically without hardcoded `new` calls, it uses **Reflection API** metadata just like `Class<T>`.

---

## 4. Starting the IoC Container (`ApplicationContext`), `@Configuration`, `@ComponentScan` & `@Component`

Let's configure Spring to create and manage `OrderService` and `PaymentService` for us:

### Step A: Mark Managed Classes With `@Component`
Place `@Component` on classes you want Spring's IoC Container to instantiate and manage as Beans:

```java
package in.coderarmy;

import org.springframework.stereotype.Component;

@Component
public class PaymentService {
    public void pay() {
        System.out.println("Payment Done");
    }
}
```

```java
package in.coderarmy;

import org.springframework.stereotype.Component;

@Component
public class OrderService {
    public void placeOrder() {
        System.out.println("Order Placed");
    }
}
```

### Step B: Create `AppConfig` With `@Configuration` & `@ComponentScan`
Create a dedicated config class `AppConfig.java` inside `in.coderarmy`:

```java
package in.coderarmy;

import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;

@Configuration
@ComponentScan("in.coderarmy")
public class AppConfig {
}
```

- **`@Configuration`** tells Spring: *"This class holds container rules and setup instructions."*
- **`@ComponentScan("in.coderarmy")`** tells Spring: *"Scan `in.coderarmy` and every subpackage underneath it (for example `random/random2`), find every class marked `@Component`, and manage their Beans."*
  - *(Note: If you write bare `@ComponentScan` without a package string, Spring defaults to scanning the package where `AppConfig` itself sits and its subpackages—meaning any package outside `in.coderarmy`, such as an unrelated top-level `random` package, won't be scanned unless included in the base package.)*

### Step C: Boot `AnnotationConfigApplicationContext` in `Main.java`
In Spring Core, the IoC Container interface is **`ApplicationContext`**. Since we are using annotation-based setup, we instantiate **`AnnotationConfigApplicationContext`** and pass `AppConfig.class`:

```java
package in.coderarmy;

import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class Main {
    public static void main(String[] args) {
        ApplicationContext context =
                new AnnotationConfigApplicationContext(AppConfig.class);

        OrderService order = context.getBean(OrderService.class);
        order.placeOrder();

        PaymentService payment = context.getBean(PaymentService.class);
        payment.pay();
    }
}
```

Notice there is **zero `new OrderService()` or `new PaymentService()`** in `Main`! Calling `context.getBean(...)` pulls the pre-built Bean directly out of the IoC Container:

```text
Order Placed
Payment Done
```

If you remove `@Component` from `PaymentService`, `OrderService` still resolves, while `context.getBean(PaymentService.class)` throws:

```text
NoSuchBeanDefinitionException: No qualifying bean of type 'in.coderarmy.PaymentService' available
```

---

## 5. Wiring Dependencies With `@Autowired` (Constructor vs. Setter vs. Field Injection)

Now restore the dependency between `OrderService` and `PaymentService`—so `OrderService` calls `paymentService.pay()` inside `placeOrder()`, and let Spring wire the two Beans automatically.

Spring supports **all three** types of Dependency Injection using **`@Autowired`**:

### 1. Constructor Injection (Recommended)

```java
@Component
public class OrderService {

    private final PaymentService paymentService;

    @Autowired // Optional in modern Spring when there is only ONE constructor
    public OrderService(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    public void placeOrder() {
        paymentService.pay();
        System.out.println("Order Placed");
    }
}
```

Look closely at two neat details:
- In modern Spring, if a class has **only one constructor**, `@Autowired` is **optional**—Spring automatically calls that single constructor and injects the matching Bean! (If a class has multiple overloaded constructors, `@Autowired` tells Spring *which* constructor to use.)
- Even without `@Autowired`, running `Main` (`OrderService order = context.getBean(OrderService.class); order.placeOrder();`) prints:
  ```text
  Payment Done
  Order Placed
  ```

### 2. Setter Injection
Remove the constructor, generate a setter, and mark the setter with **`@Autowired`** (mandatory here—otherwise Spring creates the Bean using the default no-arg constructor and never calls your setter):

```java
@Component
public class OrderService {

    private PaymentService paymentService;

    @Autowired
    public void setPaymentService(PaymentService paymentService) {
        this.paymentService = paymentService;
    }
}
```

Wait—unlike Constructor Injection, Spring first instantiates both `PaymentService` and `OrderService` separately, and **then** invokes `setPaymentService(...)` to wire them together.

### 3. Field Injection
Put **`@Autowired`** directly on the field (again mandatory—no constructor or setter needed):

```java
@Component
public class OrderService {

    @Autowired
    private PaymentService paymentService;
}
```

IntelliJ immediately warns: **`Field injection is not recommended`**.

### Why Constructor Injection Is Strongly Recommended Over Field/Setter Injection

1. **Wired at birth:** Dependencies are guaranteed to be attached the exact moment the `OrderService` object is created—you never hold a half-initialized object.
2. **Allows `final` fields (immutability):** Java lets `private final PaymentService paymentService;` be initialized inside a constructor, preventing anything from reassigning it later. With `@Autowired` on a field (`private final` + `@Autowired`), Spring injects *after* object construction—which violates Java's `final` initialization rules!
3. **Standalone Unit Testing without Spring:**
   - With Constructor Injection, your unit test simply runs `new OrderService(fakePaymentService)`—zero Spring container required.
   - With private Field Injection (no constructor, no setter), how do you test `OrderService` outside Spring? Calling `new OrderService().placeOrder()` leaves `paymentService` as `null` and immediately throws a **`NullPointerException`**!

---

## 6. Inside `ApplicationContext`: The 7 Internal Startup Steps & `BeanDefinition`

Whenever `new AnnotationConfigApplicationContext(AppConfig.class)` runs, what happens behind the scenes?

```text
[1] Start AnnotationConfigApplicationContext(AppConfig.class)
       |
       v
[2] Read @Configuration (AppConfig)  --->  [3] Scan @ComponentScan("in.coderarmy")
                                                  |
                                                  v
[4] Discover @Component classes: PaymentService, OrderService
       |
       v
[5] Build BeanDefinitions (Metadata BEFORE instantiating objects)
       ├── paymentService : { class: PaymentService, deps: [] }
       └── orderService   : { class: OrderService,   deps: [PaymentService] }
       |
       v
[6] Instantiate & Wire Beans in Order
       ├── 1. Create PaymentService Bean
       └── 2. Create OrderService Bean <--- inject PaymentService
       |
       v
[7] Application Fetches & Runs Beans: context.getBean(OrderService.class).placeOrder()
```

1. **Step 1 — Start the IoC Container:** Spring boots `AnnotationConfigApplicationContext`.
2. **Step 2 — Read Configuration Class:** Spring reads `AppConfig.class` metadata via Reflection (`@Configuration`, `@ComponentScan`).
3. **Step 3 — Process `@ComponentScan`:** Spring walks `in.coderarmy` and all nested subpackages.
4. **Step 4 — Discover `@Component` Classes:** Spring identifies `PaymentService` and `OrderService`.
5. **Step 5 — Build `BeanDefinition` Registry (Before Any Object Exists!):**
   - Spring does **not** blindly run `new` the instant it sees a class!
   - First, it creates **`BeanDefinition`** metadata entries (backed by Spring's internal `BeanDefinition` interface) recording each Bean's **name** (e.g., `paymentService`, `orderService`), **class**, **scope**, and **dependency requirements** (`OrderService` needs `PaymentService`; `PaymentService` needs nothing).
   - *Why `BeanDefinition` first?* Because Spring must understand the full dependency graph and wiring plan across the entire project before instantiating objects in the right order.
6. **Step 6 — Instantiate & Wire Beans:**
   - Spring instantiates `PaymentService` first (zero dependencies).
   - Next it instantiates `OrderService` and passes the `PaymentService` Bean directly into `OrderService(paymentService)`.
7. **Step 7 — Application Uses Ready Beans:**
   - `context.getBean(OrderService.class)` hands your application a fully wired `OrderService` Bean.

And if you forget `@Component` on `PaymentService`, IntelliJ / Spring immediately flags the broken link during dependency resolution:
> *"Could not autowire. No beans of 'PaymentService' type found."* / *"expected at least 1 bean which qualifies as autowire candidate."*

---

## 7. Multiple Implementations of an Interface: Ambiguity, `@Primary` & `@Qualifier`

Just as we turned `NotificationService` into an interface in Lesson 1.4 to avoid tight coupling, let's organize `in.coderarmy.payment` properly:

1. Convert **`PaymentService`** into an **interface**:
   ```java
   package in.coderarmy.payment;

   public interface PaymentService {
       void pay();
   }
   ```
2. Create two concrete implementations:
   - **`CardPayment`** → prints `"Paying via Card"`
   - **`UpiPayment`** → prints `"Paying via UPI"`

Watch what happens depending on where `@Component` is placed:
- **Neither `CardPayment` nor `UpiPayment` has `@Component`:** Calling `OrderService(PaymentService)` fails with *"No qualifying bean of type PaymentService available"* (an interface alone cannot be instantiated, even if `@Component` were left on the interface).
- **Only `CardPayment` has `@Component`:** Spring sees `CardPayment is-a PaymentService` and injects `CardPayment` → prints `"Paying via Card"` then `"Order Placed"`. Swapping `@Component` solely onto `UpiPayment` switches output to `"Paying via UPI"`.
- **Both `CardPayment` and `UpiPayment` have `@Component`:** Spring creates *two* `PaymentService` Beans inside the container, gets confused when constructing `OrderService`, and crashes:

```text
NoUniqueBeanDefinitionException / NoSuchBeanDefinitionException:
No qualifying bean of type 'in.coderarmy.payment.PaymentService' available:
expected single matching bean but found 2: cardPayment, upiPayment
```

```text
BOTH IMPLEMENTATIONS HAVE @Component (Ambiguity Crash)
--------------------------------------------------------------------------
[ CardPayment ] (@Component) ---+
                                +--> OrderService(PaymentService p) --> CRASH!
[ UpiPayment  ] (@Component) ---+    (Expected 1 matching bean, found 2)

FIX 1: @Primary (Default Priority)       FIX 2: @Qualifier (Exact Bean Name)
----------------------------------       -------------------------------------
@Component @Primary UpiPayment           @Component @Qualifier("cp") CardPayment
@Component          CardPayment          @Component @Qualifier("up") UpiPayment
   └─ injects UpiPayment automatically      └─ OrderService(@Qualifier("cp") PaymentService p)
```

Spring gives us two clean ways to resolve this ambiguity:

### Solution 1: `@Primary` (Set the Default Winner)
Mark one implementation as preferred with **`@Primary`**:

```java
@Component
@Primary
public class UpiPayment implements PaymentService {
    @Override
    public void pay() {
        System.out.println("Paying via UPI");
    }
}
```

Whenever Spring finds multiple `PaymentService` candidates, it automatically chooses `UpiPayment` by default (`Paying via UPI` → `Order Placed`).

### Solution 2: `@Qualifier` (Pick a Specific Bean by Name)
Use **`@Qualifier`** to target an exact Bean explicitly—either using Spring's **default camelCase Bean name** (`CardPayment` → `"cardPayment"`, `UpiPayment` → `"upiPayment"`), or a custom name like `"cp"` and `"up"`:

```java
@Component
@Qualifier("cp")
public class CardPayment implements PaymentService {
    @Override
    public void pay() {
        System.out.println("Paying via Card");
    }
}
```

```java
@Component
@Qualifier("up")
public class UpiPayment implements PaymentService {
    @Override
    public void pay() {
        System.out.println("Paying via UPI");
    }
}
```

Now specify `@Qualifier` right where the dependency enters `OrderService` (on the constructor parameter, setter, or field):

```java
@Component
public class OrderService {

    private final PaymentService paymentService;

    public OrderService(@Qualifier("cp") PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    public void placeOrder() {
        paymentService.pay();
        System.out.println("Order Placed");
    }
}
```

Changing `@Qualifier("cp")` to `@Qualifier("up")` switches cleanly between Card and UPI without modifying either implementation.

---

## 8. Where `@Component` Hits Its Limits (Leading to `@Bean`)

At this point, it's tempting to think `@Component` can manage *every* class in a Java application. Let's look at **two real-world situations where `@Component` breaks down**:

### Limitation 1: Classes Requiring Primitive or Runtime Constructor Arguments (`User`)
Suppose you create a plain `User` class in `in.coderarmy`:

```java
public class User {
    private String name;
    private int age;

    public User(String name, int age) {
        this.name = name;
        this.age = age;
    }
    // getters & setters...
}
```

If you put **`@Component`** on `User`, IntelliJ / Spring immediately errors! Why? Spring can look up other Beans (like `PaymentService`) in the IoC Container—but it has no idea what arbitrary `String name` or `int age` value you want passed into `new User(name, age)`.

### Limitation 2: Third-Party Compiled Classes Inside External JARs (`CartService`)
Look inside **External Libraries** in IntelliJ (for example `JDK14Logger.class`), or imagine a second Maven project (`spring-core-demo-2` under `in.strykes`) containing a plain class `CartService` (`addToCart()`) packaged as a `.jar` and imported as a dependency—without Spring annotations.

External `.jar` files contain **compiled `.class` bytecode**, which is **read-only**:
- You **cannot open a `.class` file from an external JAR and add `@Component` above the class**.
- Even if a team ships a pure-Java library intentionally avoiding Spring annotations, your Spring app may still want Spring's IoC Container to manage an instance of `CartService` as a Bean!

In the next step of Spring Core (`@Bean` inside `@Configuration`), we'll see exactly how Spring lets you instantiate custom objects and third-party JAR classes explicitly and register them cleanly inside `ApplicationContext`.

---

## Key Takeaways

- **`spring-context`** brings Spring's IoC Container (**`ApplicationContext`** / `AnnotationConfigApplicationContext`) and **Beans** into plain Java projects without needing Spring Boot or Spring MVC yet.
- **Reflection & `Class<T>`:** Spring reads class metadata (fields, constructors, methods, annotations) dynamically to discover and wire Beans.
- **Startup Flow (`BeanDefinition` → Instantiation):** `@Configuration` + `@ComponentScan` locate `@Component` classes, build `BeanDefinition` blueprints first, then instantiate and wire dependencies in dependency order.
- **`@Autowired` & Injection Types:** Constructor Injection is strongly recommended over Setter/Field Injection (`@Autowired` is optional on a single constructor, enables `final` immutability, and avoids `NullPointerException` in unit tests).
- **`@Primary` vs. `@Qualifier`:** Resolve interface Bean ambiguity either with a default (`@Primary`) or exact Bean selection (`@Qualifier("cardPayment")` / custom names like `"cp"`, `"up"`).
- **`@Component` Boundaries:** POJOs needing primitive constructor values (`User(name, age)`) and read-only classes from external `.jar` libraries (`CartService`) cannot be registered with `@Component` alone.
