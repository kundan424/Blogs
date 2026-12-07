---
title: "Maven & pom.xml"
slug: maven-architecture-jar-dependencies-pom-xml-spring-boot
subject: backend-distributed-systems
abstract: "Deep dive into Apache Maven and Spring Boot project structure—covering JAR files, Library vs. Application JARs, Classpath, why manual dependency management fails, Maven folder conventions, target/ bytecode, pom.xml (GAV, properties, dependencies, scope, plugins), mvnrepository.com transitive dependencies, and Parent / Super POM inheritance."
tags:
  - spring-boot
  - java
  - maven
  - dependency-management
  - pom-xml
  - jar
  - project-structure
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
  lesson: "1.3"
---

# Maven & pom.xml

When you generated your first Spring Boot project in Lesson 1.2, you picked **Maven** as the project tool and saw unfamiliar items appear in IntelliJ IDEA: `src/main/java`, `src/test/java`, `target/`, `External Libraries`, and a `pom.xml` file.

Real-world Java projects rely on a **project management tool** (most commonly **Maven** or **Gradle**) to stay organized, compile cleanly, download third-party libraries, and package runnable builds. Maven is the most widely adopted choice across Java teams and straightforward to understand once you see *what problem it solves*.

Before diving into Maven itself, however, we need to understand **JAR files**—because almost everything Maven automates revolves around creating, sharing, and consuming `.jar` files.

---

## 1. Why `.jar` Files Exist (Beyond Single-File Java Programs)

In a tiny Core Java example, the compilation flow looks simple:

```text
Demo.java  --->  javac Compiler  --->  Demo.class (Bytecode)  --->  JVM executes
```

Now scale up to a real project (console-based or web-based) with classes like `Order.java`, `User.java`, `Payment.java`, and dozens more:
- Compiling each file produces `Order.class`, `User.class`, `Payment.class`, alongside non-code assets like images and `.properties` files.
- Suppose you want to share this project with a teammate:
  - Emailing individual `.class` files forces them to download and wire every single file manually.
  - Simply zipping a folder is brittle: files get missed, images or `.properties` files break, and your teammate may organize packages differently—across hundreds of classes, everything falls apart.

Java solves this cleanly with **JAR (Java Archive)** files.

A **`.jar` file** is essentially a specialized archive package containing:
- All your compiled **`.class` bytecode files**
- **Resources** (images, config files, `.properties`)
- Preserved **folder & package hierarchy**

### Two Reasons We Use `.jar` Files
1. **Share your own Java code easily:** Package a reusable module (for example, `calculator.jar`) and let others drop it straight into their projects.
2. **Consume third-party libraries as dependencies:** Connecting a Java app to MySQL doesn't require writing a database driver from scratch—you attach a third-party `mysql-connector.jar` library.

---

## 2. Library vs. Application JARs (And How the Classpath Works)

An important distinction in Java & Maven is the difference between building a **Library** and building an **Application**:

| Aspect | Library (`my-library.jar`) | Application (`my-application.jar`) |
| :--- | :--- | :--- |
| **Runnable standalone?** | **No** — has reusable classes/methods, no `main()` entry point | **Yes** — contains a runnable `main()` class (`DemoApplication`) |
| **Third-party dependency JARs inside?** | **No** — contains only your own classes + a `pom.xml` declaring required external libraries | **Yes** — Spring Boot packages an **Executable JAR** bundling required dependency JARs inside |
| **Role when imported** | Becomes a **dependency** inside someone else's application | Deployed and executed directly on a server / JVM |

```text
NON-EXECUTABLE LIBRARY JAR (my-library.jar)
├── Demo.class, User.class
└── pom.xml  --> lists needed dependencies (e.g. mysql-connector.jar)
                 (Consumer resolves those separately via Maven)

EXECUTABLE APPLICATION JAR (my-application.jar)
├── Main.class (contains main()), Demo.class, User.class
└── Bundled dependency JARs (e.g. mysql-connector.jar) -> runs standalone!
```

### How the JVM Finds Third-Party Classes (`Classpath`)

When you write code using external JARs, those third-party JARs already contain pre-compiled `.class` bytecode. At runtime, how does the JVM locate a class or method from a library?

Through the **Classpath**:
1. The JVM checks **your own project's compiled classes** first.
2. If not found there, it searches inside the bytecode of every **third-party `.jar` on the classpath** and executes the matching class/method seamlessly.

---

## 3. Why Manual Dependency Management Breaks Down (Enter Maven)

Suppose your application needs to talk to MySQL. You *could* open a browser, search `"mysql connector jar download"`, visit `mysql.com`, download `mysql-connector-j-9.x.x.jar`, and wire it into your project manually.

For a **single** JAR, manual download feels harmless. In real enterprise projects needing **hundreds of libraries**, four huge problems immediately hit:

1. **Massive manual effort:** Hunting down and downloading dozens or hundreds of `.jar` files one by one wastes hours.
2. **Version mismatches:** Suppose Spring 7 works with Spring Boot 4, while you accidentally download Spring 6 or mix Spring Boot 3 dependencies—things break subtly or fail to compile.
3. **Transitive dependencies:** Library A (`hibernate-core` or `mysql-connector`) relies on Libraries B, C, and D internally, which rely on E and F. Manually tracking every hidden nested dependency is nearly impossible.
4. **Sharing nightmares:** If you ship a library JAR manually, you'd also have to write a plain text file instructing teammates: *"Download these 40 exact library versions yourself before running my code."*

### What Is Maven?

**Apache Maven** is a **Project Management Tool** that eliminates all four headaches. At a high level, Maven automates **four core jobs**:
1. **Standardized Folder Structure:** Enforces one universal project layout across IntelliJ IDEA, Eclipse, and NetBeans so every developer on a team sees the exact same structure.
2. **Compilation:** Compiles your Java source code across the entire project in one click (`compile`).
3. **Packaging (`.jar` / Build Lifecycle):** Executes structured build phases (`clean`, `validate`, `compile`, `test`, `package`, etc.) and produces `.jar` builds cleanly.
4. **Automatic Dependency Downloads:** Reads what dependencies you declare in `pom.xml`, downloads them automatically, and pulls in all **transitive dependencies** for you.

---

## 4. Creating a Plain Maven Project & Exploring the Folder Structure

IntelliJ IDEA comes with **Maven pre-installed**, so you don't even have to configure Maven globally on your OS PATH first (though you can install standalone Apache Maven if desired).

When creating a **New Project** in IntelliJ IDEA (`maven-demo`):
- **Build System:** Pick **Maven** (instead of IntelliJ's native builder or Gradle) so teammates using Eclipse or NetBeans share identical build rules and folder conventions.
- **JDK:** Select your installed Java version (e.g., Java `21` or `23`).
- **Advanced Settings:** Notice `GroupId` (`org.example`) and `ArtifactId` (`maven-demo`).

### Standard Maven Folder Hierarchy

Inside `maven-demo`, only two top-level items truly matter at the start: **`src/`** and **`pom.xml`** (alongside `External Libraries`, which holds your JDK and downloaded dependency JARs):

```text
maven-demo/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── org/example/        <-- Main application Java code (.java)
│   │   │       └── Main.java
│   │   └── resources/              <-- Non-Java assets (.properties, static files)
│   └── test/
│       └── java/                   <-- Unit tests (JUnit / Mockito) mirroring main/
├── target/                         <-- Generated bytecode (.class) & .jar output
├── External Libraries/             <-- JDK + Maven-resolved JARs
└── pom.xml                         <-- Project brain (metadata & dependencies)
```

Key details about this structure:
- **`src/main/java` vs. `org.example`:** Even though IntelliJ displays `org.example` collapsed with a dot, on disk it is nested folders: `org/` → `example/`. (Creating a sibling package `org.example2` immediately reveals `org/` splitting into `example/` and `example2/`.)
- **`src/main/resources`:** Holds non-Java files (config properties, images, HTML templates). In a Spring Boot skeleton generated from `start.spring.io`, this folder comes pre-populated with `static/`, `templates/`, and `application.properties`.
- **`src/test/java`:** Dedicated to automated unit tests (JUnit, Mockito). Good practice mirrors the exact package structure of `src/main/java`—so if `HelloController` lives in `com.example.demo`, its test `HelloControllerTest` lives in `src/test/java/com/example/demo/`.

### What Is the `target/` Folder?

Open IntelliJ's **Maven** tool window → expand **Lifecycle** (`clean`, `validate`, `compile`, `test`, `package`, …):
- Clicking **`compile`** instructs Maven to compile your `.java` source files and create a **`target/`** directory containing `target/classes/` with the mirrored `.class` bytecode files (`Main.class`, `Demo.class`). (Opening a `.class` file in IntelliJ decompiles it back into readable Java preview.)
- Clicking **`package`** compiles, runs through earlier phases, and generates your packaged JAR right inside `target/`: **`target/maven-demo-1.0-SNAPSHOT.jar`**.
- Clicking **`clean`** wipes the `target/` folder completely.

*(Note: Clicking IntelliJ's green **Run** button invokes IntelliJ's runner, which respects Maven's `target/` layout when emitting compiled classes, whereas running Maven's `compile` or `package` lifecycle tasks executes Maven directly.)*

---

## 5. Inside `pom.xml` (Project Object Model)

**`pom.xml`** stands for **Project Object Model** and is the single most important configuration file in a Maven project. It stores everything Maven needs to know about your project—its identity, Java version, plugins, and third-party dependencies.

Here is a minimal `pom.xml` generated for `maven-demo`:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>org.example</groupId>
    <artifactId>maven-demo</artifactId>
    <version>1.0-SNAPSHOT</version>
    <packaging>jar</packaging>

    <properties>
        <maven.compiler.source>23</maven.compiler.source>
        <maven.compiler.target>23</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <author.name>Aditya</author.name>
    </properties>

</project>
```

Let's break down every section carefully:

### 1. Root `<project>`, Schema & `<modelVersion>`
- `<project>` is the required root wrapper of every POM file.
- The `xmlns` / `xsi:schemaLocation` attributes define the **XML Schema rules** (which tags are valid inside `pom.xml`; writing a made-up `<abc></abc>` tag triggers an immediate schema validation error).
- `<modelVersion>4.0.0</modelVersion>` specifies the version of the **POM XML model structure itself** (not your Maven tool version).

### 2. GAV Coordinates (`groupId`, `artifactId`, `version`)
Together, these three tags (**GAV**) uniquely identify your project across the entire Java ecosystem:
- **`<groupId>`:** Identifies the organization or domain creating the project. By Maven convention, organizations reverse their unique domain name—for example, `coderarmy.in` becomes **`in.coderarmy`** (or `in.coderarmy.course`, `in.coderarmy.spring`), while practice projects commonly use `org.example`.
- **`<artifactId>`:** Your specific project name (e.g., `maven-demo`).
- **`<version>`:** Defaults to `1.0-SNAPSHOT` while code is actively in progress (`SNAPSHOT` signals work-in-progress builds that may change or still carry bugs). Remove `-SNAPSHOT` (e.g., `1.0`) once tested and ready for stable release.
- *(Optional)* **`<packaging>`:** `jar` (default if omitted) or `war`.

### 3. `<properties>` (Reusable Key–Value Variables)
Properties act as XML key–value variables (`<key>value</key>`):
- Standard compiler keys set source/target Java levels and UTF-8 encoding (`maven.compiler.source`, `maven.compiler.target`, or `java.version` in Spring Boot).
- You can also define custom properties like `<author.name>Aditya</author.name>` and reference them anywhere in `pom.xml` using `${author.name}`—for instance, setting `<version>1.0-SNAPSHOT-${author.name}</version>` outputs `maven-demo-1.0-SNAPSHOT-Aditya.jar` when packaged!

---

## 6. Downloading Dependencies & Transitive Resolution via `mvnrepository.com`

You never need to memorize Maven coordinates (`groupId`, `artifactId`, `version`) for external libraries. Visit **`mvnrepository.com`**, search for the library you need, choose a battle-tested version (often safer to avoid a brand-new day-zero release with very few adopters), and click the **Maven** tab to copy its XML block.

Let's add both **MySQL Connector** and **Hibernate ORM** inside `<dependencies>`:

```xml
    <dependencies>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <version>9.5.0</version>
            <scope>compile</scope>
        </dependency>

        <dependency>
            <groupId>org.hibernate.orm</groupId>
            <artifactId>hibernate-core</artifactId>
            <version>7.3.6.Final</version>
        </dependency>
    </dependencies>
```

### What Happens When You Click Maven Sync (`Reload`)?
Adding XML lines alone doesn't download the JARs yet—you click IntelliJ's floating **Maven Reload / Sync** icon (`m` refresh icon):
1. Maven downloads `mysql-connector-j:9.5.0` from the internet (or pulls it almost instantaneously from your local Maven cache if downloaded previously).
2. Notice inside **External Libraries** and the **Maven → Dependencies** tree: Maven **also** automatically downloaded `protobuf-java` (`Google Protobuf`) because `mysql-connector-j` depends on it!
3. When you sync `hibernate-core:7.3.6.Final`, Maven automatically pulls in **dozens of nested transitive dependencies** (Jakarta Persistence/Transactions, GlassFish, Eclipse, logging/bytecode helpers) and renders the entire dependency tree cleanly under **Dependencies**.

### Quick Note on `<scope>`
Notice the optional `<scope>` tag inside `<dependency>`:
- **Default (`compile`):** Needed when compiling and running your application code.
- **Other scopes (e.g., `test`):** Needed only during test compilation/execution (like `spring-boot-starter-webmvc-test` in your Spring Boot `pom.xml`), keeping production runtime builds clean.

---

## 7. POM Inheritance & The Global Super POM

Compare our plain Maven `pom.xml` with the Spring Boot `pom.xml` generated by `start.spring.io`:
- Spring Boot adds starter dependencies (`spring-boot-starter-webmvc`, `spring-boot-starter-webmvc-test`), a `<build>` section with Maven **plugins** (used to execute lifecycle goals like `compile` and `package`), and a **`<parent>`** tag.

Why does a tiny 20-line `pom.xml` in `maven-demo` still know *where* on the internet to download dependencies from, *where* `src/main/java` lives, and *which* plugins execute `compile`?

**Because Maven POMs support inheritance—just like `java.lang.Object` in Java!**
- In Java, if a class doesn't explicitly `extends` another class, it implicitly inherits from `java.lang.Object`.
- In Maven, every `pom.xml` that doesn't declare a `<parent>` implicitly inherits from the built-in global **Super POM**. (Spring Boot projects explicitly inherit from `spring-boot-starter-parent`, which itself inherits up to the Super POM.)

To inspect all the hidden configuration inherited by your `pom.xml` in IntelliJ IDEA:
1. Right-click **`pom.xml`** → **Maven → Show Effective POM**.
2. IntelliJ opens `maven-demo-effective-pom.xml`, combining your `pom.xml` tags (`groupId`, `artifactId`, `properties`, `dependencies`) with everything inherited from the **Super POM**:
   - `<repositories>` (default remote repository definitions such as Maven Central)
   - `<pluginRepositories>`
   - `<build>` (default `target/`, `sourceDirectory`, `testSourceDirectory`, `<resources>`, `<testResources>`, and `<pluginManagement>`)

Without POM inheritance, every developer's `pom.xml` would be hundreds of lines of boilerplate before writing line one of Java.

---

## Key Takeaways

- **JARs** package compiled `.class` files, resources, and packages together; **Library JARs** omit external dependencies (relying on `pom.xml`), while Spring Boot **Application JARs** bundle dependencies into executable builds loaded via the JVM **Classpath**.
- **Maven** is a project management tool providing 4 pillars: standard directory layout (`src/main/java`, `src/main/resources`, `src/test/java`, `target/`), one-click compilation, lifecycle packaging, and automatic dependency + transitive dependency resolution.
- **`pom.xml`** defines project identity (**GAV**: `groupId`, `artifactId`, `version`), `${property}` variables, `<dependencies>` sourced from `mvnrepository.com`, `<scope>`, and `<build>` plugins.
- **POM Inheritance:** Every POM inherits default repositories, directories, and build settings from its `<parent>` or the global **Super POM** (visible anytime via **Show Effective POM**).
