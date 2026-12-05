---
title: "Complete Docker & Multi-Container Docker Compose Guide: From Zero to Spring Boot + PostgreSQL"
slug: docker-complete-guide-containers-spring-boot-docker-compose
subject: devops-cloud-infrastructure
abstract: "An end-to-end, zero-skips engineering walkthrough of Docker: why containerization replaced manual setups and heavy Virtual Machines, Docker Engine & CLI lifecycle commands, Client–Daemon–Registry architecture, running OpenJDK/JShell, containerizing Spring Boot manually and via Dockerfile, and orchestrating multi-container Spring Boot + PostgreSQL stacks with Docker Compose, custom bridge networks, and persistent volumes."
tags:
  - docker
  - docker-compose
  - devops
  - containers
  - dockerfile
  - spring-boot
  - postgresql
  - cloud-infrastructure
published: true
publishDate: Dec 05, 2026
updatedDate: Dec 05, 2026
readTime: 32m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: guide
learningPath:
  slug: docker-container-runtime-mastery
  name: "Docker & Container Runtime Mastery"
  module: "docker-mod-02"
  moduleName: "Practical Docker, Spring Boot & Docker Compose"
  lesson: "2.1"
---

# Complete Docker & Multi-Container Docker Compose Guide: From Zero to Spring Boot + PostgreSQL

Docker is one of the most important tools in modern software engineering. Before diving into commands, flags, or configuration files, you need to understand the exact progression of problems and solutions that led the industry to Docker—and then practice every command, Spring Boot example, debugging step, and multi-container setup in parallel.

:::callout{type="tip" title="How to Study This Guide"}
Do not read this passively like a textbook. Run every command, inspect every error, and build both Spring Boot projects (`rest-demo` and `student-app`) alongside each section. Container concepts click fastest the moment you watch a port conflict, a `localhost` DNS failure, or an ephemeral volume reset happen on your own machine—and then fix it yourself.
:::

Here is the complete path we will follow from start to finish:
1. **Why Docker Exists:** The "It works on my machine" failure across Development, Testing, and Ops teams.
2. **First Solution — Virtualization:** How computers execute software, Hypervisors, Guest OS VMs, snapshots, and why VMs become heavy and expensive.
3. **Second Solution — Containerization & Docker Components:** The shipping container analogy, how containers share a single Host OS, and Docker's eight core building blocks.
4. **Setup & Environments:** Installing Docker Desktop (WSL / macOS VM layer / native Linux), RAM expectations, and zero-install **Play with Docker** labs.
5. **Docker Desktop & Core CLI Lifecycle:** Searching Official vs. Verified images, `hello-world`, `docker ps`, `docker images`, `docker --help`, and decomposing `docker run` into `search` → `pull` → `create` → `start` → `stop` → `pause` → `rm` → `rmi`.
6. **Docker Architecture:** How the Docker Client (`docker`), REST API, Docker Daemon (`dockerd`), and Public/Private Registries work together.
7. **Running OpenJDK & `jshell` in a Container:** CPU architecture awareness (`arm64` vs. `amd64`), `-d` vs. `-it`, and running an interactive Java REPL inside Docker.
8. **Manual Spring Boot Containerization (`rest-demo`):** Building a Spring Web JAR, fixing port conflicts, using `docker exec` and `docker cp`, discovering the `docker commit` default-command trap (`v1`), overriding `CMD` (`v2`), and publishing ports with `-p`.
9. **Automating Image Builds with `Dockerfile` (`v3`):** Writing `FROM`, `ADD`, `ENTRYPOINT`, using `.dockerignore`, and leveraging BuildKit caching with `docker build`.
10. **Multi-Container Apps with Docker Compose (`student-app` + PostgreSQL):** Wiring Spring Data JPA + PostgreSQL + `data.sql`, writing `docker-compose.yml`, and debugging every real failure (`localhost` vs. service DNS, `-DskipTests`, custom bridge networks, and container port mismatches).
11. **Data Persistence with Docker Volumes:** Proving how container restarts wipe newly saved database rows—and configuring named Docker volumes so state survives `docker compose down` and `up`.

---

## 01. Why Docker Exists: The "It Works on My Machine" Problem

As a software developer, your job is to build applications—most often **web applications deployed to the cloud**—that millions of users can access from anywhere.

Look at what happens while building even a standard web application on your own laptop:
1. You write the backend and API code.
2. You install and configure a **web server**.
3. You install and connect a **database** (such as MySQL, PostgreSQL, or MongoDB).
4. You apply dozens of local configuration settings, install runtime tools and libraries, and run your tests.

Weeks or months later, everything finally runs cleanly on your machine. You feel great—until you hand that project to someone else.

### Three Handoff Failures Across Software Teams

```text
  YOUR LAPTOP                  TEAMMATE / QA                  PRODUCTION / OPS
┌──────────────┐             ┌──────────────┐               ┌──────────────────┐
│ App Code     │  "Zip/Git"  │ App Code     │   "Hand-off   │ App Code         │
│ Web Server   │────────────▶│ Missing DB?  │   on Friday"  │ Heavy Linux Srv  │
│ Postgres DB  │             │ Wrong OS?    │──────────────▶│ Different Kernel │
│ Custom Env   │             │ Config Drift │               │ Saturday Call!   │
└──────────────┘             └──────────────┘               └──────────────────┘
  Works here!                 "Not working!"                 Outage in prod!
```

1. **Sharing With Your Teammates:**
   You are not just handing off source code—they do not have to rewrite your code—but they *do* have to replicate your entire environment: web server, database engine, versions, and configuration flags. If even a single configuration value does not match, the project fails on their laptop, and you end up saying the infamous phrase: *"It works on my machine."*
2. **Handing Off to the Testing Team:**
   Companies split work across **Development**, **Testing**, and **Operations (Ops)** teams. Testers must install every piece of software and configuration again before they can test anything. Worse, even if every setting matches on paper, **underlying OS and hardware differences** break things—for example, you built on **Windows** while testers run **macOS** or **Linux**, and an OS-specific behavior stops working.
3. **Deploying via Ops to Production:**
   Once QA finishes, the **Ops team** must deploy the application to production. Developers write code on standalone laptops or desktops, whereas production runs on **heavy servers** with different operating systems and hardware profiles. If you hand over the release on Friday afternoon and a subtle configuration mismatch breaks startup, Ops will call you on Saturday morning to troubleshoot.

### Why Manuals and "Copying the `C:` Drive" Fail

At first, teams tried solving this with **setup manuals**: a document listing every software dependency, version, and configuration step. That consumes huge amounts of time at every stage and still fails whenever humans miss a step.

Now consider a thought experiment: *Instead of giving teammates just the project code and a setup guide, why not hand over your entire Windows `C:` drive—where your OS, web server, database, configurations, and working project all live together?*

Three immediate problems stop that idea dead:
1. **You cannot simply copy an OS from one physical machine to another** and expect it to boot cleanly.
2. **Hardware and driver bindings differ** between your laptop and someone else's desktop or server.
3. **Different target operating systems** (for example, macOS or Linux machines) cannot run your Windows `C:` drive at all.

Historically, engineering teams actually worked the painful manual way—building code and repeating installation and configuration at every Dev → QA → Ops handoff—until **Virtualization** offered a real solution.

---

## 02. First Solution: Hardware Virtualization & Virtual Machines

Before understanding how Virtualization solves the environment problem, trace how *any* computing device—your mobile phone, laptop, desktop, or production server—actually executes programs.

### How a Standard Computer Stack Works

Every machine has three fundamental layers:

```text
┌────────────────────────────────────────────────────────┐
│ User                                                   │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│ Application / Software (e.g., Calculator, Web Server)  │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│ Operating System (Windows, Linux, macOS)               │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│ Physical Hardware (CPU, RAM, Motherboard, Disk)        │
└────────────────────────────────────────────────────────┘
```

1. **Physical Hardware:** The real silicon—CPU, RAM, motherboard, storage, and network cards.
2. **Operating System (OS):** Neither users nor applications talk directly to raw hardware. You need an OS (Windows, Linux, macOS) in between. That is why when you buy a laptop, you pay for two things: the hardware *and* the bundled OS license (even when vendors market it as "included free").
3. **Software / Applications:** In daily work, you do not ask the OS directly to add two numbers—you open a **Calculator** application (even noting that early iPads famously shipped without a built-in calculator until you installed one). The execution flow is always: **User → Software → OS → Physical Hardware**.

### Dual Boot vs. Simultaneous Virtualization

Suppose your laptop runs **Windows**, and you also want **Ubuntu Linux**.
- **Dual Boot:** You can install both Windows and Ubuntu on the same physical hard drive, **but you can run only one OS at a time**.
- **Virtualization:** You run **two (or more) operating systems simultaneously** on the same machine.

Wait—if you try to install Ubuntu directly on top of Windows, Ubuntu objects: *"I am an operating system; I need hardware, not another OS!"*

Virtualization solves this by faking the hardware layer:
- You keep **Physical Hardware** at the bottom and your **Host OS** (e.g., Windows) above it.
- On top of the Host OS, you install a **Hypervisor** (virtual machine software such as **VMware** or **VirtualBox**).
- The Hypervisor presents **Virtual Hardware**—a **Virtual Machine (VM)**—software pretending to be a real CPU, RAM, and disk.
- On top of that Virtual Machine, you install a **Guest OS** (such as Ubuntu), and inside Ubuntu you install your web server, database, configurations, and applications.

```text
  Calculator App (inside Ubuntu)
         │
         ▼
  Guest OS (Ubuntu Linux)
         │
         ▼
  Hypervisor / Virtual Machine (VMware, VirtualBox — Virtual Hardware)
         │
         ▼
  Host OS (Windows)
         │
         ▼
  Physical Hardware (CPU, RAM, Motherboard)
```

Whenever you add two numbers in Ubuntu's Calculator, your operation travels down `App → Guest OS → Hypervisor → Host OS → Physical Hardware`. Crucially, however, **Ubuntu depends only on the standardized virtual hardware**, not directly on your laptop's physical hardware!

### Solving the Handoff Problem with VM Images

Because the Guest OS runs on top of virtual hardware (software), you can **save a running snapshot of that entire Guest OS**—called a **VM Image**. Stripping away transient in-memory execution state leaves a portable image file containing Ubuntu + web server + database + configurations + your working application.

Now, instead of shipping raw code and setup checklists:
1. Build your app inside the Ubuntu Guest OS.
2. Save the Guest OS as a **VM Image** file.
3. Share that image file with teammates, QA, and Production Ops.
4. Every team installs the same Hypervisor (e.g., VMware) and boots your image. Because the virtual hardware layer is identical everywhere, **if it works on your machine, it works on theirs**.

### Historical Context (1960s–1970s): Server Consolidation & Isolation

Virtualization did not originally become famous just to solve developer handoffs. Back in the 1960s and 1970s (and in modern data centers), physical servers packed massive CPU cores and huge RAM pools. Running only one application on an entire physical server wasted most of that capacity.

Yet installing multiple unrelated applications directly on the same OS created severe security hazards—for instance, running a **banking application** and a **crypto exchange** inside the exact same OS instance allows one process to threaten or inspect the other. By placing a **Hypervisor** on the server and running **multiple isolated Guest OS VMs** (one app per Guest OS), organizations achieved strong isolation *and* high hardware utilization.

### Where Virtual Machines Fall Short

Virtualization works, but it introduces three major drawbacks:

1. **Heavy RAM & CPU Overhead:** To ship one application, you are shipping and running an **entire second operating system**. Even on an Intel Core i7 laptop, running Windows + an Ubuntu Guest OS slows the system down—and running five or six Guest OS VMs for five or six microservices wastes gigabytes of RAM and CPU cycles just keeping extra kernels alive.
2. **Slow Startup Times:** Booting a full Guest OS from an image takes noticeable time every time QA or Ops starts it.
3. **OS Licensing Costs:** If your Host OS is Windows and your Guest OS is also Windows, you pay for **another Windows license**. Proprietary enterprise Linux distributions likewise require paid support and licensing per OS instance.

---

## 03. Second Solution: Containerization & What Docker Really Is

To eliminate running multiple heavy Guest OSes, the industry moved to **Containerization**.

### The Shipping Industry Analogy

Think about how global shipping solved cargo transport:
- **Before containers:** Suppose you want to send 10 boxes overseas by sea. You pack the 10 boxes, load them onto a truck, drive to the source port, **unpack and re-box them into waterproof crates** for the ocean ship, sail to the destination port, unpack again, reload onto a destination truck, and finally deliver them. Every transfer duplicates manual labor and risk.
- **With intermodal shipping containers:** At the source warehouse, you pack all 10 boxes **once inside a standardized container**. That exact container goes onto a truck, gets **docked directly onto the ship** at the source port, sails across the ocean, **undocks directly onto a truck** at the destination port, and reaches the customer—**zero unboxing or reboxing anywhere in between**.

Software containerization applies this exact principle to applications.

### Software Containerization Architecture

Compare Virtualization and Containerization side by side:

```text
      VIRTUAL MACHINES (VMs)                      CONTAINERS (DOCKER)
┌───────────┐ ┌───────────┐               ┌───────────┐ ┌───────────┐
│   App A   │ │   App B   │               │   App A   │ │   App B   │
│ Bins/Libs │ │ Bins/Libs │               │ Bins/Libs │ │ Bins/Libs │
├───────────┤ ├───────────┤               └─────┬─────┘ └─────┬─────┘
│ Guest OS  │ │ Guest OS  │                     │             │
│ (Ubuntu)  │ │ (Windows) │               ┌─────┴─────────────┴─────┐
└─────┬─────┘ └─────┬─────┘               │ Container Engine        │
      └──────┬──────┘                     │ (Docker / Podman)       │
┌────────────┴────────────┐               ├─────────────────────────┤
│ Hypervisor (VMware)     │               │ Host Operating System   │
├─────────────────────────┤               │ (Single Shared OS!)     │
├─────────────────────────┤               ├─────────────────────────┤
│ Host OS                 │               │ Physical Hardware       │
├─────────────────────────┤               └─────────────────────────┘
│ Physical Hardware       │
└─────────────────────────┘
```

With **Containerization** (implemented by tools such as **Docker** or **Podman**):
- You run **Physical Hardware → a single Host OS → Containerization Software (Docker)**.
- Instead of building directly on your Host OS, you build and run your software inside an isolated **Container** holding your compiler, web server, database drivers/tools, configuration, and application.
- You ship that **Container Image** from your laptop → Testing → Production servers → Cloud platforms (nearly every cloud provider supports Docker natively).
- The only prerequisite on any colleague's, tester's, or server's machine is **installing Docker once**—a single tool install, after which the container runs identically everywhere.

### Six Core Advantages of Containers

1. **Isolation:** Each container runs in its own isolated boundary; App A cannot interfere with App B even though both share the same Host OS.
2. **Lightweight (Low Resource Footprint):** Because there is only **one Host OS**, you save the gigabytes of RAM and CPU cycles that multiple Guest OS kernels would consume.
3. **Fast Startup:** Containers do not boot a full operating system; they start in a fraction of a second.
4. **Security & Safety:** Runtime isolation restricts processes inside each container from reaching across boundaries.
5. **Portability & Consistency:** Just like standardized shipping containers, a container built on your workstation runs the exact same way on QA laptops, staging servers, production machines, and cloud infrastructure.
6. **Horizontal Scalability:** Because an image is a lightweight blueprint, you can launch multiple identical container instances on demand to scale traffic.

### What Is Docker? Its 8 Core Components

**Docker** is a platform and ecosystem of tools for achieving containerization. Mastering Docker means understanding the eight components that work together:

| Component | Role in the Docker Ecosystem |
| :--- | :--- |
| **1. Docker Engine** | The core runtime responsible for building, running, and managing containers, along with CLI interaction. |
| **2. Containers** | Isolated execution environments where your applications actually run. |
| **3. Images** | Lightweight, read-only blueprints (snapshots) saved from a configured environment. You share an **Image**, not a live running process; one image can spawn one or many containers. |
| **4. `Dockerfile`** | A plain-text script specifying step-by-step build instructions, dependencies, files, and startup commands. Docker is smart, but it cannot guess your app's requirements unless you declare them in a `Dockerfile`. |
| **5. Docker Hub** | A cloud registry hosting pre-built official and community images (Tomcat, MongoDB, OpenJDK, Nginx, etc.) so you never have to visit individual vendor websites manually. |
| **6. Networking** | Every container gets its own isolated virtual network. Publishing/exposing ports lets external host tools (like Chrome on your laptop) or sibling containers communicate with it. |
| **7. Volumes** | Persistent storage mapped outside ephemeral container filesystems so application or database data survives restarts and container removals. |
| **8. Docker Compose** | Orchestration tooling for running, wiring, starting, and stopping multi-container applications (such as App + Database) with one command. |

---

## 04. Installing & Setting Up Docker (Local & Play with Docker)

### Checking Whether Docker Is Already Installed

Open your terminal (`cmd` on Windows, `Terminal` on macOS/Linux) and run:

```bash
docker version
```

If Docker is not installed yet on Windows, you will see:

```text
'docker' is not recognized as an internal or external command,
operable program or batch file.
```

### Why Docker Desktop Exists (Linux Origins, Windows WSL & macOS)

Docker started natively on **Linux** (built on Linux container primitives). Because Windows and macOS kernels do not run Linux containers directly:
- **On Linux:** You install Docker Engine directly using your package manager via official terminal commands.
- **On Windows & macOS:** You install **Docker Desktop**. Under the hood, Docker Desktop provisions the required Linux compatibility layer—using **WSL (Windows Subsystem for Linux)** on Windows and a lightweight Linux VM layer on macOS (available separately for **Intel** and **Apple Silicon** chips)—and gives you both the CLI and a clean desktop dashboard.

### Installation Steps & System Memory Note

1. Search for **Docker download** (`docker.com`), choose your OS (**Windows**, **Mac — Intel / Apple chip**, or **Linux**), and download **Docker Desktop**.
2. Run the installer (`Docker Desktop Installer.exe` on Windows or `.dmg` on macOS), accept defaults, and click **Close** once installation finishes.
3. **Important RAM Expectation:** Docker Desktop plus active containers uses significant memory (even checking Windows Task Manager during installation/recording shows heavy RAM consumption). **16 GB RAM is recommended on Windows** for smooth Docker workflows; 8 GB RAM works, though the machine can lag once multiple containers start.

### Zero-Install Browser Alternative: Play with Docker

If your laptop lacks RAM or you do not want to install Docker locally right away:
1. Search for **Docker Labs** (`labs.play-with-docker.com`).
2. Sign in with a free Docker Hub account and click **Start**.
3. You get an instant cloud-hosted terminal session where standard Docker commands work immediately:

```bash
docker images
# REPOSITORY   TAG       IMAGE ID   CREATED   SIZE
# (empty initially)
```

:::callout{type="warning" title="Play with Docker 4-Hour Session Limit"}
Each **Play with Docker** session expires automatically after **4 hours**, wiping your temporary workspace. It is great for quick command experiments, whereas multi-day development and Spring Boot projects are best run locally on Docker Desktop.
:::

### First Launch & Verifying Your Local Setup

1. Open **Docker Desktop**. You can sign in to sync settings across machines, or click **Continue without signing in** and skip the role onboarding survey until **Docker Engine running** appears.
2. In the **Images** tab search bar, search `ubuntu` and click **Pull** (equivalent to `docker pull ubuntu`). Notice how compact the base image is (**~77 MB**), whereas running active containers consumes RAM.
3. Return to your terminal. **Important:** If an old `cmd` window was open *before* installation, it may still say `docker` is unrecognized because its `PATH` has not refreshed. Open a **fresh terminal** and run:

```bash
docker version
```

You should see both **Client** and **Server (Docker Engine)** versions printed (e.g., `24.0.6`).

---

## 05. Docker Desktop UI & Core Docker CLI Lifecycle Commands

Now explore both the **Docker Desktop GUI** and the **Docker CLI** (the same commands work on Windows `cmd`/PowerShell and macOS/Linux Terminal).

### Navigating Docker Desktop & Image Trust Badges

Inside Docker Desktop's **Search images to run** bar, search `mysql`:
- **Docker Official Image** (`mysql`): Curated, official upstream image—always prefer official images when available.
- **Verified Publisher** (e.g., `circleci/...`): Verified organization account.
- **Sponsored OSS** / **Community Images**: Unverified or third-party uploads—check carefully before trusting.

You can also inspect **download counts**, **stars**, and **Tags** (image versions—for example, `latest` always points to the current newest release until a newer version replaces it).

If you click **Pull** on `mysql` and then **Run**, notice that `mysql` starts briefly and **exits immediately** because MySQL requires database environment configuration (such as a root password) to stay up.

Now test deleting that `mysql` image directly in the UI while the stopped container still exists:

```text
Error: image mysql:latest is in use
```

**Core Rule:** You cannot delete an image while any container (even a **stopped/exited** container) still references it. Delete the **container** first, then delete the **image**.

### Running Your First CLI Container: `hello-world`

The `hello-world` image is a tiny **~13 KB** image (built from a small C program) created specifically for verifying Docker:

```bash
docker run hello-world
```

Watch every step Docker prints:

```text
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
...
Pull complete
Digest: sha256:...
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.
...
```

Look closely at what happened:
1. You wrote `hello-world` without a tag, so Docker appended the default tag **`:latest`**. (To pull a specific version, write `image:tag`, such as `openjdk:22-jdk`).
2. `Unable to find image 'hello-world:latest' locally` → Docker automatically checked local cache, found nothing, and **pulled** it from **Docker Hub** (`hub.docker.com`), where popular official images (`nginx`, `mongo`, `alpine`, `node`, `redis`, `openjdk`, `ubuntu`) live.
3. Docker created a container, executed the `hello` binary, printed the greeting, and exited.

### Inspecting Containers & Images (`docker ps`, `docker ps -a`, `docker images`)

Check running containers:

```bash
docker ps
```

It returns an empty table because `hello-world` completed its work and **exited**. To see **all** containers—both running and stopped—add `-a` (`--all`):

```bash
docker ps -a
```

```text
CONTAINER ID   IMAGE         COMMAND    CREATED         STATUS                     PORTS     NAMES
a1b2c3d4e5f6   hello-world   "/hello"   4 minutes ago   Exited (0) 4 minutes ago             nice_borg
```

Notice two important fields:
- **`CONTAINER ID`:** Unique identifier generated for *each* container run.
- **`NAMES`:** Because we did not pass `--name`, Docker generated a random two-word name (like `nice_borg`). Naming containers explicitly becomes essential once you manage multiple containers.

List locally cached images:

```bash
docker images
```

```text
REPOSITORY    TAG       IMAGE ID       CREATED        SIZE
hello-world   latest    ...            ...            13.3kB
```

### Tour of `docker --help`

Whenever you forget flags or subcommands, run:

```bash
docker --help
```

Key everyday commands highlighted in the help output:
- `run` — Create and run a new container from an image.
- `exec` — Execute a command inside an already-running container.
- `ps` — List containers (`-a` includes stopped ones).
- `build` — Build an image from a `Dockerfile`.
- `pull` / `push` — Download an image from or upload your image to a registry (like Docker Hub).
- `images` — List local images.
- `login` / `logout` — Authenticate with a Docker registry from the CLI.
- `search` — Search Docker Hub for images from the terminal.
- `version` / `info` — Inspect Docker version and system runtime details.
- `start` / `stop` / `pause` — Control container lifecycle states.
- `rm` / `rmi` — Remove containers (`rm`) or images (`rmi`).

### Removing Containers vs. Images (And Why Order Matters)

Suppose you run `docker run hello-world` again (creating a new container ID, e.g., starting with `bad...`) and try removing the image immediately:

```bash
docker rmi <IMAGE_ID>
```

Docker blocks you with an error:

```text
Error response from daemon: conflict: unable to delete <IMAGE_ID> (must be forced) - image is being used by stopped container bad...
```

Remove the container **first**, verify `docker ps -a` is empty, and *then* remove the image:

```bash
# 1. Remove the stopped container using its Container ID
docker rm bad...
docker ps -a   # Verify empty

# 2. Now remove the image using its Image ID
docker rmi <IMAGE_ID>
docker images  # Verify empty
```

Also note: every time you run `docker run hello-world`, Docker reuses the same **Image ID**, but creates a brand-new container with a **brand-new Container ID**.

### Deconstructing `docker run` Step-by-Step

While `docker run` is convenient, it actually combines multiple distinct lifecycle commands under the hood. Execute them one by one to see every phase:

```bash
# Step 1: Search Docker Hub (OFFICIAL column "[OK]" marks official images)
docker search hello-world

# Step 2: Pull the image without creating a container yet
docker pull hello-world
docker images       # Image is present
docker ps -a        # Still no containers!

# Step 3: Create a container (prints the full 64-character Container ID)
docker create hello-world
docker ps -a        # Shows shortened prefix of the Container ID

# Step 4: Start the container (you only need the first ~4 unique characters of the ID)
docker start <first-4-chars-of-id>
docker ps -a        # Status shows Created + Exited after running "/hello"

# Step 5: Stop or pause a running container
docker stop <id>    # Safe no-op if already exited
docker pause <id>   # Error if container is NOT actively running!

# Step 6: Remove the container when done
docker rm <id>
docker ps -a
```

:::callout{type="info" title="What docker run Actually Does"}
`docker run <image>` is shorthand for three sequential operations:
1. **`docker pull <image>`** (only if the image is missing locally)
2. **`docker create <image>`** (allocates the container filesystem and metadata)
3. **`docker start <container-id>`** (launches the entrypoint process)
:::

---

## 06. Docker Architecture: Client, Daemon (`dockerd`) & Registries

So far we have typed commands in a terminal, watched images download, and launched containers. Who actually performs all of that work behind the scenes?

```text
  Developer / User
         │
         │  docker pull / docker run / docker build
         ▼
┌─────────────────────┐        REST API        ┌──────────────────────────────────────────┐
│ Docker Client       │───────────────────────▶│ Docker Host / Engine                     │
│ (`docker` CLI)      │                        │                                          │
└─────────────────────┘                        │  ┌────────────────────────────────────┐  │
                                               │  │ Docker Daemon (`dockerd`)          │  │
                                               │  │ (Background listener & orchestrator│  │
                                               │  └───┬──────────┬──────────┬──────────┘  │
                                               │      ▼          ▼          ▼             │
                                               │  [Images]  [Containers] [Networks]       │
                                               │                        [Volumes]         │
                                               └──────────────────┬───────────────────────┘
                                                                  │ Pull / Push
                                                                  ▼
                                               ┌──────────────────────────────────────────┐
                                               │ Container Registry                       │
                                               │ • Public: Docker Hub (`hub.docker.com`)  │
                                               │ • Private: Company internal registry     │
                                               └──────────────────────────────────────────┘
```

1. **Docker Client (`docker` CLI):** Installed automatically as part of Docker. You never talk to containers directly—you pass commands to the Docker Client, which translates them into requests to the **Docker REST API**.
2. **Docker Daemon (`dockerd`):** A persistent background process listening to API requests. When you run `docker pull` or `docker run`, **`dockerd`** fetches images, creates/runs containers, configures virtual networks, and manages storage volumes.
3. **Container Registry (Public or Private):** Remote image storage. Public images live on **Docker Hub**, while companies deploy **private registries** when storing proprietary application images that cannot be shared publicly.

---

## 07. Running OpenJDK & Interactive `jshell` Inside a Container

Let's apply Docker to Java development. While running compiled Java bytecode requires a JVM/JRE, as a Java developer you also need the **JDK**—for `javac`, debugging, profiling, and **`jshell`** (the interactive Java REPL introduced after JDK 8).

### Local `jshell` Quick Refresher

On a machine with JDK installed locally:

```java
jshell
jshell> int num = 9;
num ==> 9

jshell> System.out.println("Hello World");
Hello World

jshell> /exit
```

Now suppose we want to run `jshell` **inside a Docker container** instead of relying on a local JDK installation.

### Checking CPU Architecture (`arm64` vs. `amd64`) & Pulling `openjdk:22-jdk`

First, search for official OpenJDK images:

```bash
docker search openjdk
```

You will see `openjdk` (Official) as well as Eclipse Temurin (`eclipse-temurin`, also Official). Before pulling a specific tag (such as `22-jdk` on Docker Hub / Docker Desktop), verify **supported architectures**:
- **Apple Silicon Macs** use **`arm64`**.
- **Windows PCs & standard x86 cloud servers** use **`amd64`**.

Confirm that your chosen tag supports your system architecture (`openjdk:22-jdk` supports both `amd64` and `arm64`), then pull it:

```bash
docker pull openjdk:22-jdk
docker images
```

### Why Bare `docker run openjdk:22-jdk` Exits (`-d` vs. `-it`)

Try running the image without extra flags:

```bash
docker run openjdk:22-jdk
```

Notice what happens: `jshell` starts and **exits immediately**! Checking Docker Desktop or `docker ps -a` shows the container in `Exited` state because no interactive input stream or terminal (`TTY`) was attached.

Compare the two flags developers often confuse:
- **`-d` (Detached):** Runs the container in the background and returns you to your host shell. Passing `-dit` still detaches into the background when you actually want to type directly into `jshell` in the foreground.
- **`-it` (Interactive + Pseudo-TTY):** Keeps standard input open (`-i`) and attaches an interactive terminal (`-t`) in the **foreground**.

Run `openjdk:22-jdk` interactively:

```bash
docker run -it openjdk:22-jdk
```

Now you are live inside the containerized `jshell` prompt:

```java
jshell> int num = 8;
num ==> 8

jshell> System.out.println("Hello World");
Hello World
```

Open a **second terminal window** while `jshell` stays open and run:

```bash
docker ps
```

You will see the container actively `Up` (e.g., `Up About a minute`) with an auto-generated name such as `gifted_lebakken`. Do not exit this container yet—we will use it in the next section to test manual Spring Boot containerization! *(When you eventually leave `jshell`, type `/exit`.)*

---

## 08. Containerizing a Spring Boot Application Manually (`rest-demo`)

Before automating builds with a `Dockerfile`, let's manually package a Spring Boot REST API and inject it into that running OpenJDK container. Seeing the manual mechanics makes every `Dockerfile` instruction crystal clear later.

### Step 1: Create `rest-demo` on `start.spring.io`

Go to [start.spring.io](https://start.spring.io) and configure:
- **Project:** Maven
- **Language:** Java
- **Spring Boot:** `3.1.5`
- **Group:** `com.telusko`
- **Artifact:** `rest-demo`
- **Packaging:** Jar
- **Dependencies:** **Spring Web**

Click **Generate**, unzip `rest-demo.zip`, and open the project in **IntelliJ IDEA (Community Edition)** (or any IDE).

### Step 2: Add `HelloController` & Fix Port `8080` Conflict

Keep `RestDemoApplication.java` as generated, and add `HelloController.java`:

```java title="src/main/java/com/telusko/restdemo/HelloController.java"
package com.telusko.restdemo;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @RequestMapping("/")
    public String greet() {
        return "Hello World";
    }
}
```

When running the app from IntelliJ for the first time, if port `8080` is already busy on your machine (for instance, due to another container or background process), stop conflicting containers or switch the server port in `src/main/resources/application.properties`:

```properties title="src/main/resources/application.properties"
server.port=8081
```

Restart the application, open `http://localhost:8081/` in your browser, and confirm you see **`Hello World`**.

### Step 3: Build a Clean Executable Fat JAR (`pom.xml` + `mvn package`)

By default, Maven produces `target/rest-demo-0.0.1-SNAPSHOT.jar`. To give the JAR a clean, predictable filename, add `<finalName>` inside `<build>` in `pom.xml`:

```xml title="pom.xml"
<build>
    <finalName>rest-demo</finalName>
    <plugins>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
        </plugin>
    </plugins>
</build>
```

Reload Maven changes in IntelliJ (you can also optionally specify a main/start class property in `pom.xml` if your setup needs it, though `spring-boot-maven-plugin` usually detects it automatically), then package the project (via IntelliJ's Maven tool window **Execute Maven Goal** or in the project terminal):

```bash
mvn package
```

Check `target/`—you now have **`target/rest-demo.jar`**.

Stop the application running inside IntelliJ (verify `http://localhost:8081/` stops responding), and test the executable JAR directly from your terminal:

```bash
java -jar target/rest-demo.jar
```

Verify `http://localhost:8081/` returns **`Hello World`**, then press `Ctrl+C` to stop the local JAR process.

### Step 4: Copy the JAR Into the Running OpenJDK Container (`docker exec`, `docker cp`)

Verify your `openjdk:22-jdk` container is still running (`docker ps` → e.g. `gifted_lebakken`), then inspect its Linux filesystem using `docker exec`:

```bash
docker exec gifted_lebakken ls -a
# bin  boot  dev  etc  home  lib  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var

docker exec gifted_lebakken ls /tmp
```

Copy `target/rest-demo.jar` from your project's `target/` directory into `/tmp` inside the container:

```bash
docker cp target/rest-demo.jar gifted_lebakken:/tmp
docker exec gifted_lebakken ls /tmp
# rest-demo.jar  (plus any existing temp folders)
```

### Step 5: Snapshot the Container with `docker commit` (Three Critical Lessons)

You cannot ship a live running container to someone else—you must create an **Image** from it using `docker commit`.

#### Attempt 1 (`v1`): The Default `CMD` Trap

```bash
docker commit gifted_lebakken telusko/rest-demo:v1
docker images
docker run telusko/rest-demo:v1
```

**What goes wrong?** Even though `rest-demo.jar` is sitting inside `/tmp`, running `telusko/rest-demo:v1` opens **`jshell`** instead of our Spring Boot app! Why? Because the parent container's default startup command (`CMD`) is still `jshell`.

#### Attempt 2 (`v2`): Overriding Startup Command with `--change='CMD ...'`

Pass `--change` during `docker commit` to override `CMD`. Notice the strict **JSON array syntax**: you cannot just pass an unquoted command string—every space-separated token of `java -jar /tmp/rest-demo.jar` must be its own double-quoted element (3 words = 3 quoted strings; 4 words = 4 quoted strings):

```bash
docker commit --change='CMD ["java", "-jar", "/tmp/rest-demo.jar"]' gifted_lebakken telusko/rest-demo:v2
docker run telusko/rest-demo:v2
```

Spring Boot boots cleanly and logs `Tomcat started on port(s): 8081 (http)`! Now refresh `http://localhost:8081/` in your browser... **and it fails to connect!**

**Why?** Because a Docker container has its **own isolated network namespace**. Port `8081` is open inside the *container's* network, not on your *host laptop's* network (`localhost:8081`).

#### Attempt 3: Publishing the Port with `-p <hostPort>:<containerPort>`

Map host port `8081` to container port `8081`:

```bash
docker run -p 8081:8081 telusko/rest-demo:v2
```

Refresh `http://localhost:8081/`—you now get **`Hello World`** served straight from inside your Docker container! You could push `telusko/rest-demo:v2` to Docker Hub and anyone on any OS could run it identically.

---

## 09. Automating Image Builds with a `Dockerfile` (`v3`)

Manually running an OpenJDK container, copying a JAR with `docker cp`, and snapping an image with `docker commit --change=...` works for a 3-step demo—but every single time you edit one line of Java code, repeating those steps manually becomes error-prone and unsustainable for real applications with multiple dependencies and services.

The automated solution is a **`Dockerfile`**.

### Creating `Dockerfile` in Your Project Root

Create a file named `Dockerfile` (no extension) in the root of `rest-demo`:

```dockerfile title="Dockerfile"
FROM openjdk:22-jdk
ADD target/rest-demo.jar rest-demo.jar
ENTRYPOINT ["java", "-jar", "rest-demo.jar"]
```

What each instruction declares:
1. **`FROM openjdk:22-jdk`:** Specifies the parent base image to build on top of.
2. **`ADD target/rest-demo.jar rest-demo.jar`:** Copies the compiled JAR from your host `target/` directory into the image filesystem (`<source> <destination>`).
3. **`ENTRYPOINT ["java", "-jar", "rest-demo.jar"]`:** Defines the command executed automatically whenever a container starts from this image.

*(Tip: Just like `.gitignore` excludes files from Git, you can add a `.dockerignore` file to exclude local files Docker does not need during builds.)*

### Building and Running `v3` with `docker build`

Build the image from the project root directory (`.` means the current build context directory):

```bash
docker build -t telusko/rest-demo:v3 .
```

During the build, notice BuildKit's phases:
- Loads `.dockerignore` and reads `Dockerfile`.
- Loads metadata for `openjdk:22-jdk`.
- Executes each step (and prints `CACHED` on repeat runs when layers haven't changed, saving time).
- Exports image layers and writes `telusko/rest-demo:v3`.

Verify the image exists and run it with port publishing:

```bash
docker images
docker run -p 8081:8081 telusko/rest-demo:v3
```

Open `http://localhost:8081/`—**`Hello World`** loads cleanly, now completely automated from a 3-line `Dockerfile`.

---

## 10. Multi-Container Applications: Spring Boot (`student-app`) + PostgreSQL + Docker Compose

Real-world applications rarely run in a single container—they connect to a database (**PostgreSQL**, MySQL, or MongoDB) and other services running in **separate containers**.

When an application spans multiple containers, managing individual `docker build` and `docker run` commands, networks, and startup parameters by hand becomes tedious. **Docker Compose** (included automatically with Docker Desktop) lets you define, build, start, and tear down all containers together with a single command.

### Step 1: Generate `student-app` on `start.spring.io`

Create a new project at [start.spring.io](https://start.spring.io):
- **Project:** Maven
- **Language:** Java (`17`)
- **Spring Boot:** `3.1.5`
- **Group:** `com.telusko`
- **Artifact:** `student-app`
- **Packaging:** Jar
- **Dependencies:** **Spring Web**, **Spring Data JPA**, **PostgreSQL Driver**

Unzip and open it in a new IntelliJ IDEA window (keeping `rest-demo` open as a reference if needed).

### Step 2: Build & Test a Hardcoded `/getStudents` Endpoint First

Create `Student.java` and `StudentController.java`:

```java title="src/main/java/com/telusko/studentapp/Student.java"
package com.telusko.studentapp;

public class Student {
    private int id;
    private String name;
    private int age;

    public Student(int id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    @Override
    public String toString() {
        return "Student{id=" + id + ", name='" + name + "', age=" + age + "}";
    }
}
```

```java title="src/main/java/com/telusko/studentapp/StudentController.java"
package com.telusko.studentapp;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class StudentController {

    @RequestMapping("/getStudents")
    public List<Student> getStudents() {
        return List.of(
            new Student(1, "Navin", 22),
            new Student(2, "Kiran", 21),
            new Student(3, "Harsh", 25)
        );
    }
}
```

If you run the app immediately, Spring Boot fails because `spring-boot-starter-data-jpa` is in `pom.xml` without a configured datasource! Temporarily comment out the `spring-boot-starter-data-jpa` dependency in `pom.xml`, reload Maven, and configure a free port in `application.properties`:

```properties title="src/main/resources/application.properties"
server.port=8090
```

Run the app and visit `http://localhost:8090/getStudents`—confirm you receive the hardcoded JSON array of students.

### Step 3: Wire Spring Data JPA, Local PostgreSQL & `data.sql`

Now uncomment `spring-boot-starter-data-jpa` in `pom.xml` and reload Maven.

Update `Student.java` into a JPA `@Entity`. **Crucial catch:** JPA/Hibernate requires a **no-argument default constructor**—if you omit it, Hibernate crashes on query with *"No default constructor for entity"*:

```java title="src/main/java/com/telusko/studentapp/Student.java"
package com.telusko.studentapp;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String name;
    private int age;

    public Student() {}

    public Student(int id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    @Override
    public String toString() {
        return "Student{id=" + id + ", name='" + name + "', age=" + age + "}";
    }
}
```

Create `StudentRepo.java` (note: in production codebases you separate `controller`, `service`, and `repository` packages and add a `StudentService` layer between controller and repository; here we inject `StudentRepo` directly in the controller to keep all moving parts easy to follow while learning Docker):

```java title="src/main/java/com/telusko/studentapp/StudentRepo.java"
package com.telusko.studentapp;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentRepo extends JpaRepository<Student, Integer> {
}
```

Update `StudentController.java` to fetch rows from PostgreSQL:

```java title="src/main/java/com/telusko/studentapp/StudentController.java"
package com.telusko.studentapp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class StudentController {

    @Autowired
    private StudentRepo repo;

    @RequestMapping("/getStudents")
    public List<Student> getStudents() {
        return repo.findAll();
    }
}
```

Configure `src/main/resources/application.properties` against your local PostgreSQL database (verified in **pgAdmin** on database `telusko`):

```properties title="src/main/resources/application.properties"
server.port=8090
spring.datasource.url=jdbc:postgresql://localhost:5432/telusko
spring.datasource.username=postgres
spring.datasource.password=0000
spring.jpa.hibernate.ddl-auto=update
spring.jpa.defer-datasource-initialization=true
```

:::callout{type="info" title="Why spring.jpa.defer-datasource-initialization=true Is Required"}
In Spring Boot 2.5+, `data.sql` executes *before* Hibernate generates schema tables by default, causing table-not-found errors on empty databases. Setting `spring.jpa.defer-datasource-initialization=true` defers `data.sql` execution until Hibernate finishes creating the `student` table.
:::

Add `src/main/resources/data.sql` to seed initial rows:

```sql title="src/main/resources/data.sql"
INSERT INTO student (name, age) VALUES ('Navin', 22);
INSERT INTO student (name, age) VALUES ('Kiran', 21);
INSERT INTO student (name, age) VALUES ('Harsh', 25);
INSERT INTO student (name, age) VALUES ('Sushil', 23);
```

Run the app locally and visit `http://localhost:8090/getStudents`. Confirm the database rows are returned cleanly! *(Note: With `ddl-auto=update`, restarting the app multiple times re-runs `data.sql` and inserts duplicate initial rows locally—expected behavior for this simple demo setup.)*

### Step 4: Prepare `student-app.jar` and `Dockerfile`

Add `<finalName>student-app</finalName>` under `<build>` in `pom.xml`, reload Maven, run `mvn clean package`, and create `Dockerfile` in the project root:

```dockerfile title="Dockerfile"
FROM openjdk:22-jdk
ADD target/student-app.jar student-app.jar
ENTRYPOINT ["java", "-jar", "student-app.jar"]
```

### Step 5: Writing `docker-compose.yml` (YAML vs. `.properties`)

Before creating the file, running `docker compose up --build` fails immediately with:

```text
no configuration file provided: not found
```

Docker Compose needs a `docker-compose.yml` file describing your services. Notice why **YAML (`.yml`)** is preferred over `.properties`: instead of repeating `spring.datasource.` on every line, YAML expresses shared parent keys via indentation:

```yaml
spring:
  datasource:
    url: ...
    username: ...
    password: ...
```

Create `docker-compose.yml` in the root of `student-app` defining both services (`app` and `postgres`):

```yaml title="docker-compose.yml"
version: '3.7'

services:
  app:
    build: .
    ports:
      - "8090:8080"

  postgres:
    image: postgres:latest
    environment:
      POSTGRES_USER: navin
      POSTGRES_PASSWORD: 1234
      POSTGRES_DB: telusko
    ports:
      - "5433:5432"
```

Notice why `postgres` maps `"5433:5432"` instead of `"5432:5432"`: port `5432` on the host laptop is already occupied by our locally installed PostgreSQL server. Inside the container, PostgreSQL still listens on `5432`, while host traffic uses `5433`.

### Step 6: Debugging Every Failure in Multi-Container Docker Compose

Now run:

```bash
docker compose up --build
```

Let's walk through the **four real errors** encountered in sequence—and fix each one systematically:

```text
  [app container]  ────❌ localhost:5432 ───▶ Connection refused! (points to app itself)
         │
         ▼
  Fix 1: Use Compose service name "postgres" (`jdbc:postgresql://postgres:5432/telusko`)
  Fix 2: Build JAR with `mvn clean package -DskipTests` (skip local host DB check during build)
  Fix 3: Attach both services to a shared custom bridge network (`s-network`)
  Fix 4: Match container port (`"8090:8090"` matching `server.port=8090`)
```

#### Failure 1: `Connection refused` to `localhost:5432`
When `docker compose up --build` starts, `app` crashes with **`Connection refused`**! Why? Look at `application.properties`:
`spring.datasource.url=jdbc:postgresql://localhost:5432/telusko`

Inside the `app` container, **`localhost` refers to the `app` container itself—NOT the `postgres` container!** Also, the container database uses credentials `navin` / `1234`, not `postgres` / `0000`.

**Fix:** Update `src/main/resources/application.properties` to use the Compose service name **`postgres`** as the hostname and match the container credentials:

```properties title="src/main/resources/application.properties"
server.port=8090
spring.datasource.url=jdbc:postgresql://postgres:5432/telusko
spring.datasource.username=navin
spring.datasource.password=1234
spring.jpa.hibernate.ddl-auto=update
spring.jpa.defer-datasource-initialization=true
```

#### Failure 2: `mvn clean package` Fails on Tests Locally
Once `application.properties` points to host `postgres`, running `mvn clean package` fails during the test phase because `postgres` does not resolve on your host machine outside Docker!

**Fix:** Skip tests during packaging (or toggle **Skip Tests** in IntelliJ's Maven toolbar; in CI/CD pipelines, tests run in dedicated test stages before packaging):

```bash
mvn clean package -DskipTests
```

#### Failure 3: Ensuring Both Containers Share a Custom Bridge Network (`s-network`)
Stop existing containers cleanly before rebuilding:

```bash
docker compose down
```

Check running containers and networks with `docker ps` and `docker network ls`. To guarantee isolated, reliable DNS resolution where `app` reaches `postgres` by service name, explicitly declare a custom bridge network (`s-network`) and attach both services to it in `docker-compose.yml`.

#### Failure 4: Browser Unreachable / `404` Port Mismatch (`8090:8080` vs. `server.port=8090`)
Even with both containers `Up`, hitting `http://localhost:8090/getStudents` fails (and note that hitting `/` without `/getStudents` also returns `404` because only `/getStudents` is mapped)! Look at the port mapping in `docker-compose.yml`:
- `application.properties` sets `server.port=8090`, so Tomcat inside the `app` container listens on **`8090`**.
- `docker-compose.yml` mapped `"8090:8080"`—forwarding host `8090` to container `8080`, where nothing is listening!

**Fix:** Run both host and container on the same port by changing `"8090:8080"` to **`"8090:8090"`** (matching `server.port=8090`), rebuild the JAR, and restart Compose:

```yaml title="docker-compose.yml"
version: '3.7'

services:
  app:
    build: .
    ports:
      - "8090:8090"
    networks:
      - s-network

  postgres:
    image: postgres:latest
    environment:
      POSTGRES_USER: navin
      POSTGRES_PASSWORD: 1234
      POSTGRES_DB: telusko
    ports:
      - "5433:5432"
    networks:
      - s-network

networks:
  s-network:
    driver: bridge
```

Rebuild and launch:

```bash
mvn clean package -DskipTests
docker compose down
docker compose up --build
```

Verify networks in a second terminal (`docker network ls` shows `s-network`), then open `http://localhost:8090/getStudents` in your browser—you get the seeded students directly from the containerized PostgreSQL database!

---

## 11. Preserving Database State with Docker Volumes

Everything works—until you restart your containers. Let's prove why containers alone lose data and how **Docker Volumes** fix it permanently.

### Step 1: Add `/addStudent` to Write New Data at Runtime

Add an `/addStudent` endpoint to `StudentController.java`:

```java title="src/main/java/com/telusko/studentapp/StudentController.java"
@RequestMapping("/addStudent")
public void addStudent() {
    Student s = new Student();
    s.setName("Raj");
    s.setAge(30);
    repo.save(s);
}
```

Rebuild and restart:

```bash
mvn clean package -DskipTests
docker compose down
docker compose up --build
```

### Step 2: Observe Ephemeral Data Loss

1. Open `http://localhost:8090/getStudents` → see the **4 initial rows**.
2. Call `http://localhost:8090/addStudent` in your browser (returns a blank screen because `addStudent()` returns `void`, and saves a `"Raj"` entry).
3. Refresh `http://localhost:8090/getStudents` → now you see **5 rows** (and refreshing `/getStudents` repeatedly keeps it at **5**). Call `/addStudent` one more time and refresh `/getStudents` → now you see **6 rows**.
4. Now tear down and recreate the stack:

```bash
docker compose down
docker compose up
```

5. Refresh `http://localhost:8090/getStudents` → **only 4 rows remain!** Both `"Raj"` records vanished because container writable layers are ephemeral and wiped when containers are removed.

### Step 3: Mount a Named Persistent Volume in `docker-compose.yml`

Declare a top-level named volume (`postgres-data`) and mount it to PostgreSQL's internal data directory (`/var/lib/postgresql/data`) inside the `postgres` service:

```yaml title="docker-compose.yml"
version: '3.7'

services:
  app:
    build: .
    ports:
      - "8090:8090"
    networks:
      - s-network

  postgres:
    image: postgres:latest
    environment:
      POSTGRES_USER: navin
      POSTGRES_PASSWORD: 1234
      POSTGRES_DB: telusko
    ports:
      - "5433:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - s-network

networks:
  s-network:
    driver: bridge

volumes:
  postgres-data:
```

### Step 4: Verify Data Persists Across `docker compose down` & `up`

1. Rebuild and launch with volumes enabled:

```bash
mvn clean package -DskipTests
docker compose down
docker compose up --build
```

2. Visit `http://localhost:8090/getStudents` (4 initial rows).
3. Call `http://localhost:8090/addStudent` twice → refresh `/getStudents` (**6 rows**, including the two `"Raj"` records).
4. Destroy and recreate both containers:

```bash
docker compose down
docker compose up
```

5. Refresh `http://localhost:8090/getStudents`: the previously saved `"Raj"` entries are **still preserved** on host-managed volume storage (alongside startup `data.sql` execution)!

With portable images, automated `Dockerfile` builds, multi-container `docker-compose.yml` orchestration, custom bridge networks, and persistent named volumes, your application stack is ready to move smoothly from your laptop straight to cloud deployment.

---

## 12. Authoritative References & Further Reading

- [Docker Official Documentation — Overview & Get Started](https://docs.docker.com/get-started/)
- [Docker CLI Reference (`run`, `exec`, `cp`, `commit`, `build`, `ps`, `rm`, `rmi`)](https://docs.docker.com/reference/cli/docker/)
- [Dockerfile Reference (`FROM`, `ADD`, `COPY`, `ENTRYPOINT`, `CMD`)](https://docs.docker.com/reference/dockerfile/)
- [Docker Compose Documentation — Multi-Container Applications](https://docs.docker.com/compose/)
- [Docker Storage — Manage Data with Volumes](https://docs.docker.com/storage/volumes/)
- [Docker Networking Overview — User-Defined Bridge Networks](https://docs.docker.com/network/drivers/bridge/)
- [Play with Docker — Interactive Browser Sandbox](https://labs.play-with-docker.com/)
- [Docker Hub — Official Container Image Registry](https://hub.docker.com/)
- [PostgreSQL Official Image on Docker Hub (`/var/lib/postgresql/data`)](https://hub.docker.com/_/postgres)
- [Spring Initializr (`start.spring.io`)](https://start.spring.io/)
