---
title: "Maven Architecture & Build Lifecycle: POM Anatomy, Plugins & Phased Execution"
slug: maven-architecture-build-lifecycle-pom-plugins-phases
subject: backend-distributed-systems
abstract: An interactive, tutor-led guide to Apache Maven. Learn why the POM, Super POM, GAV coordinates, dependency scopes, plugins, and build lifecycles work the way they do—with hands-on checkpoints, clear diagrams, and production tips.
tags:
  - maven
  - build-tools
  - devops
  - java
  - backend
published: true
publishDate: Nov 11, 2026
updatedDate: Dec 05, 2026
readTime: 20m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

If you have ever stared at a `pom.xml` file full of XML tags, watched hundreds of JAR files download into a hidden folder, or spent two hours debugging a weird `ClassNotFoundException` caused by two conflicting libraries, you are not alone.

At first glance, Apache Maven looks like a giant wall of XML. Wait until you see the simple idea sitting underneath it—once you see *why* Maven was built that way, every tag, scope, and command clicks into place.

In this lesson, let's walk through Maven together from the ground up: why manual `javac` commands broke down, how the standard folder map and `pom.xml` coordinates work, how scopes guard your classpath, and how Maven's plugin assembly line turns plain `.java` files into a production JAR.

---

## 01. Why Build Tools Exist (Before Maven)

Before running a single `mvn` command, ask yourself: **what problem was Maven actually trying to solve?**

Imagine writing a Java app in 2002. You start with ten `.java` files and compile them from the terminal:

```bash
javac -d bin src/com/company/*.java
```

Easy enough. Next week, you want unit tests with JUnit. You download `junit.jar` from the browser, drop it into a `lib/` folder, and update your command:

```bash
javac -cp "lib/junit.jar" -d bin src/com/company/*.java
```

Six months later, your team adds a JSON parser, a logging library, a database driver, and a few utilities. Suddenly your `lib/` folder holds 45 JAR files—and three painful problems hit you every week:

1. **Dependency collisions:** Library A needs `commons-codec-1.4.jar`, while Library B needs `commons-codec-1.15.jar`. Which one do you keep in `lib/`? Pick the wrong one and your app crashes at 2:00 AM with `NoSuchMethodError`.
2. **"Works on my laptop":** Alice builds with Java 11 in Eclipse, Bob builds with Java 17 in IntelliJ, and CI runs a brittle custom script. Tests pass locally and break on the server.
3. **Every repo looks different:** One team puts code in `src/`, another uses `source/java/`, another uses `app/code/`. Joining a new project wastes days just figuring out how to compile it.

### Maven's Big Idea: Convention Over Configuration

In 2004, Apache Maven flipped the script with one simple rule:

> **If every Java project follows the exact same folder layout and the exact same build steps, nobody needs to write custom build scripts anymore.**

Instead of writing step-by-step instructions (*"compile these folders, copy these configs, zip into a JAR"*), you just describe **what** your project is and **what** libraries it needs. Maven's engine handles the rest.

---

## 02. The Standard Folder Map

Every standard Maven project uses the exact same directory layout on disk:

```text
my-backend-service/
├── pom.xml                                 <-- Project Object Model (the brain)
└── src/
    ├── main/                               <-- Production application code
    │   ├── java/                           <-- Java source files (.java)
    │   │   └── com/example/service/
    │   │       └── Application.java
    │   └── resources/                      <-- Configs, properties, XML/YAML
    │       ├── application.properties
    │       └── logback.xml
    └── test/                               <-- Test code (excluded from final JAR)
        ├── java/                           <-- Test classes (*Test.java)
        │   └── com/example/service/
        │       └── ApplicationTest.java
        └── resources/                      <-- Test-only fixtures and SQL
            └── test-data.sql
```

Notice two practical wins baked right into that layout:
- **Clean split between app and tests:** `src/main` is packaged into your final production JAR. Everything inside `src/test` is compiled and executed when testing, then left out completely—so test fixtures and mock configs never bloat production builds.
- **Zero path setup:** You never tell Maven where your source code lives. Its compiler automatically checks `src/main/java`. Stick to this convention and everything works out of the box.

---

## 03. POM Anatomy, GAV Coordinates & The Super POM

At the root of your project sits **`pom.xml`** (*Project Object Model*). It tells Maven who your project is, which Java version it targets, and what libraries it relies on:

```xml title="pom.xml"
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
                             https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <!-- 1. GAV Coordinates -->
    <groupId>com.company.payment</groupId>
    <artifactId>payment-gateway</artifactId>
    <version>1.0.0-SNAPSHOT</version>
    <packaging>jar</packaging>

    <name>Payment Gateway Core</name>
    <description>Core transaction processing engine</description>

    <!-- 2. Project Properties -->
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <jackson.version>2.17.0</jackson.version>
    </properties>

    <!-- 3. Dependencies -->
    <dependencies>
        <dependency>
            <groupId>com.fasterxml.jackson.core</groupId>
            <artifactId>jackson-databind</artifactId>
            <version>${jackson.version}</version>
            <scope>compile</scope>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.10.2</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

### 1. The GAV Coordinates (Software's GPS)

Every Java library in the world is uniquely identified by three coordinates called **GAV**:

| Coordinate | Plain Meaning | Real-World Example |
| :--- | :--- | :--- |
| **`groupId`** | Organization or reverse-domain namespace | `com.fasterxml.jackson.core`, `org.springframework.boot` |
| **`artifactId`** | Specific module or project name | `jackson-databind`, `spring-boot-starter-web` |
| **`version`** | Exact release or development iteration | `2.17.0`, `3.2.4`, `1.0.0-SNAPSHOT` |

When Maven packages this project, it combines them into `${artifactId}-${version}.${packaging}`—producing `payment-gateway-1.0.0-SNAPSHOT.jar`.

:::callout{type="tip" title="What does -SNAPSHOT actually mean?"}
- **`1.0.0-SNAPSHOT` (Work in progress):** Tells Maven this build is still changing, so Maven checks remote repositories periodically for newer builds.
- **`1.0.0` (Release — no `-SNAPSHOT`):** Treated as **immutable forever**. Once Maven downloads a release version into your local cache (`~/.m2`), it will never re-download that version again—so never overwrite an already published release tag!
:::

### 2. Where Did Default Paths Come From? (The Super POM)

Wait—look back at `pom.xml` above. Did we write `target/classes` or `src/main/java` or `https://repo.maven.apache.org` anywhere inside it?

No! Every `pom.xml` silently inherits from a built-in ancestor called the **Super POM** packaged inside Maven itself (just like every Java class silently extends `java.lang.Object`). To see your full merged configuration, run:

```bash
mvn help:effective-pom
```

Maven prints the combined XML showing every default folder, Maven Central URL, and default plugin already wired in for you.

---

## 04. Dependency Scopes: Who Needs Which JAR When?

Adding a library under `<dependencies>` raises an important question: **does your code need that JAR only while compiling, only while running tests, only at runtime, or everywhere?**

Maven controls that through `<scope>`:

| Scope | Compile (`src/main`) | Test (`src/test`) | Runtime | Packaged into JAR? | Typical Example |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`compile`** *(default)* | Yes | Yes | Yes | Yes | Jackson, Guava |
| **`provided`** | Yes | Yes | No | No | Lombok, Servlet API |
| **`runtime`** | No | Yes | Yes | Yes | PostgreSQL JDBC Driver |
| **`test`** | No | Yes | No | No | JUnit 5, Mockito |
| **`system`** | Yes | Yes | No | No | Local JAR via hardcoded path *(avoid)* |
| **`import`** | N/A | N/A | N/A | No | Spring BOM inside `<dependencyManagement>` |

Let's look at why `provided` and `runtime` matter so much in real backends:

- **Why `provided` exists (Lombok & Tomcat):** Project Lombok only runs during compilation to generate boilerplate getters and constructors. Once `.class` files exist, Lombok isn't needed while running the app—so `<scope>provided</scope>` keeps it out of your final JAR. Same for `servlet-api.jar` if deploying a WAR to external Tomcat (avoiding duplicate-class conflicts).
- **Why `runtime` exists (PostgreSQL Driver):** Suppose you add the Postgres driver:

```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.7.3</version>
    <scope>runtime</scope>
</dependency>
```

Your Java services should talk strictly to standard `java.sql.Connection` and `PreparedStatement` interfaces—never `org.postgresql.PGConnection` directly. Setting `<scope>runtime</scope>` stops the compiler from letting anyone accidentally import Postgres-specific classes, while still packing the driver JAR so your app connects cleanly when it starts!

:::solution{title="Checkpoint: If JUnit 5 is missing <scope>test</scope>, what happens?"}
Maven defaults the scope to **`compile`**. That means JUnit gets bundled straight into your production artifact and is even visible inside `src/main/java`—bloating your deployment and letting test helpers accidentally leak into production code!
:::

---

## 05. How Maven Works Under the Hood (Plugins & Lifecycles)

Here is a surprise that clears up 90% of confusion about Maven:

> **Maven Core itself doesn't know how to compile Java, run JUnit tests, or build a JAR file.**

Maven Core is simply a **project coordinator**. Its only four jobs are:
1. Reading `pom.xml` and merging it with the Super POM.
2. Downloading dependencies into your local cache (`~/.m2/repository`).
3. Stepping through lifecycle phases in order.
4. Calling **Plugins** to do the real work at each step.

![Maven Engine Architecture](/images/content/backend-distributed-systems/maven/backend-distributed-systems_maven_mod-01_lesson-1.1_maven-engine-architecture.svg "Maven Engine Architecture: POM Parsing, Dependency Resolution Graph, Repositories, Lifecycle Pipeline & Plugin Bindings")

### The 3 Built-In Lifecycles

Maven ships with three completely independent lifecycles:

```text
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│      clean      │       │     default     │       │      site       │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ Wipes target/   │       │ Compiles, tests,│       │ Builds HTML docs│
│ build output    │       │ packages, installs│     │ & reports       │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

Running `mvn clean` runs *only* the `clean` lifecycle. To wipe old files *and* build fresh ones, chain both: `mvn clean package`.

### The Default Assembly Line & Golden Rule

Think of the `default` lifecycle as a strict factory assembly line:

```text
  [validate]  ──▶ Verifies pom.xml and project structure are valid
      │
      ▼
  [compile]   ──▶ Compiles src/main/java into target/classes
      │
      ▼
  [test]      ──▶ Runs unit tests via Surefire (halts immediately on failure!)
      │
      ▼
  [package]   ──▶ Bundles compiled classes + resources into a JAR or WAR
      │
      ▼
  [verify]    ──▶ Runs integration tests (Failsafe) and quality checks
      │
      ▼
  [install]   ──▶ Copies the JAR into your local ~/.m2/repository cache
      │
      ▼
  [deploy]    ──▶ Uploads the JAR to a shared remote repo (Nexus/Artifactory)
```

Keep one golden rule in mind: **calling any phase automatically runs every single phase before it.**

So when you run `mvn package`, Maven doesn't skip straight to zipping a JAR—it walks through `validate`, `resources`, `compile`, `testCompile`, `test`, and finally `package`. If even one unit test fails during `test`, the assembly line stops immediately with `BUILD FAILURE`, guaranteeing broken code never gets packaged.

---

## 06. Plugins & Goals (`plugin:goal`)

Each step in that assembly line calls a specific task inside a **Plugin**, written as **`pluginPrefix:goalName`**:
- `compiler:compile` → `compile` goal of `maven-compiler-plugin`
- `surefire:test` → `test` goal of `maven-surefire-plugin`
- `jar:jar` → `jar` goal of `maven-jar-plugin`
- `dependency:tree` → `tree` goal of `maven-dependency-plugin`

You can either run a single goal directly (skipping the assembly line) like `mvn dependency:tree`, or bind custom plugin goals to a phase inside `pom.xml`:

```xml title="pom.xml"
<build>
    <plugins>
        <!-- Target Java 21 -->
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <version>3.13.0</version>
            <configuration>
                <release>21</release>
            </configuration>
        </plugin>

        <!-- Record current Git SHA automatically during initialize phase -->
        <plugin>
            <groupId>io.github.git-commit-id</groupId>
            <artifactId>git-commit-id-maven-plugin</artifactId>
            <version>8.0.2</version>
            <executions>
                <execution>
                    <id>get-the-git-infos</id>
                    <goals>
                        <goal>revision</goal>
                    </goals>
                    <phase>initialize</phase>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>
```

---

## 07. Hands-On: Reading Real Maven Terminal Output

Let's trace what Maven actually prints when you run the three commands you will use most often:

### 1. `mvn clean`
```bash
$ mvn clean
[INFO] --- clean:3.3.2:clean (default-clean) @ payment-gateway ---
[INFO] Deleting E:\projects\payment-gateway\target
[INFO] BUILD SUCCESS
```
`maven-clean-plugin` deletes the entire `target/` directory so stale `.class` files can never haunt your next build.

### 2. `mvn test`
```bash
$ mvn test
[INFO] --- resources:3.3.1:resources (default-resources) @ payment-gateway ---
[INFO] Copying 2 resources from src/main/resources to target/classes
[INFO] --- compiler:3.13.0:compile (default-compile) @ payment-gateway ---
[INFO] Compiling 8 source files with javac [debug release 21] to target/classes
[INFO] --- resources:3.3.1:testResources (default-testResources) @ payment-gateway ---
[INFO] --- compiler:3.13.0:testCompile (default-testCompile) @ payment-gateway ---
[INFO] --- surefire:3.2.5:test (default-test) @ payment-gateway ---
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```
Look at the order in the log: resources → main compile → test resources → test compile → Surefire test execution.

### 3. `mvn package` vs. `mvn install`
```bash
$ mvn install
...
[INFO] --- jar:3.4.1:jar (default-jar) @ payment-gateway ---
[INFO] Building jar: E:\projects\payment-gateway\target\payment-gateway-1.0.0-SNAPSHOT.jar
[INFO] --- install:3.1.2:install (default-install) @ payment-gateway ---
[INFO] Installing ... to C:\Users\user\.m2\repository\com\company\payment\payment-gateway\1.0.0-SNAPSHOT\...
```

- **`mvn package`** builds the JAR inside your project's `target/` folder and stops there.
- **`mvn install`** builds the JAR in `target/` **and copies it into `~/.m2/repository`** so *other* Maven projects on your laptop can depend on it locally without pushing to a remote server.

:::solution{title="Checkpoint: If you edit a Java file and run mvn compile, did your unit tests run?"}
**No.** Remember the assembly line order: `compile` comes *before* `test` (`validate → compile → test → package`). Calling `mvn compile` stops right after compiling `src/main/java`. To run unit tests, run `mvn test` (or `mvn package`).
:::

---

## 08. Resolving Dependency Conflicts ("Nearest Wins")

What happens when two libraries pull in different versions of the same third library?

```text
                     Your Project
                     ├── Library-A:1.0
                     │   └── Shared-Lib:1.2  <-- Depth: 2
                     │
                     └── Library-B:2.0
                         └── Intermediate-Lib:3.0
                             └── Shared-Lib:1.0  <-- Depth: 3
```

Ask yourself: **does Maven pick the newer version (`1.2`), or does it just use distance?**

Trick question—Maven does **not** compare version numbers (`1.2` vs `1.0`)! It uses **"Nearest Definition Wins"**:
- `Shared-Lib:1.2` sits **2 hops** away from your `pom.xml`.
- `Shared-Lib:1.0` sits **3 hops** away.
- Because `1.2` is closer, Maven selects `1.2`. (Even if `1.0` had been at depth 2 and `9.9` at depth 3, **`1.0` would win!**)
- **What if both sit at the exact same depth?** Then **First Declared Wins**—whichever dependency appears higher up inside your `pom.xml` wins.

When a weird `NoSuchMethodError` strikes at runtime, run:

```bash
mvn dependency:tree -Dverbose
```

Maven marks omitted versions clearly with `(omitted for conflict with ...)`. To lock down one version everywhere regardless of depth, pin it inside `<dependencyManagement>`:

```xml title="pom.xml"
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>com.company.common</groupId>
            <artifactId>shared-lib</artifactId>
            <version>1.2</version>
        </dependency>
    </dependencies>
</dependencyManagement>
```

`<dependencyManagement>` doesn't add the JAR to your classpath by itself—it acts like a central version price list whenever anything pulls `shared-lib` in.

---

## 09. Production Checklist & Quick Check

Before committing a `pom.xml` in a team project, keep three habits locked in:
1. **Commit the Maven Wrapper (`mvn wrapper:wrapper`):** Generates `./mvnw`, `mvnw.cmd`, and `.mvn/wrapper/maven-wrapper.properties` so teammates and CI run the exact same Maven version without installing anything globally.
2. **Never use open version ranges (`[1.0, 2.0)`):** A third-party push on Friday night can silently break your Monday build. Always pin explicit versions.
3. **Add `maven-enforcer-plugin` (`<dependencyConvergence/>`)** on large microservices so conflicting transitive versions fail the build early instead of crashing in production.

### Quick Check

1. What is the practical difference between `<scope>provided</scope>` and `<scope>runtime</scope>`?
2. Library X (at depth 2) brings in `guava:20.0`, while Library Y (at depth 3) brings in `guava:32.1`. Which version does Maven put on your classpath?

:::solution{title="Check Your Answers"}
1. **`provided`** is available during compiling and testing, then excluded from the final JAR (e.g., Lombok). **`runtime`** is hidden during compiling (`src/main/java` cannot import driver internals directly) and bundled for runtime execution (e.g., Postgres JDBC driver).
2. **`guava:20.0`**, because Maven follows **Nearest Definition Wins** (depth 2 beats depth 3), even though `32.1` is a higher version number!
:::

---

## 10. What Comes Next?

Now you can scaffold, build, test, and package any Java project cleanly with `pom.xml` and `./mvnw`. Next, before we connect our builds to Spring Boot CLI operations, how do teams track every edit to `pom.xml` and Java source files safely across dozens of engineers without overwriting each other's work?

In **Lesson 1.2**, we open the hood on **Git Architecture & Production Workflows**—blobs, trees, commits, branches, rebasing, and recovering "lost" work with `git reflog`.

---

## 11. References & Official Docs

- [Apache Maven — Introduction to the Standard Directory Layout](https://maven.apache.org/guides/introduction/introduction-to-the-standard-directory-layout.html)
- [Apache Maven — Introduction to the Build Lifecycle](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)
- [Apache Maven — Introduction to the Dependency Mechanism (Scopes & Nearest Wins)](https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html)
- [Apache Maven — POM Reference](https://maven.apache.org/pom.html)

---

## 12. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`pom.xml`** | Project Object Model file declaring a project's GAV coordinates, dependencies, plugins, and Java version. |
| **GAV Coordinates** | The `groupId`, `artifactId`, and `version` trio that uniquely identifies a Java artifact. |
| **Super POM** | Built-in base POM inherited silently by every Maven project, providing default directories and repositories. |
| **Dependency Scope** | Rule (`compile`, `provided`, `runtime`, `test`, `import`) controlling when a JAR sits on the classpath and whether it ships in the package. |
| **Lifecycle Phase** | A stage on Maven's assembly line (`validate`, `compile`, `test`, `package`, `install`, `deploy`). |
| **Plugin & Goal** | Modular worker (`compiler`, `surefire`, `jar`) whose specific executable task (`compile`, `test`, `jar`) binds to a lifecycle phase. |
| **Maven Wrapper (`./mvnw`)** | Scripts committed into Git that download and run the team's exact pinned Maven version automatically. |
