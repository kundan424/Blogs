---
title: "Executable Packaging & CDS Optimization"
slug: spring-boot-architecture-build-packaging-deployment-interview-guide
subject: backend-distributed-systems
abstract: Look inside Spring Boot's Executable Fat JAR layout and JarLauncher classloader, compare Fat JAR vs. Layered Docker vs. Class Data Sharing (CDS) vs. GraalVM Native Image, and cut Spring Boot 3.3+ cold-start times with AppCDS.
tags:
  - spring-boot
  - packaging
  - docker
  - devops
  - jvm-internals
  - spring-boot-3
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 10m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In [Lesson 1.3](/notes/spring-boot-cli-command-line-operations-maven-wrapper-launch-arguments-layertools), we ran `./mvnw clean package` and deployed a single Fat JAR (`order-service.jar`) with `java -jar` and Layertools.

Wait—stop and ask two deeper questions that reveal how Spring Boot actually runs inside production containers:
1. **Standard Java (`java -jar`) cannot read JAR files nested inside another JAR file!** Look inside `order-service.jar` and all 80 dependency JARs sit inside `BOOT-INF/lib/`. How on earth does Java load classes out of them?
2. **Every time Kubernetes spins up a new pod**, the JVM spends precious seconds re-parsing and verifying 10,000+ classes on disk. How does **CDS (Class Data Sharing)** in Spring Boot 3.3+ slash startup latency with zero code changes?

Let's open up the Fat JAR internals (`JarLauncher`), walk through a hands-on **CDS** build step, and compare your four production deployment options!

---

## 01. Inside the Executable Fat JAR (`BOOT-INF/` & `JarLauncher`)

Unzip any Spring Boot Fat JAR built by `spring-boot-maven-plugin` (`repackage` goal), and look at its internal map:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                 Inside order-service-1.0.0.jar (Fat JAR)                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   META-INF/MANIFEST.MF                                                  │
│     • Main-Class: org.springframework.boot.loader.launch.JarLauncher    │
│     • Start-Class: com.store.orders.OrderApplication   ◀── Your main()  │
│                                                                         │
│   org/springframework/boot/loader/launch/                               │
│     └── Spring Boot's custom nested-JAR ClassLoader!                    │
│                                                                         │
│   BOOT-INF/                                                             │
│     ├── classes/   ◀── Your compiled code & application.yml             │
│     ├── lib/       ◀── All 3rd-party JARs (Spring, Jackson, Postgres)   │
│     └── layers.idx ◀── Layer map used by Layertools / Dockerframes      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Look closely at `MANIFEST.MF`! Notice **two** classes listed inside it:
- **`Main-Class` (`JarLauncher`):** When you type `java -jar order-service.jar`, the JVM actually starts **Spring Boot's `JarLauncher` first**, *not* your `OrderApplication`! *(Note: Spring Boot 3.2+ moved `JarLauncher` from `...loader.JarLauncher` to `...loader.launch.JarLauncher`.)*
- **`JarLauncher`'s job:** It installs Spring Boot's custom `LaunchedClassLoader` (which knows how to stream `.class` files directly from JARs nested inside `BOOT-INF/lib/` without unpacking them to `/tmp`), and *then* reflects and invokes your **`Start-Class`** (`OrderApplication.main(args)`).

*(Wait—why didn't Spring just unpack all 80 JARs and merge them into one giant "shaded Uber JAR"? Because two libraries often include files with colliding names like `META-INF/spring.factories` or `LICENSE.txt`—merging them overwrites files silently, whereas nesting inside `BOOT-INF/lib/` keeps every JAR 100% isolated!)*

:::callout{type="tip" title="What Happened to my Original Code-Only JAR?"}
Inside `target/`, Maven also kept `order-service-1.0.0.jar.original` (usually ~100 KB). That thin JAR has **only** your classes—useful if another library wants to depend on your classes without bundling an executable Tomcat launcher!
:::

---

## 02. Cutting Startup Time with CDS (Class Data Sharing) in Spring Boot 3.3+

Think about what happens every single time your Kubernetes cluster scales up a Spring Boot microservice:
1. The JVM reads thousands of `.class` bytecode files across `BOOT-INF/lib/`.
2. Parses, verifies, and translates them into internal JVM class metadata structures in memory.
3. Discards all that work when the pod shuts down—forcing the next pod to repeat the exact same CPU burn!

**AppCDS (Application Class Data Sharing)** lets you do that class-parsing work **once during your Docker build**, save a memory-mappable snapshot file (`application.jsa`), and let every production pod start faster with lower RAM overhead!

### Hands-On 3-Step CDS Workflow (Spring Boot 3.3+)

```bash
# Step 1: Extract JAR cleanly (CDS works best on unpacked JARs rather than nested Fat JARs!)
java -Djarmode=tools -jar target/order-service-1.0.0.jar extract --destination app/
cd app

# Step 2: Run ONE training startup using Spring's exit hook to record loaded classes into application.jsa
java -XX:ArchiveClassesAtExit=application.jsa \
     -Dspring.context.exit=onRefresh \
     -jar order-service-1.0.0.jar

# Step 3: Launch in production using the cached CDS archive!
java -XX:SharedArchiveFile=application.jsa -jar order-service-1.0.0.jar
```

Look closely at Step 2's secret weapon: **`-Dspring.context.exit=onRefresh`**!
That built-in Spring Boot flag boots your entire `ApplicationContext`, loads and links all Spring + Jackson + Hibernate classes, and **gracefully exits right before opening port `8080` or connecting to databases**—so you can run Step 2 safely inside a `Dockerfile` `RUN` command with zero live database needed! Startup time typically drops **30%–45%** with zero code changes or reflection restrictions!

:::solution{title="Checkpoint: Why do we extract the JAR with -Djarmode=tools before creating a CDS archive?"}
The JVM's AppCDS engine can archive classes cleanly from standard flat/referenced JAR files (`app/lib/*.jar`), **not** from compressed nested JAR entries buried inside an unextracted Fat JAR! Extracting first unpacks `lib/` and creates a normal manifest classpath that AppCDS reads at full speed.
:::

---

## 03. Picking the Right Packaging Strategy (`Fat JAR` vs. `CDS` vs. `Native`)

| Deployment Strategy | Cold Start Time | Memory Footprint | Build Speed & Effort | Best Fit |
| :--- | :--- | :--- | :--- | :--- |
| **Plain Fat JAR (`java -jar`)** | ~2–4 seconds | Standard JVM heap + Metaspace | **Instant (`mvn package`)** | Local dev, simple VM deployments |
| **Layered Docker (`Layertools`, `1.3`)** | ~2–4 seconds | Standard JVM | Fast (cached image layers) | Standard Kubernetes microservices |
| **Extracted + AppCDS (`application.jsa`)** | **~1–2 seconds** | Slightly lower shared metadata | Fast + 1 extra Dockerfile line | **Best default for Kubernetes autoscaling!** |
| **GraalVM Native Image (`native:compile`)** | **~50–150 ms** | Very low (~60–120 MB) | Slow builds (minutes), reflection config | Serverless / AWS Lambda / scale-to-zero |

---

## 04. Quick Check

1. Inside a Spring Boot Fat JAR's `META-INF/MANIFEST.MF`, what is the difference between `Main-Class` and `Start-Class`?
2. What does **`-Dspring.context.exit=onRefresh`** do when generating a CDS archive?

:::solution{title="Check Your Answers"}
1. **`Main-Class`** points to Spring Boot's **`JarLauncher`** (which wires up the custom classloader capable of reading nested JARs inside `BOOT-INF/lib/`). **`Start-Class`** points to *your* `@SpringBootApplication` main class, invoked right after `JarLauncher` sets up the classpath.
2. It lets Spring load and verify classes during `ApplicationContext` refresh and **exit cleanly right before starting Tomcat/servers**, allowing safe offline CDS training during container image builds.
:::

---

## 05. What Comes Next?

Congratulations—with **Lesson 8.5**, you have completed **Module 08: Spring Boot 3 Fundamentals**! You now understand starters and BOMs (`8.1`), `@SpringBootApplication` and `@ConditionalOn...` guards (`8.2`), Embedded Tomcat and Virtual Threads (`8.3`), external config & validated Java 21 `@ConfigurationProperties` (`8.4`), and Fat JAR + AppCDS runtime optimization (`8.5`).

Now that Tomcat is listening cleanly on port `8080`, **what actually happens inside Spring when an incoming HTTP `POST /orders` hits Tomcat?** How does **`DispatcherServlet`** route it to your controller method and turn Java objects into JSON?

We kick off **Module 09: Building RESTful APIs with Spring MVC** with **Lesson 9.1: Spring MVC Architecture (`DispatcherServlet`, `HandlerMappings` & `HttpMessageConverters`)**.

---

## 06. References & Official Docs

- [Spring Boot Reference — The Executable JAR Format & `JarLauncher`](https://docs.spring.io/spring-boot/specification/executable-jar/index.html)
- [Spring Boot Reference — Class Data Sharing (CDS)](https://docs.spring.io/spring-boot/reference/packaging/class-data-sharing.html)
- [Spring Boot Reference — GraalVM Native Image Support](https://docs.spring.io/spring-boot/reference/packaging/native-image/index.html)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`JarLauncher`** | Spring Boot's custom launcher (`Main-Class`) that loads nested dependency JARs inside `BOOT-INF/lib/`. |
| **`Start-Class`** | Manifest entry pointing to your actual `@SpringBootApplication` class invoked by `JarLauncher`. |
| **AppCDS (Class Data Sharing)** | JVM feature pre-parsing classes into a shared archive (`application.jsa`) for ~30–45% faster pod startups. |
| **GraalVM Native Image** | Ahead-of-time compilation turning Java bytecode into a standalone native binary with ~100ms startup. |
