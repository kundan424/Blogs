---
title: "Spring Bean Scopes Explained: Singleton vs. Prototype with Eager & Lazy Lifecycle"
slug: spring-boot-bean-scopes-singleton-and-prototype
subject: backend-distributed-systems
abstract: "Hands-on deep dive into Spring Bean Scopes (singleton and prototype) proven via constructor logs and Postman hashCodes—covering default eager singleton reuse, container restart behavior, why prototype Student with a singleton controller creates 3 beans at startup, and what happens when both controller and dependency use @Scope(\"prototype\")."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - beans
  - bean-scope
  - singleton
  - prototype
  - interview-guide
published: true
publishDate: Dec 15, 2026
updatedDate: Dec 15, 2026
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
  lesson: "2.18"
---

> [!NOTE]
> This lesson covers **Spring Bean Scopes (`singleton` and `prototype`)**—answering three classic interview questions: **when** a Spring bean is created, **how long** it stays alive, and **whether** Spring creates a new instance every time or reuses the same one. *(Web-aware `request` and `session` scopes are covered in the follow-up lesson.)*

## What Is a Bean Scope?

A **bean scope** defines a bean's **lifecycle** inside the Spring IoC container:
1. **When** the instance gets created (at application startup vs. only when requested).
2. **How long** that instance stays alive.
3. **Whether** each injection/request receives a brand-new instance or reuses the exact same shared instance.

To specify a scope explicitly on any bean class, you add `@Scope("singleton")`, `@Scope("prototype")`, `@Scope("request")`, etc. When you omit `@Scope`, Spring defaults to **`singleton`**.

---

## 1. Singleton Scope (`@Scope("singleton")` — Default)

In **singleton** scope, Spring creates **a single instance** of the bean at **application startup** and shares that exact instance across the entire IoC container. No matter how many times you autowire it, every injection receives the same object.

### Project Setup: `Student` and `StudentController`

Create a `Student` component whose constructor prints its `hashCode()` (memory address) whenever Spring instantiates it, and a `StudentController` that autowires **three** `Student` references and exposes `/student1`, `/student2`, and `/student3` endpoints returning their hash codes:

```java
import org.springframework.stereotype.Component;

@Component
public class Student {

    public Student() {
        System.out.println("Student bean created: " + this.hashCode());
    }
}
```

```java
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StudentController {

    @Autowired
    private Student student1;

    @Autowired
    private Student student2;

    @Autowired
    private Student student3;

    @GetMapping("/student1")
    public int getStudent1() {
        return student1.hashCode();
    }

    @GetMapping("/student2")
    public int getStudent2() {
        return student2.hashCode();
    }

    @GetMapping("/student3")
    public int getStudent3() {
        return student3.hashCode();
    }
}
```

Notice we did not add `@Scope` on `Student`—so Spring Boot automatically treats it as **`singleton`**.

### Eager Initialization at Startup (and HashCode Proof)

Before you run the application, no `Student` bean exists. As soon as you start the Spring Boot app, the constructor executes immediately during startup—which is called **Eager Initialization** *(in contrast to **Lazy Initialization**, where a bean is created only when requested)*.

In the console logs at startup:

```text
Student bean created: 14634...
```

Now hit all three endpoints in Postman:
- `GET /student1` → **`14634...`**
- `GET /student2` → **`14634...`**
- `GET /student3` → **`14634...`**

All three endpoints return the **exact same hash code** (`14634...`). Spring created **one** `Student` bean inside the IoC container at startup and injected that same reused instance into `student1`, `student2`, and `student3`.

![Singleton Bean Lifecycle: Eager Startup and Container-Wide Reuse](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_singleton-bean-lifecycle.svg)

### What Happens When You Restart the Application?

Stop and rerun the project. Look at the startup console and Postman responses now:
- Startup log prints a **new** address (for example, `193...`).
- `GET /student1`, `GET /student2`, and `GET /student3` all return **`193...`**.

> [!IMPORTANT]
> **"Singleton" does NOT mean the class can never have a new bean across restarts.** Stopping the app destroys the old `14634...` bean; starting it again creates a new bean (`193...`). Singleton means **while that application instance is running**, no matter how many times you `@Autowired` it, Spring keeps reusing that single bean instance.

---

## 2. Prototype Scope (`@Scope("prototype")`)

In **prototype** scope, **a brand-new instance is created each time the bean is requested**. Instead of sharing one container-wide bean, every injection or request triggers a new object.

### Experiment A: `Student` as `prototype` + `StudentController` as Default `singleton`

Change `Student` to `@Scope("prototype")`, and also add a constructor inside `StudentController` so we can watch **when** Spring instantiates the controller itself:

```java
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

@Component
@Scope("prototype")
public class Student {

    public Student() {
        System.out.println("Student bean created: " + this.hashCode());
    }
}
```

```java
@RestController
public class StudentController {

    @Autowired
    private Student student1;

    @Autowired
    private Student student2;

    @Autowired
    private Student student3;

    public StudentController() {
        System.out.println("StudentController bean: " + this.hashCode());
    }
    // /student1, /student2, /student3 endpoints...
}
```

When you rerun the project, **four** lines print immediately at startup:

```text
StudentController bean: ...
Student bean created: 1134...
Student bean created: 196...
Student bean created: 979...
```

### Behind the Scenes: How Spring Boot Scans and Wires This

Why did `Student` print **three** times at startup even though we switched it to `prototype`? Trace Spring Boot's startup scan step by step:

1. Spring Boot scans the project for bean-creating annotations (`@Component`, `@RestController`, etc.). Notice `@RestController` registers a bean just like `@Component`.
2. It encounters `StudentController` first. Because `StudentController` has **no `@Scope`**, it defaults to **`singleton`**—so Spring **eagerly** calls `StudentController()` right at startup.
3. While constructing and wiring `StudentController`, Spring sees **three `@Autowired` `Student` references** (`student1`, `student2`, `student3`). Because `StudentController` requests the `Student` bean **three times**, Spring creates **three separate `Student` instances** (`1134...`, `196...`, `979...`) since `Student` is `prototype`.
4. When Spring continues scanning and reaches the `Student` class (`@Component` + `@Scope("prototype")`), it sees the prototype scope and does **not** eagerly create an extra 4th bean.

Now test in Postman:
- `GET /student1` → **`1134...`**
- `GET /student2` → **`196...`**
- `GET /student3` → **`979...`**

![Prototype Student Bean Wired into Eager Singleton Controller](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_prototype-bean-eager-controller.svg)

Notice that hitting `/student1` again still returns `1134...`, because `StudentController` itself is still a singleton wired once at startup!

---

## 3. Experiment B: Making BOTH Controller and `Student` `prototype`

Now add `@Scope("prototype")` to `StudentController` as well:

```java
@RestController
@Scope("prototype")
public class StudentController {
    // @Autowired student1, student2, student3 + constructor + endpoints
}
```

### What Happens on Startup Now?

Start the project and inspect the console: **nothing is printed!** Zero constructors ran—neither `StudentController` nor `Student` was created.

Why? Apply the exact same scan rules:
1. Spring scans `StudentController`, sees `@Scope("prototype")`, and uses **Lazy Initialization**. Because nothing has requested `StudentController` yet (nobody autowired it anywhere), Spring skips creating it.
2. Since `StudentController` is not being created, Spring **never enters it to wire its three `@Autowired` `Student` fields**.
3. Spring scans `Student`, sees `@Scope("prototype")` with no active request, and skips creating it too. Result: **zero beans created at startup**.

### How Beans Get Triggered on API Hits

There are two ways to trigger lazy/prototype beans: autowire them inside an eager bean, or **call an API endpoint** on the controller. Watch what happens in Postman:

1. **First request — `GET /student1`:**
   - Routing an HTTP request into `@RestController` internally **requests** `StudentController`.
   - Spring creates **`StudentController` #1**, sees its three `@Autowired` `Student` fields, and creates **3 fresh `Student` beans** (`student1` gets **`418...`**).
   - Console logs all 4 constructors, and `/student1` returns **`418...`** without errors.

2. **Second request — `GET /student2`:**
   - Because `StudentController` is **also `prototype`**, hitting `/student2` requests the controller again!
   - Spring creates a **brand-new `StudentController` #2**, which triggers **3 more brand-new `Student` beans** (`student2` now gets a new address **`348...`** rather than the previous run's `student2`).
   - Console logs another 4 constructors!

![Both Controller and Student as Prototype: Lazy Startup and Per-Request Instantiation](/images/content/backend-distributed-systems/spring-boot/backend-distributed-systems_spring-boot_prototype-controller-and-bean.svg)

---

## Singleton vs. Prototype: Summary & Memory Tradeoff

| Feature | `@Scope("singleton")` *(Default)* | `@Scope("prototype")` |
| :--- | :--- | :--- |
| **Initialization Timing** | **Eager** (at application startup) | **Lazy** (only when requested / injected) |
| **Instances Created** | **1 instance** per IoC container run, reused everywhere | **New instance** every single time the bean is requested |
| **On App Restart** | Old bean destroyed; 1 fresh singleton created | Still 0 until requested |
| **Memory Impact** | Low—single shared instance in memory | High if overused—allocates new objects on every request/hit |

> [!CAUTION]
> Be careful before marking controllers or heavily used classes as `@Scope("prototype")`: **every single HTTP API hit** allocates a brand-new controller plus brand-new instances of all its prototype dependencies, consuming far more memory. That is why Spring defaults every bean to **`singleton`** so one instance can be safely reused across the container.
