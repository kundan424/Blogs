---
title: "Dependency Injection & IoC"
slug: dependency-injection-and-inversion-of-control-core-java
subject: backend-distributed-systems
abstract: "Understand Dependency Injection (DI) and Inversion of Control (IoC) from scratch in plain Core Java before touching Spring—refactoring an OrderService and NotificationService example to eliminate tight coupling, satisfy SOLID (SRP & OCP), simplify unit testing with FakeEmailService, compare Constructor vs. Setter injection, and see how Spring's IoC Container and Beans automate object wiring."
tags:
  - spring-boot
  - spring-core
  - java
  - dependency-injection
  - ioc
  - solid-principles
  - unit-testing
  - beans
published: true
publishDate: Dec 07, 2026
updatedDate: Dec 07, 2026
readTime: 12m read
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
  lesson: "1.4"
---

# Dependency Injection & Inversion of Control (IoC)

We already know we can write Java applications—even console applications—using plain classes, objects, and OOP principles without touching Spring at all. So before writing a single `@Component` or `@Autowired` annotation, we have to ask a fundamental question:

> **Why do we even need Spring Core ideas like Dependency Injection (DI) and Inversion of Control (IoC) when plain Java already lets us write clean code?**

Notice we are not talking about Spring MVC or web endpoints today. These core ideas apply even to simple **console applications**. To appreciate how Spring solves the problem in the next lesson, let's first build a small plain-Java Maven project—with **zero** Spring dependencies—and feel the exact architectural pain ourselves.

---

## 1. Setting Up `core-demo` (Plain Maven, Zero Spring)

Create a fresh Maven project in IntelliJ IDEA:
- **Name / ArtifactId:** `core-demo`
- **Build System:** `Maven` (JDK 23, GroupId `in.coderarmy`, Version `1.0-SNAPSHOT`)
- **Sample code:** `Main.java` printing `"Hello"` to confirm the build runs cleanly, and an empty `pom.xml` with zero external libraries.

Let's model a simple real-world workflow: placing an order triggers sending a notification to the user.

---

## 2. Step 1: The Naive Java Implementation (`OrderService` + `EmailService`)

Create `EmailService.java`:

```java
package in.coderarmy;

public class EmailService {

    public void sendNotification() {
        System.out.println("Email Notification Sent");
    }
}
```

Now create `OrderService.java` with a `placeOrder()` method that prints `"Order Placed"` and immediately notifies the customer using `EmailService`:

```java
package in.coderarmy;

public class OrderService {

    public void placeOrder() {
        System.out.println("Order Placed");
        EmailService notification = new EmailService();
        notification.sendNotification();
    }
}
```

Finally, call it from `Main.java`:

```java
package in.coderarmy;

public class Main {
    public static void main(String[] args) {
        OrderService order = new OrderService();
        order.placeOrder();
    }
}
```

Running `Main` prints:

```text
Order Placed
Email Notification Sent
```

Everything works! Now pause and inspect the relationship between `OrderService` and `EmailService`.

Can `OrderService.placeOrder()` finish its job without `EmailService` existing? **No.** Before `placeOrder()` completes, it must construct an `EmailService` object and call `sendNotification()`. Therefore:

> **`OrderService` is dependent on `EmailService`—which makes `EmailService` a dependency of `OrderService`.**

*(This is the exact same word "dependency" we saw in Maven's `pom.xml`: there, external `.jar` libraries were dependencies of your project; here, one class is a dependency of another class.)*

---

## 3. The Hidden Bug in Our Design: Tight Coupling

So what is wrong with `OrderService` writing `new EmailService()`? **Tight Coupling.**

To feel the difference between **tight coupling** and **loose coupling**, imagine commuting from **Delhi to Chandigarh**:
- **Tightly coupled request:** *"I will travel from Delhi to Chandigarh only at this exact minute, on this exact bus number, run by this exact company, driven by this exact driver."* If anything changes, your entire plan breaks.
- **Loosely coupled request:** *"Get me from Delhi to Chandigarh."* Whether bus company A or B carries you shouldn't derail the trip.

Our `OrderService` just committed the same mistake in two ways:
1. It hardcoded a **concrete class** (`EmailService`), not an abstraction.
2. It **created its own dependency** directly (`new EmailService()`).

Suppose tomorrow your product adds **`SmsService`** and **`PopupNotificationService`**. To switch `OrderService` from email to SMS, you have to open `OrderService.java` and rewrite its code—violating good OOP design.

---

## 4. Refactoring Toward Interfaces (`NotificationService`)

In Java, good design says: **program to an interface, not a concrete class.**

Let's organize all notification types cleanly into a `notification` subpackage (`in.coderarmy.notification`) and define a common `NotificationService` interface:

```java
package in.coderarmy.notification;

public interface NotificationService {
    void sendNotification();
}
```

Now have all concrete services implement `NotificationService`:

```java
package in.coderarmy.notification;

public class EmailService implements NotificationService {
    @Override
    public void sendNotification() {
        System.out.println("Email Notification Sent");
    }
}
```

```java
package in.coderarmy.notification;

public class SmsService implements NotificationService {
    @Override
    public void sendNotification() {
        System.out.println("SMS Notification Sent");
    }
}
```

```java
package in.coderarmy.notification;

public class PopupNotificationService implements NotificationService {
    @Override
    public void sendNotification() {
        System.out.println("Popup Notification Sent");
    }
}
```

Inside `OrderService`, replace the variable type with the interface:

```java
NotificationService notification = new EmailService(); // or new SmsService(), new PopupNotificationService()
notification.sendNotification();
```

### Why Is Tight Coupling *Still* Not Solved?

Wait—look closely! Changing the variable type to `NotificationService` improved polymorphism, **yet tight coupling is still right there on that line!**

Notice the distinction: **creating an object is not the problem—*where* we create it is the problem.**

Inside `OrderService`, you are still instantiating `new EmailService()` concretely. That breaks **two SOLID design principles**:
1. **Single Responsibility Principle (SRP):** A class should have only one reason to change. `OrderService`'s job is managing orders (`placeOrder()`, `addOrder()`, `deleteOrder()`). Why is `OrderService` also acting like an object factory deciding *how* to construct notifications? Business logic classes should *use* dependencies, not build them.
2. **Open/Closed Principle (OCP):** Even with `NotificationService`, switching from `EmailService` to `SmsService` **still forces you to modify `OrderService.java`**.

Notice also: having dependencies is **completely normal**! In a real codebase with hundreds or thousands of classes (or even a tree where `Service A → Service B → Service C`, before splitting huge systems into microservices), classes *must* depend on other classes. What hurts maintainability is **every class instantiating its own dependencies internally**.

```text
BEFORE (Tight Coupling inside OrderService)
--------------------------------------------------------------------
OrderService
   └─ creates directly: new EmailService()
         └─ locked to EmailService (breaks SRP & OCP; tests send real emails)

AFTER (Dependency Injection via Interface)
--------------------------------------------------------------------
Main / IoC Container (Assembler)
   └─ creates chosen implementation (EmailService / SmsService / Popup / FakeEmail)
   └─ injects into: OrderService(NotificationService notification)
                         └─ delegates via interface: notification.sendNotification()
```

---

## 5. Step 2: Solving It With Dependency Injection (DI)

Let's ask cleanly: if `OrderService` refuses to write `new EmailService()`, how does it still call `notification.sendNotification()` without hitting a `NullPointerException`?

**Someone outside `OrderService` must create the `NotificationService` object and pass ("inject") it in!**

Keep `NotificationService` as an instance field on `OrderService` and ask for it via the constructor:

```java
package in.coderarmy;

import in.coderarmy.notification.NotificationService;

public class OrderService {

    private NotificationService notification;

    public OrderService(NotificationService notification) {
        this.notification = notification;
    }

    public void placeOrder() {
        System.out.println("Order Placed");
        notification.sendNotification();
    }
}
```

Now look at `Main.java`, which creates the concrete notification object and passes it into `OrderService`:

```java
package in.coderarmy;

import in.coderarmy.notification.EmailService;
import in.coderarmy.notification.NotificationService;
import in.coderarmy.notification.SmsService;

public class Main {
    public static void main(String[] args) {
        NotificationService notification = new SmsService(); // or new EmailService(), PopupNotificationService
        OrderService order = new OrderService(notification);
        order.placeOrder();
    }
}
```

Look at what just happened:
- `OrderService` **no longer knows or cares** whether it received `EmailService`, `SmsService`, or `PopupNotificationService`—any `NotificationService` implementation works automatically.
- **SRP satisfied:** `OrderService` only handles order logic; it delegates notifications to whatever `NotificationService` it was given.
- **OCP satisfied:** Switching from email to SMS to popup touches **zero lines** inside `OrderService.java`.

This gives us the textbook principle behind **Dependency Injection**:

> **"Don't create your own dependency—get your dependency."**  
> *"A class should ask for what it needs, and not build everything itself."*

And notice: **Dependency Injection is NOT a Spring feature!** We just implemented clean Dependency Injection in 100% pure Java without adding Spring to `pom.xml`. Spring simply automates this pattern at scale.

---

## 6. How Dependency Injection Makes Unit Testing Effortless (`FakeEmailService`)

Beyond clean architecture, DI delivers an immediate practical win in **unit testing** (for tests we write inside `src/test/java/OrderServiceTest.java`).

Suppose you only want to test whether `OrderService.placeOrder()` runs its business logic correctly:
- **Without DI (`new EmailService()` hardcoded inside `OrderService`):** Every time your test suite runs `placeOrder()`, the real `EmailService` fires and sends an actual email—wasting API quota and money!
- **With DI:** Create a lightweight test double implementing `NotificationService`:

```java
package in.coderarmy.notification;

public class FakeEmailService implements NotificationService {
    @Override
    public void sendNotification() {
        System.out.println("Dummy Email Sent");
    }
}
```

Pass `new FakeEmailService()` into `OrderService`:

```java
NotificationService notification = new FakeEmailService();
OrderService order = new OrderService(notification);
order.placeOrder();
```

Console output:

```text
Order Placed
Dummy Email Sent
```

Because a parent interface reference (`NotificationService`) can hold any child implementation (`FakeEmailService`), `OrderService` runs its entire order workflow without touching real external email servers—and without changing a single line of `OrderService.java`!

---

## 7. Types of Dependency Injection in Java

There are three ways dependencies get injected into a class:

### 1. Constructor Injection
Passing dependencies through the class constructor (what we wrote above):

```java
public OrderService(NotificationService notification) {
    this.notification = notification;
}
```

### 2. Setter Injection
Adding a default constructor plus a public setter method (`setNotification`), so the caller creates `new OrderService()` first and injects `NotificationService` afterward:

```java
package in.coderarmy;

import in.coderarmy.notification.NotificationService;

public class OrderService {

    private NotificationService notification;

    public OrderService() {}

    public OrderService(NotificationService notification) {
        this.notification = notification;
    }

    public void setNotification(NotificationService notification) {
        this.notification = notification;
    }

    public void placeOrder() {
        System.out.println("Order Placed");
        notification.sendNotification();
    }
}
```

Usage in `Main`:

```java
OrderService order = new OrderService();
order.setNotification(new EmailService());
order.placeOrder();
```

### 3. Field Injection *(Requires a Framework Like Spring)*
Injecting directly onto the private field without constructors or setters. Plain Java without reflection frameworks cannot cleanly populate private fields from outside automatically—so we unpack Field Injection once we introduce Spring Framework in the next lesson.

---

## 8. Inversion of Control (IoC): Visualizing Why Control Flips

Developers frequently use **IoC (Inversion of Control)** and **DI (Dependency Injection)** interchangeably. They are closely linked, yet they describe two different levels of the same idea:

- **Inversion of Control (IoC)** is the **design principle / architectural idea** (flipping who controls dependency creation).
- **Dependency Injection (DI)** is the **concrete technique / approach** used to achieve IoC.

Trace the **direction of control** before and after DI:

1. **Before DI (Initial Design):**
   - `Main` creates `OrderService`.
   - **`OrderService` creates `EmailService`**.
   - Control over instantiating `EmailService` lives **inside** `OrderService` (`OrderService → EmailService`).
2. **After DI:**
   - `Main` creates `EmailService`.
   - `Main` creates `OrderService`.
   - **`Main` provides `EmailService` into `OrderService`**.
   - Control over creating the dependency has **flipped from inside `OrderService` to outside `OrderService`**!

That flip—moving object creation and wiring *out* of business classes into an external coordinator—is literally **Inversion of Control**.

```text
1. INITIAL DESIGN (Control Inside)       2. MANUAL DI (Control Inverted)        3. SPRING IoC CONTAINER
----------------------------------       -------------------------------        -----------------------
          [ Main.java ]                           [ Main.java ]                 [ Spring IoC Container ]
                |                             (creates both & wires)            1. Creates Objects (Beans)
             creates                             /              \               2. Manages Lifecycle
                v                               v                v              3. Wires Dependencies
        [ OrderService ]                 [ EmailService ] -> [ OrderService ]           |
                |                          (provides dependency from outside)     +-----+-----+
        creates internally                                                        v           v
                v                                                              (Bean)       (Bean)
        [ EmailService ]                                                    EmailService -> OrderService
```

---

## 9. Enter Spring's IoC Container (And What "Beans" Mean)

Look at `Main.java` in our plain-Java DI solution. It already feels much cleaner inside `OrderService`—**but notice a new problem creeping into `Main.java`**:
- With one `OrderService` and one `EmailService`, wiring inside `Main` takes two lines.
- Imagine a real application with `OrderService`, `UserService`, `PaymentService`, repositories, security filters, and dozens more classes. `Main.java` quickly turns into a giant tangle of manual `new` statements and `.set...()` wiring!

This is the exact moment **Spring Framework** steps in with its **Spring IoC Container**.

Think of what `Main.java` was acting as manually—a container holding and assembling objects. Spring's **IoC Container** replaces all that manual plumbing in `Main` and automates **three core jobs**:
1. **Create objects** automatically.
2. **Manage object lifecycles** (when objects are created and destroyed).
3. **Connect / wire objects together** (satisfying every dependency cleanly).

Once Spring's IoC Container manages your application, the manual `new` keyword disappears from roughly **90%+ of your application wiring**.

### Objects vs. Spring Beans
In plain Java, instances created with `new` are called **Objects**. When the **Spring IoC Container** creates, manages, and wires those instances inside the container, Spring calls them **Beans**:

> **Every Bean is a Java Object—but not every Object is a Bean.** Only objects managed by the Spring IoC Container are Beans.

In the next lesson, we will replace our manual `Main.java` wiring with the real **Spring IoC Container** and see how Spring creates Beans and injects dependencies automatically.

---

## Key Takeaways

- **Tight Coupling hurts SOLID design:** Hardcoding `new EmailService()` inside `OrderService` breaks both the **Single Responsibility Principle (SRP)** (mixing order logic with object creation) and the **Open/Closed Principle (OCP)** (requiring edits to `OrderService` whenever notification channels change).
- **Dependency Injection (DI):** *"Don't create your own dependency—ask for it."* Pass dependencies in from outside via **Constructor Injection** or **Setter Injection** using an interface (`NotificationService`).
- **Testable by Design:** With DI, swapping `EmailService` for `FakeEmailService` prevents unit tests from firing real emails without changing `OrderService`.
- **IoC vs. DI:** **Inversion of Control (IoC)** is the principle of moving creation/wiring control *outside* business classes; **DI** is the technique used to achieve it.
- **Spring IoC Container & Beans:** Spring automates object creation, lifecycle management, and dependency wiring so `Main` doesn't become manual glue—and calls those container-managed objects **Beans**.
