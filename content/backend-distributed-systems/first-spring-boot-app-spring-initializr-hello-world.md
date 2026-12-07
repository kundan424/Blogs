---
title: "Your First Spring Boot App"
slug: first-spring-boot-app-spring-initializr-hello-world
subject: backend-distributed-systems
abstract: "Build your first Spring Boot Hello World web app from scratch using start.spring.io—covering DNS, IP addresses, ports (80, 443, 8080), reverse proxies, localhost (127.0.0.1), Spring Initializr options, embedded Tomcat, @RestController, @GetMapping, and custom server.port configuration."
tags:
  - spring-boot
  - spring-framework
  - java
  - spring-initializr
  - rest-api
  - tomcat
  - http
  - localhost
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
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
  lesson: "1.2"
---

# Your First Spring Boot App

In the previous lesson, we learned *why* Spring and Spring Boot exist. Today, we are going to build and run our very first working Spring Boot web application—and display **Hello World** right inside our browser.

Wait: we haven't learned Spring Boot's annotations or internal syntax yet. So will we understand *every single line* generated in our project today? **No—and that is completely intentional.**

First, experiencing firsthand how fast Spring Boot wires everything together lets you feel *why* developers love it: within 10 minutes you go from zero files to a live web endpoint. Once you see the magic in action, upcoming lessons will dissect Maven, `pom.xml`, Spring Core, and every annotation step by step so nothing remains a mystery.

---

## 1. What We Are Building (And How Browser Requests Reach Localhost)

Our goal is straightforward:
1. Open Google Chrome (our **Client**).
2. Hit `GET http://localhost:8080/hello`.
3. Have our **Spring Boot Application** (our **Server**, running on the same laptop) respond with `"Hello World"` and render it on the screen.

Before writing any code, let's trace what actually happens on the network—because the real Client–Server flow has a few important pieces we glossed over earlier.

### Real-World Flow: DNS, IP Addresses, Ports & Reverse Proxies

Suppose instead of localhost, a client visits `https://www.coderarmy.in/courses`:
1. **Every machine on the internet has an IP address** (for example, searching *"what is my IP"* shows your public IPv4/IPv6 address). The internet doesn't natively route to the English text `coderarmy.in`—it routes to an IP address.
2. **DNS Resolution:** The client first asks **DNS (Domain Name System)** to look up `www.coderarmy.in` and return that server's unique IP address.
3. **Why Port Numbers Matter:**
   - Suppose your own laptop runs **Chrome**, **WhatsApp**, **Spotify**, and your **Spring Boot app** at the same time—all sharing one computer and one IP address.
   - When a data packet reaches your laptop's IP, how does the Operating System decide *which application* gets it?
   - **IP Address identifies the computer; Port Number identifies the specific application on that computer.** (Each application listens on its own port—e.g., Spring Boot defaults to `8080`, while Chrome, WhatsApp, and Spotify use other ports.)
4. **Standard Ports & Reverse Proxy (`80` / `443` → `8080`):**
   - When you type `https://www.coderarmy.in` in Chrome, you don't type `:8080`! How does the server know which port to hit?
   - Two ports are reserved by internet standard: **`80` for HTTP** and **`443` for HTTPS**. Your browser automatically attaches port `443` for HTTPS calls.
   - On the server side, a **Reverse Proxy** sits in front of your backend and maps incoming **`443` traffic → internal port `8080`** where the Spring Boot application is listening.

```text
REMOTE PRODUCTION FLOW
--------------------------------------------------------------------------
Browser  --1. Lookup "coderarmy.in"-->  DNS  --returns Server IP-->  Browser
Browser  --2. HTTPS (auto :443)------>  Reverse Proxy (:443 -> :8080)
                                               |
                                               v
                                        Spring Boot App (:8080)

LOCAL DEVELOPMENT FLOW
--------------------------------------------------------------------------
Browser  --GET http://localhost:8080/hello-->  127.0.0.1:8080 (Same PC!)
```

### What Does `localhost:8080` Mean?

When both the browser (**Client**) and the Spring Boot server run on **your own machine**, your host is `127.0.0.1`—a fixed loopback IP meaning *"send this request back to my own computer"*—written simply as **`localhost`**. Adding `:8080` tells your OS: *"Deliver this request to the app listening on port 8080."*

If you type `http://localhost:8080/hello` right now before running any app, Chrome shows **This site can't be reached** because nothing is listening on port `8080` yet. Let's fix that.

---

## 2. Setup & Why `start.spring.io` (Spring Initializr) Exists

### Prerequisites on Your Machine
1. **Java (JDK)** installed (Java 21 LTS recommended—we will select Java 21 in our project).
2. **An IDE**: This series uses **IntelliJ IDEA** (the most widely used IDE for Java & Spring development), though Eclipse or NetBeans follow the exact same workflow.

### The Pain of Creating a Java Web App From Scratch

Imagine building a Spring Boot web app completely empty-handed without any generator tool. Even before writing a single line of business logic, you would have to manually:
- **Design and create a standard folder structure** so Java source files, resources, and tests sit in predictable directories.
- **Set up project & build configuration files**.
- **Download and wire external libraries ("Dependencies"):**
  - Suppose your Java code needs to talk to a **MySQL database**. You don't write your own MySQL network driver from scratch—you download an existing **MySQL Connector library**.
  - Because your Java code *depends* on that external library to run, that library is called a **Dependency**.

All of that setup takes time before you write a single feature. To solve this, the Spring team provides **Spring Initializr** at **`start.spring.io`**—pick your project options, click **Generate**, unzip the downloaded skeleton, and start coding immediately.

---

## 3. Configuring Your First Project on `start.spring.io`

Open **`https://start.spring.io`** and configure each section as follows:

| Option | Selection | Explanation |
| :--- | :--- | :--- |
| **Project** | **Maven** | Build & project management tool (alternatives: Gradle Groovy / Gradle Kotlin). We'll explore Maven deeply in the next lesson. |
| **Language** | **Java** | Core language for the series (Kotlin / Groovy also supported). |
| **Spring Boot** | Latest **Stable** release (e.g., `4.0.6` or latest `3.x`/`4.x` without suffix) | Avoid **`SNAPSHOT`** (*Work in Progress*, may contain bugs) and avoid **`RC`** (*Release Candidate*, almost done, not yet officially released). Always pick a clean stable version. |
| **Project Metadata** | Defaults (`com.example` / `demo`) | Group, Artifact, and Package Name—we'll unpack what these mean alongside Maven next. |
| **Packaging** | **Jar** | **JAR** (Java Archive) vs. **WAR** (Web Archive). Legacy Java web apps used WAR files; modern Spring Boot apps package cleanly as executable JARs. |
| **Configuration** | **Properties** | `application.properties` vs. YAML (`application.yml`). We'll start with Properties. |
| **Java** | **21** | LTS release—modern, stable, and widely adopted in production. |

### Adding the `Spring Web` Dependency

Under **Dependencies → Add Dependencies**, search for and add **`Spring Web`**.

Notice the description shown right inside Spring Initializr:
> *"Build web, including RESTful, applications using Spring MVC. Uses Apache Tomcat as the default embedded container."*

Remember our Servlet Container discussion in Lesson 1.1? `Spring Web` brings **Spring MVC** together with an **embedded Apache Tomcat server**, so you never have to install or configure Tomcat separately!

Click **Generate** → download `demo.zip` → extract it → open the `demo` folder inside **IntelliJ IDEA**.

---

## 4. Exploring the Generated Skeleton & First Run

Once IntelliJ finishes indexing, expand the folder tree:

```text
demo/
├── .mvn/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/demo/
│   │   │       └── DemoApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── ...
└── pom.xml
```

For now, don't worry about `.mvn` or `pom.xml` yet. Open `DemoApplication.java`:

```java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {

    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
        System.out.println("Hello World");
    }

}
```

At first glance, only `public static void main(String[] args)` looks familiar! `@SpringBootApplication` and `SpringApplication.run(...)` look mysterious right now—and that's okay.

Run `DemoApplication`:
1. In the console, `"Hello World"` prints (that's just our `System.out.println` running inside `main`).
2. More importantly, look closely at the startup logs:
   ```text
   Tomcat initialized with port 8080 (http)
   Starting service [Tomcat]
   Starting Servlet engine: [Apache Tomcat/...]
   Tomcat started on port 8080 (http) with context path '/'
   Started DemoApplication in ... seconds
   ```

**Embedded Tomcat just started on port `8080` automatically—without installing Tomcat or writing a single socket line!**

Now open Chrome and visit `http://localhost:8080/hello`:

```text
Whitelabel Error Page
This application has no explicit mapping for /error, so you are seeing this as a fallback.
There was an unexpected error (type=Not Found, status=404).
```

Seeing the **Whitelabel Error Page** instead of *"This site can't be reached"* is great news: it proves our Tomcat server is alive on port `8080`, received the browser request, and simply doesn't know what Java method handles `/hello` yet.

---

## 5. Creating `HelloController` to Handle `/hello`

Right-click the `com.example.demo` package → **New → Java Class** → name it `HelloController`. Think of a **Controller** as the front **gateway** where your API endpoints live.

First, let's test a plain Java method inside `HelloController`:

```java
package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("hello")
    public String hello() {
        return "Hello World";
    }

}
```

### Wait—Could We Call `hello()` From `main()` Ourselves?

In Core Java, if you wanted `HelloController.hello()` to run, you would write inside `main()`:

```java
HelloController controller = new HelloController();
String s = controller.hello();
System.out.println(s);
```

That prints `"Hello World"` in your IDE console—*not* in your browser when a user visits `/hello`! We don't want to manually instantiate controllers or call methods inside `main()`. Instead, adding just two annotations changes everything:
- **`@RestController`**: Marks `HelloController` as a web API gateway.
- **`@GetMapping("hello")`** (or `"/hello"`): Maps `GET /hello` HTTP requests directly to `hello()`.

Remove any manual `HelloController` call and `System.out.println` from `DemoApplication.main()`, rerun the app, and visit **`http://localhost:8080/hello`** in your browser:

**`Hello World`** appears on screen!

---

## 6. Returning HTML, Customizing `server.port`, and Adding More Endpoints

Now play with three quick variations to see how flexible this already is.

### Variation A: Returning an HTML Heading
Because browsers parse HTML in responses, wrap the string in `<h1>` tags:

```java
@GetMapping("hello")
public String hello() {
    return "<h1>Hello World</h1>";
}
```

Rerun and refresh `http://localhost:8080/hello`—the browser renders **"Hello World"** as a large `<h1>` heading.

### Variation B: Changing Port `8080` to `9090`

Open `src/main/resources/application.properties` and add one line:

```properties
server.port=9090
```

Rerun `DemoApplication`. Notice two things:
1. Console logs now say: **`Tomcat started on port 9090 (http)`** (proving it is Tomcat listening on the configured port, not hardcoded `8080`).
2. `http://localhost:8080/hello` now fails (*This site can't be reached*), while **`http://localhost:9090/hello`** immediately renders **`Hello World`**.

### Variation C: Adding Another Endpoint (Method Name ≠ URL Path)

Add a second method inside `HelloController` whose Java method name is completely different from the URL endpoint:

```java
@RestController
public class HelloController {

    @GetMapping("hello")
    public String hello() {
        return "<h1>Hello World</h1>";
    }

    @GetMapping("bye")
    public String greetBye() {
        return "Bye";
    }

}
```

Rerun the application:
- Visiting `http://localhost:9090/hello` returns `Hello World`.
- Visiting `http://localhost:9090/bye` returns `Bye`.

Notice that `@GetMapping("bye")` maps `/bye` to `greetBye()`—the Java method name (`greetBye`) does not have to match the URL path (`bye`).

---

## 7. The Unanswered Questions (Why We Still Learn Spring Core)

In roughly 10 minutes—without touching any XML, sockets, HTTP parsers, or manual server setup—you built a multi-endpoint Java web server.

That makes it tempting to ask: *"If Spring Boot automates everything, why study Maven, Spring Core, or Spring MVC internals at all?"*

Look at the questions we cannot yet answer just by running today's code:
1. **Who started Apache Tomcat**, and how did it start automatically without a separate installation?
2. **Who created the `HelloController` object** and called `hello()` / `greetBye()` when `DemoApplication.main()` never wrote `new HelloController()`?
3. **What do `@SpringBootApplication`, `@RestController`, and `@GetMapping` actually do** inside `SpringApplication.run(...)`?
4. **How would you debug an endpoint that fails?** Suppose tomorrow you write `@GetMapping("bye")`, rerun the app, and `/bye` stops returning `"Bye"`. Without knowing how Spring Core scans packages, creates Beans, and maps URLs, you wouldn't know where to look.

That is why you cannot truly master Spring Boot without understanding the project structure, Maven, and **Spring Core** underneath it. In the upcoming lessons, we will unpack every single one of those pieces systematically.

---

## Key Takeaways

- **Network Path:** Remote requests resolve Domain → IP via **DNS**, use standard ports (`80` HTTP / `443` HTTPS), and rely on a **Reverse Proxy** to forward to ports like `:8080`. Local requests hit `localhost` (`127.0.0.1`) directly.
- **`start.spring.io` (Spring Initializr):** Generates a Maven/Gradle Spring Boot skeleton with compatible stable versions (`JAR`, Java `21`, `Properties`, `Spring Web` with embedded Tomcat) so you can start coding business logic immediately.
- **`@RestController` & `@GetMapping`:** Expose Java methods as HTTP GET endpoints regardless of the method's Java name.
- **`application.properties`:** Customizing `server.port=9090` moves embedded Tomcat cleanly to port `9090`.
