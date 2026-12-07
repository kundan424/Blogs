---
title: "Understanding Spring Boot and its Starters"
slug: spring-boot-understanding-spring-boot-and-starters
subject: backend-distributed-systems
abstract: "A complete walkthrough of Spring Boot Starter Dependencies for interviews and daily development: how starters cluster multiple compatible libraries inside pom.xml, top examples (spring-boot-starter-web, spring-boot-starter-test, spring-boot-starter-data-jpa), inspecting dependencies with mvn dependency:tree, and dissecting all 5 child dependencies inside spring-boot-starter-web (SpringApplication, ObjectMapper, Tomcat, @RestController, and DispatcherServlet)."
tags:
  - spring-boot
  - spring-boot-3
  - starters
  - maven
  - dependency-management
  - interview-guide
  - architecture
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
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
  lesson: "2.12"
---

# Understanding Spring Boot and its Starters

One of the flagship features Spring Boot introduced to make Java developers' lives dramatically easier is **Starter Dependencies**. Instead of hunting down compatible library versions manually inside `pom.xml`, Spring Boot packages ready-to-use clusters of tested dependencies for every capability.

In this guide, we cover:
1. **Basics of Starter Dependencies** (what they are and what problem they solved)
2. **Core Examples in `pom.xml`** (`spring-boot-starter-web`, `spring-boot-starter-test`, `spring-boot-starter-data-jpa`)
3. **Deep Dive Into `spring-boot-starter-web`** (all 5 child dependencies, their JARs, and the key classes each brings—verified via Maven's Dependency Tree)

---

## 1. What Are Spring Boot Starter Dependencies?

![Spring Boot Starter Dependencies Overview](/images/content/backend-distributed-systems/spring-boot/starter-dependencies-overview.jpg)

Three core principles define **Starter Dependencies**:

1. **Helpful in dependency management inside `pom.xml`:**
   Real-world backend projects require dozens of external libraries in `pom.xml`. Starter dependencies play a central role in organizing and managing those dependencies cleanly.
2. **Multiple dependencies are clustered into one starter dependency:**
   Spring Boot groups many individual libraries together under a single starter coordinate. Instead of adding ten separate `<dependency>` blocks manually, you add **one starter** and everything works together immediately.
3. **All dependencies inside a starter dependency are compatible with each other:**
   Every Java library carries a specific version. Before Spring Boot starters, adding libraries manually meant researching and verifying version compatibility across Spring Core, Jackson, Tomcat, Servlet APIs, and logging—a tedious, error-prone job where picking one mismatched version broke runtime behavior. A starter automatically pulls **pre-tested, mutually compatible versions** aligned to your Spring Boot parent BOM.

---

## 2. Three Essential Starter Examples for Interviews

Open `pom.xml` in a typical Spring Boot project in IntelliJ IDEA and you will commonly see three foundational starters:

```xml
<dependencies>
    <!-- 1. Web APIs, JSON serialization & embedded Tomcat -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>

    <!-- 2. Unit & integration testing (JUnit, Mockito, AssertJ) -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>

    <!-- 3. Relational DB persistence via JPA & Hibernate -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
</dependencies>
```

When an interviewer asks *"What are Spring Boot starters?"*, naming these three concretely makes your answer stand out:
- **`spring-boot-starter-web`**: supplies all the core web, JSON, server, and MVC classes required to start and serve a Spring Boot web application.
- **`spring-boot-starter-test`**: brings JUnit and testing utilities for writing test cases cleanly.
- **`spring-boot-starter-data-jpa`**: brings Spring Data JPA and Hibernate support for relational database persistence.

---

## 3. Deep Dive Inside `spring-boot-starter-web`

Adding just **one** dependency—`spring-boot-starter-web`—quietly pulls in a whole tree of libraries.

You can inspect that exact tree in two ways:
- In **IntelliJ IDEA**: expand **`spring-boot-starter-web`** in the **Dependencies / Dependency Analyzer** view.
- From the **terminal**: run Maven's dependency tree command:
  ```bash
  mvn dependency:tree
  ```

When you expand `spring-boot-starter-web`, you see **five child dependencies** clustered directly inside it (notice that a starter dependency can even contain *another* starter dependency inside it!):

1. **`spring-boot-starter`** *(nested starter!)*
2. **`spring-boot-starter-json`** *(nested starter!)*
3. **`spring-boot-starter-tomcat`** *(nested starter!)*
4. **`spring-web`**
5. **`spring-webmvc`**

![spring-boot-starter-web Dependency Cluster Diagram](/images/content/backend-distributed-systems/spring-boot/spring-boot-starter-web-anatomy.jpg)

Let us trace **one critical class from each of those five child dependencies** to see just how much power one `<dependency>` block gives your application:

| Child Dependency Inside `spring-boot-starter-web` | Underlying JAR Example | Key Class / Annotation Provided | Role in Your Spring Boot App |
| :--- | :--- | :--- | :--- |
| **`spring-boot-starter`** | `spring-boot-3.4.2.jar` | **`SpringApplication.class`** | Core bootstrap class (`SpringApplication.run(...)`) that starts the Spring container and application. |
| **`spring-boot-starter-json`** | `jackson-databind-2.18.2.jar` | **`ObjectMapper.class`** | Serializes Java objects into JSON and deserializes incoming JSON payloads into Java objects. |
| **`spring-boot-starter-tomcat`** | `tomcat-embed-core-10.1.34.jar` | **`Tomcat.class`** | Embedded Apache Tomcat servlet container (default web server that runs your app without an external WAR deployment). |
| **`spring-web`** | `spring-web-6.2.2.jar` | **`@RestController` (`RestController.class`)** | Web annotation used on controller classes to define REST API endpoints. |
| **`spring-webmvc`** | `spring-webmvc` | **`DispatcherServlet.class`** | The **Front Controller** servlet where every incoming HTTP request lands first before routing to controllers. |

Think about what would happen without `spring-boot-starter-web`: you would have to manually add Spring Boot core, Jackson Databind, Tomcat Embed Core, Spring Web, and Spring WebMVC—and carefully verify that Jackson `2.18.x`, Tomcat `10.1.x`, and Spring `6.2.x` all work together cleanly!

---

## 4. Interview Takeaway

You do **not** need to memorize every single JAR filename or minor patch number (`3.4.2`, `2.18.2`, `10.1.34`, `6.2.2`). In interviews, remembering **two things** is plenty:
1. **Why starters exist:** They manage `pom.xml` dependencies cleanly by clustering multiple libraries into a single starter coordinate with guaranteed version compatibility.
2. **Concrete proof:** Cite `spring-boot-starter-web`, `spring-boot-starter-test`, and `spring-boot-starter-data-jpa`, and walk through how **`spring-boot-starter-web`** bundles **`spring-boot-starter`** (`SpringApplication`), **`spring-boot-starter-json`** (`ObjectMapper`), **`spring-boot-starter-tomcat`** (`Tomcat`), **`spring-web`** (`@RestController`), and **`spring-webmvc`** (`DispatcherServlet`)—inspectable anytime via `mvn dependency:tree`.

---

## 5. Authoritative References & Further Reading

1. [Spring Boot Reference — Starters (`spring-boot-starter-*`)](https://docs.spring.io/spring-boot/reference/using/build-systems.html#using.build-systems.starters)
2. [Apache Maven Dependency Plugin — `mvn dependency:tree`](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html)
3. [Spring Boot Reference — Servlet Web Applications (`spring-boot-starter-web`)](https://docs.spring.io/spring-boot/reference/web/servlet.html)
