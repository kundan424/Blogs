---
title: "Spring Boot CLI & Command-Line Operations: Maven Wrapper, Launch Arguments & Layertools"
slug: spring-boot-cli-command-line-operations-maven-wrapper-launch-arguments-layertools
subject: backend-distributed-systems
abstract: An interactive, tutor-led guide to running, configuring, packaging, and containerizing Spring Boot apps straight from the terminal using ./mvnw, JVM vs. program flags, Cloud Native Buildpacks, and Layertools.
tags:
  - spring-boot
  - cli
  - maven-wrapper
  - layertools
  - devops
  - terminal
  - spring-boot-3
published: true
publishDate: Nov 19, 2026
updatedDate: Dec 05, 2026
readTime: 22m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

When you start learning Spring Boot, your IDE (IntelliJ IDEA, VS Code, or Eclipse) spoils you a little: you click one green **Play** button and your app magically boots on port `8080`.

Now ask yourself: **where is that green Play button on a Linux server, inside GitHub Actions CI, or inside a Kubernetes pod?** It doesn't exist! Every production server, CI runner, and Docker build talks to your Spring Boot app strictly through the **Command-Line Interface (CLI)**.

In Lessons 1.1 and 1.2, you saw how Maven compiles projects and why teams commit `./mvnw` into Git. Let's bring both together now—walking through bootstrapping a Spring Boot service with `curl`, overriding ports/profiles/JVM heap flags from the terminal, inspecting Fat JAR internals, building zero-Dockerfile container images, and cutting Docker push times from minutes to seconds with **Layertools**.

---

## 01. The Five Terminal Workflows You Will Actually Use

Command-line work in Spring Boot falls neatly into five everyday stages:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Spring Boot CLI Five Core Domains                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. BOOTSTRAPPING    ──▶ curl https://start.spring.io/starter.zip ...  │
│                           Scaffold a project without opening a browser  │
│                                                                         │
│   2. LOCAL RUNTIME    ──▶ ./mvnw spring-boot:run -Dspring-boot.run...   │
│                           Run locally with profiles, ports, & GC flags  │
│                                                                         │
│   3. PACKAGING        ──▶ ./mvnw clean package & ./mvnw dependency:tree │
│                           Build executable Fat JAR & debug dependency tree│
│                                                                         │
│   4. BUILDPACKS       ──▶ ./mvnw spring-boot:build-image                │
│                           Create an OCI Docker image with zero Dockerfile│
│                                                                         │
│   5. PROD & LAYERS    ──▶ java -jar app.jar & -Djarmode=tools extract   │
│                           Tune container RAM & extract cached layers    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 02. Domain 1: Scaffolding a Project Straight from the Terminal (`curl`)

Suppose you are SSH'd into a clean Linux box or writing a setup script and need a brand-new `order-service` with Java 21, Spring Web, Data JPA, Actuator, and Postgres.

Instead of opening `start.spring.io` in a browser, hit the exact same Spring Initializr endpoint directly with `curl`:

```bash
curl https://start.spring.io/starter.zip \
  -d dependencies=web,data-jpa,postgresql,actuator \
  -d type=maven-project \
  -d javaVersion=21 \
  -d bootVersion=3.4.0 \
  -d groupId=com.example \
  -d artifactId=order-service \
  -d name=order-service \
  -d baseDir=order-service \
  -o order-service.zip && \
unzip order-service.zip && \
rm order-service.zip && \
cd order-service
```

What happened in those four lines?
`start.spring.io` compiled your `pom.xml`, created `src/main/java` and `src/main/resources`, bundled **`mvnw` + `mvnw.cmd`**, and streamed back a ready-to-run ZIP—even if Maven isn't installed on that machine yet!

---

## 03. Domain 2: Running Locally via Maven Wrapper (`./mvnw`)

When you run `./mvnw spring-boot:run`, why does it behave more reliably than plain `mvn`? Because `./mvnw` checks `.mvn/wrapper/maven-wrapper.properties`, downloads the *exact* pinned Maven binary once into `~/.m2/wrapper/dists/`, compiles `src/main/java`, mounts every dependency JAR onto the classpath, finds `@SpringBootApplication`, and boots embedded Tomcat on port `8080`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    How ./mvnw spring-boot:run Executes                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. ./mvnw checks pinned Maven version in .mvn/wrapper/                │
│   2. Compiles Java code into target/classes                             │
│   3. Builds classpath: target/classes + dependency JARs (~/.m2)         │
│   4. Finds @SpringBootApplication main class                            │
│   5. Forks JVM process & starts OrderApplication.main(args)             │
│   6. Embedded Tomcat listens on port 8080                               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Everyday Runtime Scenarios

- **Scenario A — Standard Run:**
```bash
# Linux / macOS:
./mvnw spring-boot:run

# Windows PowerShell:
.\mvnw spring-boot:run
```

- **Scenario B — Activating Profiles (`application-dev.yml`):**
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
# Or multiple comma-separated profiles:
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev,local-metrics
```

- **Scenario C — Overriding Ports & Properties Without Editing YAML:**
```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=9090 --management.endpoints.web.exposure.include=health,info,metrics"
```
Why does `--server.port=9090` win over `application.yml`? Because command-line arguments pass into `main(String[] args)` and sit near the top of Spring Boot's property precedence hierarchy!

- **Scenario D — Testing Container Memory Limits & ZGC:**
```bash
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx512m -Xms512m -XX:+UseZGC"
```

- **Scenario E — Attaching a Remote IDE Debugger on Port 5005:**
```bash
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
```

*(Using Gradle instead of Maven? Swap `./mvnw spring-boot:run` for `./gradlew bootRun`, `--args='--spring.profiles.active=dev'`, or `--jvmArgs='-Xmx512m -XX:+UseZGC'`.)*

---

## 04. Domain 3: Packaging Fat JARs & Debugging `dependency:tree`

We don't ship `./mvnw spring-boot:run` to production servers. Instead, we build an **Executable Fat JAR**:

```bash
# Production build (compiles, runs tests, packages Fat JAR):
./mvnw clean package

# Quick local build skipping test runs (never use to silence failing CI tests!):
./mvnw clean package -DskipTests
```

Look closely at what `spring-boot-maven-plugin`'s `repackage` goal creates inside `target/`:
1. Renames Maven's thin code-only JAR to `order-service-1.0.0.jar.original`.
2. Builds an **Executable Fat JAR** containing:
   - Your compiled classes under **`BOOT-INF/classes/`**
   - Every dependency JAR under **`BOOT-INF/lib/`**
   - Spring Boot's custom classloader + **`JarLauncher`** entry point so `java -jar` can load nested JARs cleanly.

And if a `NoSuchMethodError` ever hits from conflicting library versions (remember Lesson 1.1's *Nearest Definition Wins* rule!), inspect the exact dependency path from your terminal:

```bash
./mvnw dependency:tree
# Or filter specifically for Jackson:
./mvnw dependency:tree -Dincludes=com.fasterxml.jackson.core:*
```

```text
[INFO] com.example:order-service:jar:1.0.0
[INFO] +- org.springframework.boot:spring-boot-starter-web:jar:3.4.0:compile
[INFO] |  +- org.springframework.boot:spring-boot-starter-json:jar:3.4.0:compile
[INFO] |  |  +- com.fasterxml.jackson.core:jackson-databind:jar:2.18.1:compile
```

---

## 05. Domain 4: Zero-Dockerfile OCI Images (`spring-boot:build-image`)

Writing a good `Dockerfile` from scratch is surprisingly easy to mess up—developers accidentally run containers as `root`, pick huge base images, or forget JVM container memory flags.

Spring Boot integrates **Cloud Native Buildpacks (Paketo)** so one command creates a hardened OCI image with **zero Dockerfile**:

```bash
./mvnw spring-boot:build-image
# Or specify your own registry tag:
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=registry.example.com/order-service:1.0.0
```

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    What spring-boot:build-image Does                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. Talks to local Docker daemon (/var/run/docker.sock)                │
│   2. Pulls official Paketo Buildpacks builder                           │
│   3. Provisions minimal Linux OS + Eclipse Temurin Java 21 JRE          │
│   4. Configures a non-root user for container security                  │
│   5. Injects Paketo's JVM memory calculator (prevents OOMKilled!)       │
│   6. Writes final OCI image ready for: docker run -p 8080:8080 ...      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 06. Domain 5: Running `java -jar` in Production (Order Matters!)

Look at this command very carefully—notice **where** each flag sits relative to `-jar app.jar`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                     Anatomy of a Production java Launch                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   java  -Xmx1g -XX:+UseZGC  -Dspring.profiles.active=prod  -jar app.jar │
│   └──┬┘ └────────┬────────┘ └──────────────┬─────────────┘ └──┬── └┬──┘ │
│      │           │                         │                  │    │    │
│     JVM      JVM Flags             System Properties        Flag  JAR   │
│    Binary  (Heap & GC)             (Read by JVM)                        │
│                                                                         │
│                                             ... --server.port=8080      │
│                                                 └────────┬────────┘     │
│                                                          │              │
│                                                  Program Arguments      │
│                                                (Read by Spring Boot)    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Notice that trap: **`-D` JVM flags MUST come BEFORE `-jar app.jar`, while `--spring...` program arguments MUST come AFTER `app.jar`!** Put `-Xmx1g` *after* `app.jar`, and the JVM ignores it and hands it straight to `main(String[] args)` as text!

### Essential Production Launch Commands

- **Container-Aware Heap & ZGC (Kubernetes Pods):**
```bash
java -XX:+UseContainerSupport \
     -XX:MaxRAMPercentage=75.0 \
     -XX:+UseZGC \
     -jar target/order-service-1.0.0.jar
```
`-XX:+UseContainerSupport` makes the JVM respect Kubernetes cgroup limits instead of host RAM, and `-XX:MaxRAMPercentage=75.0` reserves 75% for Heap while leaving 25% safely for Metaspace and thread stacks.

- **Passing Secrets & Mounted ConfigMaps Without Editing Code:**
```bash
java -jar target/order-service-1.0.0.jar \
  --server.port=8080 \
  --spring.datasource.url=jdbc:postgresql://db.prod.internal:5432/orders \
  --spring.datasource.username=order_admin \
  --spring.datasource.password=super_secret_vault_token

# Or mount an external YAML from Kubernetes Secrets:
java -jar target/order-service-1.0.0.jar \
  --spring.config.additional-location=file:/etc/secrets/application-secrets.yml
```

:::solution{title="Checkpoint: Why did java -jar app.jar -Xmx1g ignore my 1GB heap setting?"}
Any option placed **after** `app.jar` is forwarded into your Java app's `main(String[] args)` array instead of configuring the JVM itself! Memory (`-Xmx`), GC (`-XX:+UseZGC`), and `-D` system properties must always appear **before** `-jar app.jar`.
:::

---

## 07. Domain 6: Slashing Docker Push Times with Layertools

Suppose you write a simple Dockerfile copying your Fat JAR:

```dockerfile
FROM eclipse-temurin:21-jre
COPY target/order-service.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Wait—what goes wrong the moment you change **one line of code** in `OrderService.java`?
Your compiled class changes by maybe **200 KB**, yet all 80 MB of Spring, Jackson, Tomcat, and Postgres JARs sit baked inside `order-service.jar`! Docker sees `app.jar` changed, invalidates the cache layer, and re-uploads all **80 MB** on every single build.

**The fix: Spring Boot Layertools.** Spring Boot splits an executable JAR into four layers sorted by how rarely they change:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                          JAR Layer Taxonomy                             │
├───────────────────────┬──────────────────────────┬──────────────────────┤
│ Layer Name            │ What Lives Inside        │ Change Frequency     │
├───────────────────────┼──────────────────────────┼──────────────────────┤
│ dependencies          │ Third-party release JARs │ Rarely changes       │
│ spring-boot-loader    │ JarLauncher classes      │ Almost never changes │
│ snapshot-dependencies │ Internal -SNAPSHOT libs  │ Occasionally changes │
│ application           │ Your compiled classes    │ Changes EVERY commit │
└───────────────────────┴──────────────────────────┴──────────────────────┘
```

:::callout{type="info" title="Spring Boot 3.3+ vs. 3.0–3.2 flag"}
In **Spring Boot 3.3+**, inspect and extract layers with **`-Djarmode=tools`** (`list-layers` / `extract`). In **Spring Boot 3.0–3.2**, use `-Djarmode=layertools`.
:::

Try inspecting and extracting layers directly in the terminal:

```bash
java -Djarmode=tools -jar target/order-service-1.0.0.jar list-layers
java -Djarmode=tools -jar target/order-service-1.0.0.jar extract --destination extracted/
```

Now look at the production multi-stage `Dockerfile`:

```dockerfile
# Stage 1: Extract layers using Layertools
FROM eclipse-temurin:21-jre-jammy AS builder
WORKDIR /builder
ARG JAR_FILE=target/*.jar
COPY ${JAR_FILE} app.jar
RUN java -Djarmode=tools -jar app.jar extract --destination extracted

# Stage 2: Minimal, non-root runtime image
FROM eclipse-temurin:21-jre-jammy
WORKDIR /application

RUN useradd -u 10001 springboot && chown -R springboot:springboot /application
USER springboot

# Copy rarest-changing layers FIRST, most-frequent layer LAST!
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./

ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
```

### Real Incident: Fixing a 12-Minute Microservice Outage

A fintech team running 45 Spring Boot microservices on AWS EKS pushed an urgent bug fix, expecting a 2-minute rollout. Instead, every CI build took **10 to 14 minutes** because 45 services concurrently pushed 90 MB Fat JAR images over AWS ECR, saturating the network and hitting registry rate limits.

Switching their Dockerfiles to **Layertools multi-stage extraction** cached `dependencies/` permanently on runners and shrank every subsequent commit upload from **90 MB down to 180 KB** (a 99.7% drop)—cutting build-and-push time from **12 minutes to 22 seconds**!

:::solution{title="Checkpoint: Why MUST extracted/dependencies/ be COPY'd BEFORE extracted/application/?"}
Docker invalidates the cache for every `COPY` instruction *after* a changed file! If you copied `application/` first, changing one Java line would wipe out Docker's cache for `dependencies/` too, defeating Layertools completely. Putting `dependencies/` first keeps that 75+ MB layer cached across builds.
:::

---

## 08. Quick Command Map & Quick Check

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                   Spring Boot Terminal Quick Reference                  │
├─────────────────────────────────────────────────────────────────────────┤
│  Scaffold   │ curl start.spring.io/starter.zip -d dependencies=...      │
│  Run Local  │ ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev     │
│  Debug Tree │ ./mvnw dependency:tree -Dincludes=com.fasterxml.jackson.* │
│  Fat JAR    │ ./mvnw clean package                                      │
│  OCI Image  │ ./mvnw spring-boot:build-image                            │
│  Prod Run   │ java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75 ... │
│  Layers     │ java -Djarmode=tools -jar app.jar extract                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### Quick Check

1. What does `spring-boot-maven-plugin`'s `repackage` goal put inside `BOOT-INF/lib/`?
2. Which single Layertools rule drops Docker push sizes by >99% when only your Java code changes?

:::solution{title="Check Your Answers"}
1. All **runtime third-party dependency JARs** needed so your single executable Fat JAR runs standalone via `java -jar` without external classpath setup.
2. Splitting the Fat JAR via `extract` and copying rarely changed **`dependencies/` and `spring-boot-loader/` before `application/`** in your multi-stage Dockerfile so Docker caches heavy libraries permanently.
:::

---

## 09. What Comes Next?

Congratulations—you have wrapped up **Module 01: Build Tools & Version Control**! You now know how Maven structures and resolves dependencies (`1.1`), how Git protects and syncs code across snapshots (`1.2`), and how Spring Boot runs, packages, and optimizes microservices cleanly from the terminal (`1.3`).

Once your microservice starts on port `8080`, how do clients actually talk to it over the wire, and how does it persist data safely? We kick off **Module 02: Basic Networking & Relational Databases** with **HTTP Protocol Internals (`GET`, `PUT`, `POST`, `PATCH`, status codes, headers & cookies)** in **Lesson 2.1**.

---

## 10. References & Official Docs

- [Spring Boot Maven Plugin Official Documentation](https://docs.spring.io/spring-boot/docs/current/maven-plugin/reference/htmlsingle/)
- [Spring Boot Reference: Packaging Layered Jars (`Layertools`)](https://docs.spring.io/spring-boot/reference/packaging/container-images/layered-jars.html)
- [Cloud Native Buildpacks (CNB) Documentation](https://buildpacks.io/docs/)
- [Paketo Buildpacks for Java](https://paketo.io/docs/howto/java/)
- [Spring Initializr API Reference](https://github.com/spring-io/initializr)

---

## 11. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Executable Fat JAR** | A self-contained JAR bundling your compiled classes (`BOOT-INF/classes`), dependency JARs (`BOOT-INF/lib`), and Spring's `JarLauncher`. |
| **JVM Flag vs. Program Arg** | Flags before `-jar` configure the JVM (`-Xmx`, `-D...`); flags after `-jar` configure Spring Boot (`--server.port`). |
| **Cloud Native Buildpacks** | Tooling (`./mvnw spring-boot:build-image`) that turns a Java project into a hardened OCI container image without a `Dockerfile`. |
| **Layertools** | Built-in JAR mode (`-Djarmode=tools`) extracting `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, and `application` for Docker layer caching. |
