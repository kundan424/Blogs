---
title: "Embedded Servlet Containers: Tomcat, Jetty & Undertow (Web vs App Servers)"
slug: embedded-servlet-containers-tomcat-jetty-undertow-web-vs-app-servers
subject: backend-distributed-systems
abstract: Compare Web Servers, Servlet Containers, and Application Servers, see how Spring Boot flips traditional WAR deployment inside out with Embedded Tomcat, swap to Jetty or Undertow cleanly, and scale blocking I/O with Java 21 Virtual Threads.
tags:
  - tomcat
  - jetty
  - undertow
  - servlet-containers
  - virtual-threads
  - spring-boot-3
  - architecture
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 11m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 8.2](/notes/anatomy-spring-boot-application-configuration-autoconfiguration-componentscan), we saw `@EnableAutoConfiguration` detect `spring-boot-starter-web` and boot **Tomcat** automatically on port `8080`.

Hold on—stop and ask two questions every backend developer runs into eventually:
1. What is the real difference between **Nginx** (a Web Server), **Tomcat** (a Servlet Container), and **WildFly/JBoss** (an Application Server)?
2. Why does Spring Boot bundle Tomcat *inside* your `.jar` instead of dropping a `.war` file into an external Tomcat folder?

Let's unpack those three server layers clearly, trace how Spring Boot flips deployment inside out, compare **Tomcat vs. Jetty vs. Undertow**, and see how **Java 21 Virtual Threads** supercharge Tomcat concurrency with one config line!

---

## 01. Web Server vs. Servlet Container vs. Application Server

People often say "web server" for all three—yet each handles a completely different job:

| Server Type | Main Job | Speaks HTTP Only or Runs Java? | Examples |
| :--- | :--- | :--- | :--- |
| **Web Server** | Serves static files (HTML, CSS, images), terminates TLS, load-balances traffic | HTTP/TCP only *(no JVM execution)* | Nginx, Apache HTTP Server |
| **Servlet Container** | Converts raw HTTP wire requests into Java `HttpServletRequest` / `HttpServletResponse` objects | Runs Java **Servlets** (`DispatcherServlet`) | **Tomcat**, **Jetty**, **Undertow** |
| **Application Server** | Full Jakarta EE runtime (EJB, JMS, JTA distributed transactions, servlet container) | Heavy enterprise Java EE container | WildFly (JBoss), WebLogic, GlassFish |

Why did Spring Boot pick a **Servlet Container** (Tomcat) instead of a heavyweight Application Server? Because Spring Boot already handles DI, transactions, and messaging natively—so it only needs a lean HTTP-to-Java bridge, not a 300 MB EJB runtime!

---

## 02. Traditional WAR vs. Spring Boot's Embedded Container

Look at how Spring Boot flipped server ownership upside down:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Legacy External Server vs. Spring Boot Embedded             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   OLD WAY (External WAR Deployment)                                     │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │ OS boots External Tomcat JVM                                    │   │
│   │   └──▶ Tomcat scans webapps/*.war and loads YOUR app inside it  │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│   SPRING BOOT WAY (Embedded Container)                                  │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │ You run: java -jar app.jar  (Your main() starts first!)         │   │
│   │   └──▶ ApplicationContext boots TomcatServletWebServerFactory   │   │
│   │         └──▶ Embedded Tomcat opens port 8080 & mounts           │   │
│   │              DispatcherServlet inside YOUR JVM!                 │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Notice the massive operational win: **your app IS self-contained.** Every environment (your laptop, CI runner, Kubernetes pod) runs the exact same Tomcat version pinned in your `pom.xml`—no ops engineer manually configuring external `/opt/tomcat/conf/server.xml` ever again!

---

## 03. Comparing Tomcat, Jetty & Undertow (And Swapping Them)

Because Spring Boot programs against standard Jakarta Servlet + `WebServerFactory` interfaces (`Java Core 1.15` OOP decoupling in action!), you can swap containers cleanly:

| Container | Default Role & Strength | When Teams Pick It |
| :--- | :--- | :--- |
| **Apache Tomcat** | **Spring Boot default.** Battle-tested, huge ecosystem, first-class Java 21 Virtual Threads support. | Best default for 95% of Spring Boot 3 APIs. |
| **Eclipse Jetty** | Tiny memory footprint, fast startup, mature WebSocket / HTTP/2 internals. | Memory-constrained tools & long-lived WebSockets. |
| **Undertow** | Built on JBoss XNIO non-blocking I/O pools; lower heap usage under load. | High-concurrency microservices optimizing RAM. |

Want to switch from Tomcat to **Undertow**? Just exclude Tomcat and add Undertow in `pom.xml`—zero Java edits needed:

```xml title="pom.xml"
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-tomcat</artifactId>
        </exclusion>
    </exclusions>
</dependency>

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-undertow</artifactId>
</dependency>
```

:::callout{type="tip" title="What About Reactive Spring WebFlux (Netty)?"}
If you pick `spring-boot-starter-webflux` instead of `starter-web`, Spring Boot swaps out Servlet Containers completely for **Netty**—an event-loop non-blocking server designed for reactive `Mono`/`Flux` pipelines rather than classic Servlet thread-per-request execution.
:::

---

## 04. Thread Pools & Java 21 Virtual Threads (`spring.threads.virtual.enabled`)

Think about what happens inside classic Tomcat when 500 users call `GET /orders` at the exact same moment:
- By default, Tomcat keeps a platform OS thread pool capped at **`200` threads** (`server.tomcat.threads.max=200`).
- Every incoming HTTP request grabs **one OS thread** until the response finishes.
- If your controller waits 400 ms for a slow Postgres query or Stripe HTTP call, that OS thread sits **idle and blocked**—refusing to serve anyone else! Once 200 requests block, requests #201–#500 queue up waiting!

Why couldn't we simply set `threads.max=10000`? Because each OS platform thread reserves ~1 MB of stack memory and heavy OS context-switching!

### Enter Java 21 Virtual Threads (Project Loom)

In Spring Boot 3.2+ running on **Java 21**, add **one single line** in `application.properties` or `application.yml`:

```yaml title="application.yml"
spring:
  threads:
    virtual:
      enabled: true
```

Wait—what changed behind the scenes?
- Instead of binding each HTTP request to a heavy 1 MB OS thread, Tomcat spawns a lightweight **Virtual Thread** (a few hundred bytes managed by the JVM!).
- Whenever your code hits blocking I/O (waiting for Postgres JDBC or `RestClient`), the JVM **unmounts** that virtual thread off its carrier OS thread so another request runs immediately—giving high blocking-I/O concurrency while letting you keep simple synchronous Spring MVC code!

:::solution{title="Checkpoint: If your endpoint performs heavy CPU math (video encoding / large encryption) rather than DB/HTTP waiting, do Virtual Threads make that CPU work faster?"}
**No!** Virtual Threads eliminate **blocking I/O wait** bottlenecks (waiting on sockets/databases) by multiplexing millions of waiting tasks onto a few CPU cores. Heavy CPU math still needs physical CPU cores—Virtual Threads cannot invent extra CPU power!
:::

---

## 05. Quick Check

1. What is the difference between **Nginx** (Web Server) and **Apache Tomcat** (Servlet Container)?
2. Why does increasing Tomcat's traditional OS thread pool to `10,000` hurt performance, whereas enabling Java 21 **Virtual Threads** scales cleanly for I/O-bound APIs?

:::solution{title="Check Your Answers"}
1. **Nginx** handles raw HTTP/TLS, static files, and reverse proxying without executing Java Servlets. **Tomcat** parses HTTP traffic into `HttpServletRequest` / `HttpServletResponse` objects and invokes Spring's `DispatcherServlet`.
2. Each traditional OS thread consumes ~1 MB of native stack RAM and triggers costly kernel context switches; **Virtual Threads** cost tiny JVM heap space and automatically yield carrier OS threads whenever JDBC or HTTP I/O blocks.
:::

---

## 06. What Comes Next?

Notice how turning on Virtual Threads took just **one YAML property** (`spring.threads.virtual.enabled=true`), and earlier we saw ports (`server.port=9090`), database URLs, and profiles (`dev` vs. `prod`).

Wait—where can Spring Boot properties come from besides `application.yml`, which source wins if **both** an environment variable and `application.yml` set `server.port`, and how do you bind configuration cleanly onto **Java 21 `record`s with startup validation**? We explore **External Configuration & `@ConfigurationProperties`** next in **Lesson 8.4**.

---

## 07. References & Official Docs

- [Spring Boot Reference — Embedded Web Servers (Tomcat, Jetty, Undertow)](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.embedded-container)
- [Spring Boot Reference — Virtual Threads Configuration](https://docs.spring.io/spring-boot/reference/features/spring-application.html#features.spring-application.virtual-threads)
- [OpenJDK JEP 444 — Java 21 Virtual Threads](https://openjdk.org/jeps/444)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Servlet Container** | Server runtime (Tomcat, Jetty, Undertow) bridging raw HTTP sockets to Java `HttpServletRequest` / `HttpServletResponse`. |
| **Embedded container** | A servlet container bundled inside your executable Fat JAR and started programmatically by `main()`. |
| **Platform Thread** | Traditional 1:1 OS-managed thread (~1 MB stack); limited in count before memory/context-switching slows down. |
| **Virtual Thread** | Lightweight Java 21 JVM-managed thread unmounting cleanly during blocking I/O for massive I/O concurrency. |
