---
title: "Introduction to Spring Framework"
slug: spring-framework-introduction-client-server-http-servlets-spring-boot-ecosystem
subject: backend-distributed-systems
abstract: "Learn why Spring Framework exists from first principles—covering Client–Server architecture, HTTP/HTTPS requests and responses, Core Java ServerSocket limits, Servlets, Spring Core, Spring Boot, and the JPA–Hibernate–JDBC stack."
tags:
  - spring-boot
  - spring-framework
  - java
  - servlets
  - http
  - client-server
  - hibernate
  - jdbc
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 17m read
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
  lesson: "1.1"
---

# Introduction to Spring Framework

Learning **only Spring Boot** today is no longer enough. If you jump straight into `@SpringBootApplication` and REST endpoints, you end up memorizing syntax without understanding how Spring Core or Spring MVC work underneath. If your goal is to become a strong Java Full-Stack Engineer—and clear real engineering interviews—you need to understand the complete story from the ground up: why Spring exists, what problem it solved in plain Java, and where Spring Boot actually fits.

In this lesson, we build that mental model from first principles: how the web talks (Client–Server and HTTP/HTTPS), why plain Core Java struggles to serve web requests even with `ServerSocket`, how Servlets rescued Java backend development, and how the Spring ecosystem and Spring Boot sit cleanly on top.

---

## 1. Why Learn Spring Core Before Spring Boot?

When developers only learn Spring Boot annotations:
- Everything works like magic until something breaks in configuration, beans, request routing, or database persistence.
- In interviews, questions quickly dig below the surface: *"How does a request reach your controller?"*, *"What is Tomcat actually doing?"*, *"How does Spring Core connect to Spring MVC and Spring Data?"*

Understanding the journey from **Core Java → Servlets → Spring Core → Spring Modules → Spring Boot** turns all of that "magic" into predictable engineering mechanics.

---

## 2. Client–Server Architecture From First Principles

Every web application you use daily runs on a **Client–Server model**.

Suppose you open a browser on your laptop and type `www.amazon.in` (or `www.amazon.com`) and hit Enter:
1. Your **browser** acts as the **Client**. It sends a request across the internet asking for the Amazon page.
2. That request reaches **Amazon's Server**—which, at its core, is simply another computer located somewhere else running Amazon's backend application.
3. The server receives the request, prepares the data or web page, and sends a **Response** back.
4. Your browser receives that response and renders the website on your screen.

Put in one simple rule:

> **Client asks for information or an action; Server processes it and responds.**

### Who Can Be a Client?

A client does **not** have to be a web browser:
- **Web Browsers** (Chrome, Firefox, Safari)
- **Mobile Apps** (Android or iOS apps, such as the Amazon mobile app)
- **Frontend Frameworks** (a React application calling backend APIs)
- **API Testing Tools** (such as Postman when testing your backend)
- **Another Server** (in microservices, an `Order Service` sends a request to a `Payment Service` or `Notification Service`—here `Order Service` acts as the client, and `Payment Service` acts as the server!)

```text
+-----------------------+                          +------------------------+
|        CLIENTS        |                          |         SERVER         |
+-----------------------+                          +------------------------+
| - Browser (Chrome)    |  --- 1. Request --->     | Hosts application code |
| - Mobile App (iOS/And)|                          | - Authenticates users  |
| - React Frontend      |                          | - Fetches DB records   |
| - Postman             |  <-- 2. Response ---     | - Creates/updates data |
| - Another Microservice|                          | - Deletes data         |
+-----------------------+                          +------------------------+
```

### What Does the Server Actually Do?

Whenever a client sends a request—say, clicking **Log In** on `coderarmy.in` or browsing courses:
- It stores user data (creating an account, placing an order).
- It fetches existing data (loading your profile or course catalog).
- It updates or deletes data.
- It authenticates credentials before allowing access.

Everything a backend engineer writes in Java or Spring Boot lives on this **Server** side.

---

## 3. HTTP & HTTPS: The Language Between Client and Server

For two people to talk, they need a shared language. Similarly, for a **Client** and **Server** to exchange requests and responses reliably, they follow a shared protocol called **HTTP (HyperText Transfer Protocol)**.

When an extra **S** is added—**HTTPS (HTTP Secure)**—every request and response traveling over the network is **encrypted**, preventing anyone sitting in the middle from snooping on passwords, tokens, or personal data.

### Common HTTP Methods

Every HTTP request starts by stating *what action* the client wants to perform:

| HTTP Method | Purpose | Example Use Case |
| :--- | :--- | :--- |
| **GET** | Retrieve / fetch data | Open `www.coderarmy.in/courses` to list courses |
| **POST** | Send data to store / create / authenticate | Submit login credentials or create a new user |
| **PUT** | Replace / fully update an existing resource | Update all fields of a user profile |
| **PATCH** | Partially update an existing resource | Update only the user's phone number |
| **DELETE** | Remove a resource | Delete a comment or course item |

---

### Anatomy of an HTTP Request (with `coderarmy.in`)

An HTTP Request has **4 parts**:
1. **HTTP Method** (`GET`, `POST`, etc.)
2. **URL / Host + Endpoint** (Where is it going? e.g., Host `www.coderarmy.in` + Endpoint `/courses`)
3. **Headers** (Metadata about the request, such as format or authentication credentials)
4. **Body** (Optional payload sent with requests like `POST` or `PUT`; usually empty for `GET`)

#### Example A: Fetching Courses (`GET`)

```text
Method   : GET
URL      : https://www.coderarmy.in/courses
Headers  : Accept: application/json
           Authorization: Bearer <auth-key-if-needed>
Body     : (none)
```

Notice how the base domain (`www.coderarmy.in`) plus the specific endpoint (`/courses`) identifies *which machine* and *which resource* we want.

#### Example B: Logging In (`POST`)

When you log in on `coderarmy.in`, you submit your email and password, so a `GET` request without a payload isn't enough—we send a **`POST`** request with a **Body**:

```text
Method   : POST
URL      : https://www.coderarmy.in/login
Headers  : Content-Type: application/json
Body     : {
             "email": "student@coderarmy.in",
             "password": "secretPassword123"
           }
```

`Content-Type: application/json` tells the server: *"Expect JSON data inside the body."*

---

### Anatomy of an HTTP Response

After the server checks the request (for example, verifies the email and password in its database), it sends back an **HTTP Response** containing **3 main parts**:
1. **Status Code** (Did it succeed or fail?)
2. **Headers** (Metadata describing the response, e.g. `Content-Type: application/json`)
3. **Body** (The actual data returned, such as course JSON or `{ "message": "Login Successful" }`)

Common status codes you will encounter everywhere:
- `200 OK` — Request succeeded (e.g., courses fetched or login succeeded).
- `201 Created` — A new resource was created (e.g., new user signup stored in the DB).
- `404 Not Found` — The requested endpoint or resource does not exist.
- `500 Internal Server Error` / `503 Service Unavailable` — Something broke on the server side or the service is temporarily unable to handle the request.

```text
HTTP RESPONSE EXAMPLE
--------------------------------------------------
Status  : 200 OK
Headers : Content-Type: application/json
Body    : { "message": "Login Successful" }
```

---

## 4. The Core Java Problem: Why Plain Java Wasn't Built for Web Servers

Now put on your Java hat.

In Core Java, your workflow looks like this:
1. You write `Main.java`.
2. The `javac` compiler compiles it into platform-independent bytecode (`Main.class` — *Write Once, Run Anywhere*).
3. You execute it inside the **JVM (Java Virtual Machine)**, which runs as a process on your operating system (`Start → Run instructions → Stop → Exit`).

Now suppose a client sends `GET https://www.coderarmy.in/courses` to a server where plain Java is sitting. Three massive problems appear immediately.

### Problem 1: Program Lifecycle Mismatch

A normal Core Java program executes `main()`, runs top-to-bottom, and **terminates**:

```text
Core Java App :  Start  -->  Run main()  -->  Finish & Exit
Website Server:  Start  -->  Listen 24/7  -->  Handle Request 1 -> Respond
                                           -->  Handle Request 2 -> Respond
                                           -->  Keep running continuously
```

Think about `instagram.com`. It does not run once and shut down—it starts once and stays alive **24/7**, waiting for incoming requests, returning responses, and immediately waiting for the next request.

### Problem 2: No Built-in URL-to-Method Mapping

Suppose your Java project has classes and methods for `signup()`, `login()`, and `getCourses()`. When an HTTP request arrives at `/courses` or `/signup`, **plain Core Java has no built-in way to know which method in which class should execute for that URL.**

### Problem 3: Networking, Ports & Raw Byte Streams (`java.net.ServerSocket`)

Wait—Java *has* had networking since Java 1.0 in the `java.net` package (`ServerSocket` and `Socket`). Why couldn't developers just use `ServerSocket` directly?

First, let's clarify **what a Port Number is** using an everyday laptop analogy:
- Your laptop runs WhatsApp, Chrome, and Spotify at the exact same time, all using the same internet connection and the same **IP address**.
- When data arrives at your laptop's IP address, how does your operating system know whether the packet belongs to Chrome, WhatsApp, or Spotify?
- **Answer:** **IP address identifies the computer; Port Number identifies the specific application running on that computer.**
- When running locally on your own machine, `localhost:8080` simply means your own computer's loopback IP (`127.0.0.1`) at port `8080` (or `9090`, whichever port your Java app listens on).

Now imagine you try to build a web server in plain Java using `ServerSocket`:

```java
ServerSocket server = new ServerSocket(8080);
while (true) {
    Socket clientSocket = server.accept(); // Wait for incoming connection
    // What do we get from clientSocket.getInputStream()?
    // Only RAW BYTES (0s and 1s), NOT a nice HttpRequest object!
}
```

Look at all the painful boilerplate *you* would have to write by hand before writing a single line of business logic:
1. **Read raw byte streams**: Wrap `InputStream` in `BufferedReader` to turn raw bytes into characters.
2. **Manually parse HTTP**: Split strings yourself to extract the HTTP method (`GET`/`POST`), URL path (`/courses`), query params, host, headers, and JSON body.
3. **Manual routing with giant `if-else` chains**:
   ```java
   if (path.equals("/courses") && method.equals("GET")) {
       // call courses logic
   } else if (path.equals("/login") && method.equals("POST")) {
       // call login logic
   }
   ```
4. **Manually build raw HTTP responses**: Construct status lines (`HTTP/1.1 200 OK`), response headers, blank lines, and body strings by hand and flush bytes back to the socket.
5. **Handle multithreading yourself**: With a single `while (true)` loop on the main thread, if Request 1 takes 5 seconds, Request 2 is blocked until Request 1 finishes! You have to create thread pools and spawn worker threads for concurrent clients.

That low-level plumbing has nothing to do with building `/courses` or `/login` features—yet every developer had to repeat it.

---

## 5. Servlets & Servlet Containers (1997): Java's First Web Rescue

To eliminate all that low-level socket, parsing, and thread-management boilerplate, **Servlets** were introduced in **1997** as part of Java EE (Enterprise Edition).

A **Servlet** is simply a Java class designed to handle HTTP requests and return HTTP responses—but instead of listening on sockets itself, it runs inside a **Servlet Container** (also called a **Web Server**, such as **Apache Tomcat**, **Jetty**, or **Undertow**) inside the JVM.

Here is how Tomcat + a Servlet fixes the Core Java mess:
1. **Tomcat** opens port `8080` and handles raw socket connections and multithreading.
2. Tomcat reads the incoming bytes, parses the raw HTTP text, and packages everything cleanly into an `HttpServletRequest` object.
3. Tomcat looks at the URL path (configured mapping) and hands `HttpServletRequest` + an empty `HttpServletResponse` to your matching **Servlet** class.
4. You write your Java business logic inside `doGet(...)` or `doPost(...)`, set the response status/body on `HttpServletResponse`, and Tomcat converts it back into valid HTTP bytes sent to the client.

```text
Client --- HTTP Request ---> [ Tomcat (Servlet Container) :8080 ]
                                 |
                                 +-- Parses raw bytes -> HttpServletRequest
                                 +-- Manages worker threads
                                 +-- Routes URL to matching Servlet
                                 |
                                 v
                           [ Your Java Servlet ]
                           doGet(req, resp) / doPost(req, resp)
                                 |
                                 v
Client <-- HTTP Response <-- Tomcat serializes HttpServletResponse
```

---

## 6. Why Spring Framework Arrived—and How the Ecosystem Fits Together

Servlets solved low-level HTTP plumbing, **but** building large enterprise applications with pure Servlets still ran into major problems:
- Servlets were hard to structure and scale across huge teams.
- Classes manually instantiated their dependencies (`new PaymentService()`, `new MySqlRepository()`), creating **tight coupling**—changing one class forced changes across dozens of others, and testing individual components in isolation was painful.
- Repetitive boilerplate kept creeping back into database access, transaction management, security, and MVC wiring.

That is why **Spring Framework** was created: to make Java enterprise development **Simple, Modern, and Productive**.

### Spring Is an Ecosystem, Not Just One Tool

When you visit **spring.io**, you see that Spring powers almost every kind of modern backend workload—web apps, microservices, cloud-native systems, reactive streams, event-driven pipelines, serverless functions, batch processing, and even GenAI integration (**Spring AI**).

Think of the Spring ecosystem in clear layers:

```text
========================================================================
                       SPRING BOOT (Automation Layer)
  Auto-Configuration + Starters + Embedded Tomcat + Opinionated Setup
========================================================================
       FEATURE MODULES (What makes you a Spring Engineer)
  +--------------+  +-------------+  +------------+  +---------------+
  |  Spring MVC  |  | Spring Data |  | Spring AOP |  |Spring Security|
  | (Web / REST) |  |  (Database) |  |(Cross-Cut) |  | (Auth / JWT)  |
  +--------------+  +-------------+  +------------+  +---------------+
         ^                ^                ^                 ^
         |                |                |                 |
========================================================================
                     SPRING CORE (Foundation Layer)
        IoC Container   |   Dependency Injection (DI)   |   Beans
========================================================================
```

Let's unpack every layer carefully because this is one of the most important mental models in the entire series:

1. **Base Layer — Spring Core:**
   - Every Spring module sits on top of **Spring Core**.
   - Spring Core manages object creation and wiring using **IoC (Inversion of Control)**, **Dependency Injection (DI)**, and **Beans**, eliminating tight coupling (`new ...`) everywhere in your codebase.
2. **Feature Modules Built on Spring Core:**
   - **Spring MVC**: Built on top of Servlets (via `DispatcherServlet`), handling web routes, controllers, JSON serialization, and REST APIs cleanly without raw `HttpServlet` boilerplate.
   - **Spring Data**: Simplifies database queries and repositories.
   - **Spring AOP (Aspect-Oriented Programming)**: Separates cross-cutting concerns like logging, metrics, and transactions cleanly from business code.
   - **Spring Security**: Handles authentication, authorization, login flows, and route protection.
   - **Spring AI** (and other specialized modules like Spring Batch / Spring Cloud).
3. **Automation Layer — Spring Boot:**
   - **Spring Boot does NOT replace Spring Framework or Spring MVC.**
   - Instead, Spring Boot sits **on top of** Spring Core, Spring MVC, Spring Data, and Spring Security to automate setup ("boot up" your app fast).
   - It pre-configures sensible defaults (**Auto-Configuration**), bundles compatible dependencies (**Starters**), and embeds **Tomcat** directly inside your app—**but** you are always free to override or customize any default once you understand what Spring is doing underneath.

---

## 7. How Spring Talks to Databases (`Spring JPA → Hibernate → JDBC → DB`)

One more critical piece of the full-stack puzzle is how your backend stores and fetches data in a database (like MySQL or PostgreSQL):

1. **Old Way — Plain JDBC (`Demo.java`):**
   - Historically, Java talked to databases using **JDBC (Java Database Connectivity)**.
   - Developers had to open connections manually, close statements, and write raw SQL queries directly inside Java code (`SELECT * FROM users WHERE ...`). Changing SQL dialects or mapping rows back to Java objects took lots of repetitive code.
2. **Specification — JPA (Jakarta/Java Persistence API):**
   - **JPA** is **not** a tool that executes SQL itself; it is a **rulebook / specification** defining how Java objects map to database tables and how developers work with methods instead of hand-written SQL.
3. **Implementation — Hibernate:**
   - **Hibernate** is the ORM framework that **implements JPA**. You work with Java objects and clean repository methods (`save()`, `findById()`), and Hibernate translates them into SQL statements.
4. **Execution Underneath:**
   - Hibernate still uses **JDBC** under the hood to send those generated SQL queries to your database! **Spring Data JPA** simply wraps Hibernate cleanly inside the Spring ecosystem.

```text
Your Spring Boot Service / Repository
              |
              v
      [ Spring Data JPA ]   <-- Developer-friendly Repository interfaces
              |
              v
      [   Hibernate ORM  ]  <-- Implements JPA specification; converts objects <-> SQL
              |
              v
      [       JDBC       ]  <-- Low-level Java database driver & connection
              |
              v
      [  SQL Database    ]  <-- MySQL / PostgreSQL / etc.
```

---

## 8. Architecture Styles & Complete Request Flow

Finally, note the difference between **Spring Modules** and **Architectural Styles**:
- **Microservices** is *not* a Spring module—it is an **architecture choice**:
  - **Monolith Architecture**: One Spring Boot application contains all modules (Users, Courses, Orders, Payments) in a single deployable unit.
  - **Microservices Architecture**: You split those domains into separate Spring Boot applications (`User Service`, `Order Service`, `Payment Service`), where one service acts as an HTTP client calling another service as needed.

Put the entire picture together from client click to database row and back:

```text
Client (Browser / Mobile / React / Postman)
   |
   |  1. HTTPS Request (GET /courses or POST /login)
   v
Spring Boot Application (Embedded Tomcat on :8080)
   |-- Security Filter (Spring Security) -> Auth check
   |-- Front Controller (Spring MVC / Servlets) -> Routes to Controller
   |-- Cross-Cutting Logic (Spring AOP) -> Logging / Transactions
   |-- Business Objects wired by Spring Core (IoC / Beans / DI)
   |-- Persistence (Spring Data JPA -> Hibernate -> JDBC)
   v
Database (MySQL / PostgreSQL)
```

---

## Key Takeaways

- **Client–Server + HTTP/HTTPS**: A client (browser, app, Postman, or another service) sends an HTTP Request (Method, URL, Headers, Body); a server returns an HTTP Response (Status Code, Headers, Body). HTTPS encrypts this communication.
- **Why Plain Core Java Wasn't Enough**: Core Java runs `main()` and exits, lacks built-in URL-to-method routing, and using `java.net.ServerSocket` forces you to manually parse raw byte streams, build HTTP strings, and manage multithreading.
- **Servlets & Tomcat (1997)**: Servlet containers (like Tomcat) listen on a port (e.g., `:8080`), parse raw bytes into `HttpServletRequest`, manage threads, and delegate to Servlets.
- **Spring Core & Feature Modules**: Spring Core fixes tight coupling via IoC, DI, and Beans; Spring MVC, Spring Data, Spring AOP, and Spring Security sit on top of Spring Core.
- **Spring Boot**: An opinionated automation layer built *on top of* Spring Framework—not a replacement—making setup instant while letting you stay in full control when you know what happens beneath it.
