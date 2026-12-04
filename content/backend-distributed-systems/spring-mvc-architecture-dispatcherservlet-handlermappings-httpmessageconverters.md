---
title: "Spring MVC Architecture: DispatcherServlet, HandlerMappings & HttpMessageConverters"
slug: spring-mvc-architecture-dispatcherservlet-handlermappings-httpmessageconverters
subject: backend-distributed-systems
abstract: Trace how Spring MVC routes incoming HTTP requests through DispatcherServlet, HandlerMapping, and HandlerAdapter, converts JSON cleanly with Jackson HttpMessageConverters, and avoids 415/406 content-negotiation errors.
tags:
  - spring-mvc
  - dispatcher-servlet
  - handler-mapping
  - http-message-converters
  - rest-api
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

In [Lesson 8.5](/notes/spring-boot-architecture-build-packaging-deployment-interview-guide), we saw Tomcat spin up on port `8080`. Now imagine a client fires `POST /api/v1/orders` with a JSON body—and two milliseconds later, your Java method `createOrder(CreateOrderRequest req)` magically runs with an already populated Java object!

Wait—how did raw bytes sitting in a TCP socket turn into a Java `CreateOrderRequest` record, hit the *exact* right method out of 100 endpoints, and turn your returned Java object back into JSON?

If you had to write raw Java Servlets without Spring MVC, every single endpoint would manually read `BufferedReader` streams, split URL paths with regex, parse JSON strings, and catch exceptions by hand. Spring MVC eliminates all of that by putting **one central coordinator** in front of your controllers: **`DispatcherServlet`**.

---

## 01. The Front Controller Pattern (`DispatcherServlet`)

Instead of registering 50 separate Servlets inside Tomcat for 50 endpoints, Spring Boot registers **one master Servlet**—**`DispatcherServlet`**—mapped to `/`. Every single HTTP request enters through that single front door and walks through a clean, modular pipeline:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│               DispatcherServlet Request Lifecycle (doDispatch)          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Client ──▶ Tomcat Filters ──▶ 1. DispatcherServlet                    │
│                                      │                                  │
│         ┌────────────────────────────┼──── asks: "Who handles /orders?" │
│         ▼                            │                                  │
│   2. HandlerMapping                  │                                  │
│      (Returns matching controller    │                                  │
│       method + HandlerInterceptors)  │                                  │
│                                      ▼                                  │
│   3. HandlerAdapter ◀────────────────┘  ("Now invoke that method!")     │
│      ├── Uses HttpMessageConverter (JSON bytes ──▶ Java DTO)            │
│      ├── Binds @PathVariable / @RequestParam / runs @Valid              │
│      ├── Calls your @RestController ──▶ @Service ──▶ returns Java obj   │
│      └── Uses HttpMessageConverter (Java obj ──▶ JSON response bytes)   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**What this diagram shows:** An incoming request passes through Tomcat's `Filter` chain into **`DispatcherServlet`**, which asks **`HandlerMapping`** to locate the matching `@RestController` method and its interceptors. Next, **`HandlerAdapter`** deserializes incoming JSON via **`HttpMessageConverter`**, validates and invokes your controller method, and uses **`HttpMessageConverter`** again to write the returned Java object directly as JSON into the HTTP response.

---

## 02. Step-by-Step Inside `doDispatch()`

Let's walk through each helper in that diagram slowly so nothing feels like magic:

### 1. Servlet Filters vs. `HandlerInterceptor`
Before `DispatcherServlet` even sees the request, **Servlet Filters** (like Spring Security's `FilterChainProxy` or CORS filters) run at the raw Tomcat HTTP level. Once inside `HandlerMapping`, **Spring `HandlerInterceptor`s** run right around your matched controller method—great when you actually need to know *which Java controller method* (`HandlerMethod`) is handling the call!

### 2. `HandlerMapping` (The Router)
At startup, **`RequestMappingHandlerMapping`** scans all `@RestController` beans and builds a fast lookup table mapping `(HTTP Method + URL Pattern)` → `ControllerMethod`. When `GET /api/v1/orders/42` arrives, `HandlerMapping` resolves it in microseconds to `OrderController.getOrder(Long id)`!

### 3. `HandlerAdapter` (The Argument Binder & Invoker)
Notice `DispatcherServlet` doesn't hardcode how controllers look! It delegates invocation to **`HandlerAdapter`** (`RequestMappingHandlerAdapter`), which uses argument resolvers to populate `@PathVariable`, `@RequestParam`, `@RequestHeader`, and `@RequestBody`, runs Jakarta `@Valid` checks, invokes your Java method, and inspects the return type.

### 4. Skipping HTML Views in REST APIs (`@ResponseBody`)
In classic server-rendered websites (`@Controller`), returning `"order-summary"` sends `DispatcherServlet` to a **`ViewResolver`** (like Thymeleaf) to render `order-summary.html`.
In modern JSON APIs using **`@RestController`**, every method implicitly carries **`@ResponseBody`**, telling `HandlerAdapter`: *"Skip `ViewResolver` completely—serialize this Java return value directly into the HTTP response body!"*

---

## 03. `HttpMessageConverter` & Content Negotiation (`415` vs. `406`)

Who actually turns JSON text into a Java `CreateOrderRequest` (and back again)?
Spring's **`HttpMessageConverter<T>`** list! Spring Boot auto-configures converters based on your classpath (`Lesson 8.2`), inspecting two HTTP headers:

| Header Sent by Client | Which Direction It Controls | Matching Failure Status |
| :--- | :--- | :--- |
| **`Content-Type: application/json`** | **Incoming body (`@RequestBody`):** Tells Spring which converter reads the bytes (`MappingJackson2HttpMessageConverter`). | **`415 Unsupported Media Type`** *(e.g., client forgot header or sent `text/plain`)* |
| **`Accept: application/json`** | **Outgoing response (`@ResponseBody`):** Tells Spring what format the client wants back (`application/json` vs. `application/xml`). | **`406 Not Acceptable`** *(e.g., client asked for `Accept: application/xml` with no XML converter)* |

```text
Incoming JSON Bytes ──▶ [MappingJackson2HttpMessageConverter] ──▶ CreateOrderRequest (Java)
OrderResponse (Java) ──▶ [MappingJackson2HttpMessageConverter] ──▶ {"id":"ord_1","status":"PAID"}
```

**What this diagram shows:** `MappingJackson2HttpMessageConverter` acts as a two-way translator—reading incoming `application/json` request streams into Java objects and writing outgoing Java return objects back as JSON bytes. *(Plain `String` return values use `StringHttpMessageConverter` with `text/plain` unless wrapped in an object or `ResponseEntity`.)*

:::callout{type="tip" title="Customize JSON Formatting Without Replacing Spring MVC"}
Want Jackson to ignore unknown JSON fields or format `Instant` dates cleanly across every endpoint? Never instantiate `new ObjectMapper()` inside controllers! Add properties like `spring.jackson.serialization.write-dates-as-timestamps: false` in `application.yml`, or customize `Jackson2ObjectMapperBuilderCustomizer` so Spring's `HttpMessageConverter` picks it up automatically.
:::

:::solution{title="Checkpoint: When a client sends JSON without setting Content-Type: application/json (sending text/plain instead), why does Spring reject the request with 415 before your controller runs?"}
`HandlerAdapter` checks `Content-Type` to find a matching `HttpMessageConverter` for `@RequestBody`. Because `MappingJackson2HttpMessageConverter` handles `application/json`—not `text/plain`—Spring rejects the mismatched request immediately with **`415 Unsupported Media Type`**.
:::

---

## 04. Quick Check

1. What is the difference between **`HandlerMapping`** and **`HandlerAdapter`** inside `DispatcherServlet`?
2. Why does returning a Java `OrderResponse` from a `@RestController` produce JSON instead of searching for an HTML template?

:::solution{title="Check Your Answers"}
1. **`HandlerMapping`** matches the HTTP method and URL to the right controller method (`HandlerExecutionChain`). **`HandlerAdapter`** binds parameters (`@PathVariable`, `@RequestBody`), runs validation, invokes the method, and serializes the response.
2. **`@RestController`** combines `@Controller` + **`@ResponseBody`**, instructing `HandlerAdapter` to bypass HTML `ViewResolver`s and pass the returned object straight through Jackson's `HttpMessageConverter`.
:::

---

## 05. What Comes Next?

We can now see the entire highway from Tomcat through `DispatcherServlet` and Jackson right to your controller's door. Next comes actually **writing clean, predictable REST controllers**!

How should you bind IDs (`/orders/{id}`), optional search filters (`?status=PAID`), custom headers, and validated JSON payloads (`@RequestBody`)—and when should you pick `@PathVariable` instead of `@RequestParam`? We build a production `OrderController` step by step in **Lesson 9.2**.

---

## 06. References & Official Docs

- [Spring Framework Reference — `DispatcherServlet` Architecture](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html)
- [Spring Framework Reference — Message Converters (`HttpMessageConverter`)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-config/message-converters.html)
- [Spring Boot Reference — Spring WebMVC & Jackson Auto-Configuration](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.spring-mvc)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`DispatcherServlet`** | Spring MVC's single Front Controller Servlet routing every incoming HTTP request. |
| **`HandlerMapping`** | Component that maps `(HTTP verb + URL path)` to the matching controller method and interceptors. |
| **`HandlerAdapter`** | Component that resolves controller arguments, runs validation, invokes the method, and handles its return value. |
| **`HttpMessageConverter`** | Strategy interface (e.g., Jackson) translating HTTP body bytes to/from Java objects. |
| **Content Negotiation** | Selecting request/response serialization formats dynamically using `Content-Type` and `Accept` HTTP headers. |
