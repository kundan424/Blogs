---
title: "Spring Boot Actuator Explained: Monitoring, Health Checks, Metrics & Beans"
slug: spring-boot-actuator-monitoring-health-metrics-beans
subject: backend-distributed-systems
abstract: "An interview-focused guide to Spring Boot Actuator: adding spring-boot-starter-actuator, querying /actuator and /actuator/health, revealing component statuses (MySQL db, diskSpace, ping, ssl) with management.endpoint.health.show-details=always and /actuator/health/db, simulating MySQL downtime (net stop mysql), exposing all 14 endpoints with management.endpoints.web.exposure.include=*, and inspecting /actuator/metrics/disk.free and /actuator/beans."
tags:
  - spring-boot
  - spring-boot-3
  - actuator
  - observability
  - monitoring
  - health-checks
  - interview-guide
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 06m read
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
  lesson: "2.15"
---

# Spring Boot Actuator Explained: Monitoring, Health Checks, Metrics & Beans

**Spring Boot Actuator** is one of the most practical and frequently asked Spring Boot interview topics because DevOps and backend teams rely on it every day in real production systems.

---

## 1. What Is Spring Boot Actuator?

![Spring Boot Actuator Overview](/images/content/backend-distributed-systems/spring-boot/spring-boot-actuator-overview.png)

In production, you regularly need visibility into a running application:
- Is the service healthy and responding?
- How many JVM threads are currently open?
- How much free disk space remains on the server?
- If the application connects to external services (such as a **MySQL database**), is that database connection actually working?

**Spring Boot Actuator** solves this by exposing **production-ready HTTP endpoints** out of the box—so you do not have to write health-check or metrics controllers manually. Simply add the Actuator starter dependency to your classpath in `pom.xml`, and you can monitor your application immediately.

---

## 2. Adding Actuator & Inspecting Default Endpoints

### Step 1: Add `spring-boot-starter-actuator` in `pom.xml`

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

Reload Maven and start the Spring Boot application (port `8080`).

### Step 2: Query `/actuator` and `/actuator/health`

All Actuator endpoints live beneath the **`/actuator`** base path:

![Spring Boot Actuator Health Endpoints](/images/content/backend-distributed-systems/spring-boot/spring-boot-actuator-health-endpoints.jpg)

1. Call **`GET http://localhost:8080/actuator`**:
   By default, Spring Boot restricts exposed web endpoints and surfaces only a minimal set focused on application health:
   - `/actuator` *(discovery index listing available links)*
   - `/actuator/health` *(overall health status)*
   - `/actuator/health/{*path}` *(health status of a specific component)*
2. Call **`GET http://localhost:8080/actuator/health`**:
   ```json
   {
     "status": "UP"
   }
   ```
   `"UP"` confirms the application is running normally.

---

## 3. Detailed Health Checks & Live Database Failure Demo (`MySQL`)

By default, `/actuator/health` hides internal component breakdowns so sensitive environment details stay private. Suppose our application is connected to MySQL and we want to verify the status of every attached component.

### Enable Detailed Health Responses

Add one property in `application.properties`:

```properties
management.endpoint.health.show-details=always
```

Restart and call **`GET http://localhost:8080/actuator/health`**:

```json
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP",
      "details": {
        "database": "MySQL",
        "validationQuery": "isValid()"
      }
    },
    "diskSpace": {
      "status": "UP",
      "details": { ... }
    },
    "ping": {
      "status": "UP"
    },
    "ssl": {
      "status": "UP"
    }
  }
}
```

### Querying a Specific Component (`/actuator/health/db`)

Using the parameterized `/actuator/health/{*path}` link, you can query a single subsystem directly—for example **`GET http://localhost:8080/actuator/health/db`** returns only the MySQL health object.

### Simulating a MySQL Outage Live

Let us intentionally stop our local MySQL service (on Windows) to see how Actuator reacts:

```powershell
net stop mysql
```

Once MySQL stops, hit **`GET http://localhost:8080/actuator/health`** again:
- The **`db`** component flips to **`"status": "DOWN"`**.
- Because the application depends on that database connection, the overall application status **also flips to `"DOWN"`** (HTTP `503 Service Unavailable`).

Restart MySQL (`net start mysql`) and re-hit `/actuator/health`—both `db` and overall application status recover immediately to **`"UP"`**.

In real deployments, **DevOps / SRE infrastructure** (such as Kubernetes liveness/readiness probes and monitoring dashboards) polls `/actuator/health` continuously to detect failed instances and unhealthy downstream connections automatically.

---

## 4. Exposing All 14 Endpoints (`exposure.include=*`)

To unlock the full suite of Actuator endpoints beyond `/health` over HTTP, add:

```properties
management.endpoints.web.exposure.include=*
```

Restart the application and notice the startup log:

```text
Exposing 14 endpoint(s) beneath base path '/actuator'
```

Calling **`GET http://localhost:8080/actuator`** now lists all **14** endpoints (such as `/health`, `/metrics`, `/beans`, `/env`, `/mappings`, `/configprops`, `/conditions`, `/threaddump`, and `/loggers`), each serving a dedicated operational diagnostic purpose.

:::callout{type="warning" title="Production Security Note on `*`"}
Exposing `*` is great for local exploration, **but in production** you should expose only the specific endpoints your monitoring stack needs (for example `management.endpoints.web.exposure.include=health,metrics,prometheus`) or secure `/actuator/**` behind authentication via Spring Security so internal metadata (`/env`, `/beans`, `/configprops`) is never public.
:::

---

## 5. Two More Key Endpoints for Interviews: `/metrics` & `/beans`

If an interviewer asks *"Aside from `/health`, what other Actuator endpoints do you use?"*, walk through **`/actuator/metrics`** and **`/actuator/beans`**.

### 1. `/actuator/metrics` (Disk, JVM, HikariCP, Tomcat Telemetry)

Calling **`GET http://localhost:8080/actuator/metrics`** lists every metric key tracked by Micrometer inside your app, including:
- **`disk.free`** & **`disk.total`**
- **`application.ready.time`** (how long startup took)
- **`hikaricp.*`** & **`jdbc.*`** (database connection pool metrics)
- **`jvm.threads.*`** & **`jvm.memory.*`**
- **`tomcat.*`** (embedded server stats)

To inspect any individual metric, append its name to the URL—for example **`GET http://localhost:8080/actuator/metrics/disk.free`**:
- Returns a human-readable description along with live measurements (e.g. free disk bytes).

### 2. `/actuator/beans` (Live IoC Container Inspection)

Calling **`GET http://localhost:8080/actuator/beans`** dumps every Spring Bean currently registered in the IoC Container (`ApplicationContext`), including all Beans created by Spring Boot Auto-Configuration as well as your own classes.

To see this clearly:
1. Create a simple component class:
   ```java
   @Component
   public class Employee {
   }
   ```
2. Restart the app and call **`GET http://localhost:8080/actuator/beans`**.
3. Search the JSON response for **`employee`**—you will see your `employee` Bean along with its **scope** (`singleton`), **class type**, and **dependencies** (if anything were autowired into it).

---

## 6. Interview Quick Reference

| Topic | What to Mention in an Interview |
| :--- | :--- |
| **Core Purpose** | Adds production-ready HTTP endpoints for monitoring and managing a Spring Boot app without custom boilerplate controllers. |
| **Setup** | Add `spring-boot-starter-actuator` to `pom.xml`; base path defaults to `/actuator`. |
| **Health Endpoint** | `/actuator/health` (plus component paths like `/actuator/health/db`); set `management.endpoint.health.show-details=always` to inspect `db`, `diskSpace`, `ping`, `ssl`. Automatically flips overall status to `DOWN` if DB drops. |
| **Exposing More Endpoints** | Configure `management.endpoints.web.exposure.include=*` (or explicit list in production) to expose endpoints like `/actuator/metrics` (e.g. `/metrics/disk.free`, JVM threads, HikariCP) and `/actuator/beans`. |

---

## 7. Authoritative References & Further Reading

1. [Spring Boot Reference — Production-Ready Features (`Spring Boot Actuator`)](https://docs.spring.io/spring-boot/reference/actuator/index.html)
2. [Spring Boot Reference — Actuator Endpoints List & Exposure Configuration](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
3. [Spring Boot Reference — Health Information & `HealthIndicators`](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html#actuator.endpoints.health)
4. [Spring Boot Reference — Metrics Endpoint](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
