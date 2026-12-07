---
title: "Inversion of Control (IoC), Spring Beans & @Autowired Proven with hashCode()"
slug: spring-boot-ioc-container-beans-autowiring-hashcode-proof
subject: backend-distributed-systems
abstract: "A step-by-step hands-on proof of Spring Boot Inversion of Control (IoC), Bean creation, and @Autowired Dependency Injection using StudentController, StudentService, and Student: why classes without annotations are ignored at startup, how @RestController/@Component/@Service register Beans in the IoC Container, proving with Object.hashCode() in Postman that @Autowired injects the exact startup Bean instance, and why IoC saves memory at millions of API hits."
tags:
  - spring-boot
  - spring-boot-3
  - spring-core
  - ioc
  - beans
  - autowired
  - dependency-injection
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
  module: "sb-mod-03"
  moduleName: "Inversion of Control (IoC) & Dependency Injection (DI)"
  lesson: "3.2"
---

# Inversion of Control (IoC), Spring Beans & `@Autowired` Proven with `hashCode()`

In this tutorial, we examine one of the most fundamental and frequently asked interview topics in Spring Boot—**Inversion of Control (IoC)**—using a concrete proof you can verify yourself in IntelliJ IDEA and Postman.

We will cover four parts:
1. **Basics of IoC** (the theory behind object creation and Beans)
2. **Creating Beans** in IntelliJ IDEA (`StudentController`, `Student`, `StudentService`)
3. **Autowiring (`@Autowired`) in Action**—proving with `hashCode()` that Spring reuses the exact same Bean instance
4. **Why IoC Matters in Production** (and how the same explanation answers four classic interview questions)

---

## 1. What Is Inversion of Control (IoC)?

Because the entire Spring Framework is built on top of **Inversion of Control (IoC)**, interviewers ask *"What is IoC?"* almost universally to check whether your Spring Boot fundamentals are solid.

**Inversion of Control (IoC)** means that **Spring Boot creates and manages objects on your behalf in the form of Beans**, removing the need to manually instantiate classes with the `new` keyword every time you use them:

- **Without IoC:** The developer owns object creation—writing `Student student = new Student();` repeatedly whenever an object is needed.
- **With IoC:** Object creation responsibility shifts from the developer to Spring Boot. You tell Spring **once** which classes it should manage, and Spring creates their instances as **Beans** inside an internal **IoC Container**.
- **Using the Beans later:** Whenever another class needs one of those objects, you simply declare a field and annotate it with **`@Autowired`**. Spring picks the existing Bean from the IoC Container and injects it into that field automatically—no `= new ...` required.

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        SPRING IoC CONTAINER                          │
│                                                                      │
│   ┌───────────────────────┐   ┌─────────────────┐   ┌─────────────┐  │
│   │  StudentController    │   │ StudentService  │   │   Student   │  │
│   │  (@RestController)    │   │ (@Service)      │   │ (@Component)│  │
│   └───────────┬───────────┘   └────────┬────────┘   └──────▲──────┘  │
│               │ @Autowired             │ @Autowired        │         │
│               └──────────►─────────────┴──────────►────────┘         │
│                     Same managed Bean instance reused                │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Setting Up the Proof: `StudentController`, `Student`, and `StudentService`

Create a fresh Spring Boot web application with three simple classes: **`StudentController`**, **`Student`**, and **`StudentService`**.

Inside each class's no-argument constructor, print a message **along with `this.hashCode()`** (an integer representing that object's identity/address in memory) so we can see the exact moment an object is constructed and verify its identity later:

```java
public class Student {

    public Student() {
        System.out.println("Student Bean created with hashCode: " + this.hashCode());
    }
}
```

```java
public class StudentService {

    public StudentService() {
        System.out.println("StudentService Bean created with hashCode: " + this.hashCode());
    }
}
```

```java
public class StudentController {

    public StudentController() {
        System.out.println("StudentController Bean created with hashCode: " + this.hashCode());
    }
}
```

### Run 1: Without Any Spring Annotations

Run the Spring Boot application now and inspect the console output.

**What happens?**
The application starts, **but none of the three constructor `System.out.println(...)` messages appear in the logs!**

**Why?**
Although creating objects is Spring Boot's job under IoC, Spring does **not** blindly instantiate every plain Java class in your repository. You still have to **tell Spring Boot which classes need Beans created inside the IoC Container**.

---

## 3. Registering Beans (`@RestController`, `@Component`, `@Service`)

To tell Spring Boot to instantiate and manage all three classes inside the IoC Container, add stereotype annotations to each class:

- **`@RestController`** on `StudentController`
- **`@Component`** on `Student`
- **`@Service`** on `StudentService`

```java
@Component
public class Student {
    public Student() {
        System.out.println("Student Bean created with hashCode: " + this.hashCode());
    }
}
```

```java
@Service
public class StudentService {
    public StudentService() {
        System.out.println("StudentService Bean created with hashCode: " + this.hashCode());
    }
}
```

```java
@RestController
public class StudentController {
    public StudentController() {
        System.out.println("StudentController Bean created with hashCode: " + this.hashCode());
    }
}
```

Each of `@RestController`, `@Service`, and `@Component` carries its own architectural role (web controller vs. service layer vs. generic component), **but all three share one common core behavior**: they instruct Spring Boot to instantiate that class and register it as a **Spring Bean** in the IoC Container.

### Run 2: Startup Output With Annotations

Re-run the project now—even though we still haven't created any fields, endpoints, or `new` calls anywhere:

```text
Student Bean created with hashCode: 1624912973
StudentService Bean created with hashCode: 841203519
StudentController Bean created with hashCode: 1945032110
```

Simply because the three classes are annotated, Spring Boot automatically invoked all three constructors during startup, created their instances, and stored them inside the IoC Container!

---

## 4. Autowiring Example & Proving Object Reuse with `hashCode()`

Now let us wire `Student` → `StudentService` → `StudentController` together without ever writing `new Student()` or `new StudentService()`, and verify whether the object returned by our API is **literally the same instance** created at startup.

### Step 1: Autowire `Student` Inside `StudentService`

Inside `StudentService`, declare a `Student` field annotated with **`@Autowired`** and expose `getStudent()`:

```java
@Service
public class StudentService {

    @Autowired
    private Student student;

    public StudentService() {
        System.out.println("StudentService Bean created with hashCode: " + this.hashCode());
    }

    public Student getStudent() {
        return student;
    }
}
```

`@Autowired` instructs Spring Boot: *"Find the existing `Student` Bean inside the IoC Container and inject it into this `student` field."*

### Step 2: Autowire `StudentService` Inside `StudentController` and Return `hashCode()`

Inside `StudentController`, inject `StudentService` via `@Autowired`, call `studentService.getStudent()` inside a `GET /student` endpoint, and return `s1.hashCode()`:

```java
@RestController
public class StudentController {

    @Autowired
    private StudentService studentService;

    public StudentController() {
        System.out.println("StudentController Bean created with hashCode: " + this.hashCode());
    }

    @GetMapping("/student")
    public int getStudentAddress() {
        Student s1 = studentService.getStudent();
        return s1.hashCode();
    }
}
```

### Step 3: Restart & Test in Postman

Restart the Spring Boot application (note: because Beans live for the lifetime of a running application process, restarting creates fresh Beans with new hash codes; if you write both the annotations and `@Autowired` code up front, a single startup creates and wires everything together):

1. Check the startup console log and note the hash code printed by `Student`'s constructor—for example, `1624912973` (ending in **`973`**).
2. Open **Postman** and call:
   ```http
   GET http://localhost:8080/student
   ```
3. **Result:** Postman returns **`1624912973`**—the **exact same hash code** printed when `Student` was constructed at startup!

:::callout{type="tip" title="What the Matching Hash Code Proves"}
Returning the identical hash code (`1624912973`) proves conclusively that `StudentService` and `StudentController` did **not** allocate a new `Student` per request. Spring constructed **one** `Student` Bean inside the IoC Container at startup and injected that exact shared reference via `@Autowired`.
:::

---

## 5. Production Benefit of IoC & Interview Takeaway

### Why IoC Is a Game Changer Under Load

Think about what would happen **without** Beans and the IoC Container:
- Every incoming `GET /student` API request would have to run `new StudentService()` and `new Student()`.
- If your production backend handles **millions of API hits per day**, the JVM would churn through millions of duplicate service/helper objects in memory.
- With **IoC and Spring Beans**, Spring instantiates those stateless Beans once, keeps them in the IoC Container, and reuses the same instances across every single request cleanly.

### 4 Interview Questions, 1 Core Answer

In Java / Spring Boot interviews, the exact same mechanism is often asked under four different labels:

1. ***"What is Inversion of Control (IoC)?"***
2. ***"Why are Beans used in Spring Boot?"***
3. ***"What is Autowiring (`@Autowired`)?"***
4. ***"What is Dependency Injection?"***

No matter which wording an interviewer uses, walk through this exact lifecycle:
- Instead of the developer manually instantiating classes with `new`, Spring Boot creates managed **Beans** once inside its **IoC Container** for annotated classes (`@Component`, `@Service`, `@RestController`).
- Spring injects those existing Bean instances wherever required (for instance via `@Autowired` / constructor injection), reusing objects efficiently instead of creating new instances on every API call.

---

## 6. Authoritative References & Further Reading

1. [Spring Framework Reference — IoC Container & Bean Overview](https://docs.spring.io/spring-framework/reference/core/beans/basics.html)
2. [Spring Framework Reference — Using `@Autowired`](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired.html)
3. [Spring Framework Reference — Stereotype Annotations (`@Component`, `@Service`, `@Controller`)](https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html#beans-stereotype-annotations)
