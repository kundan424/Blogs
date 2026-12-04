---
title: "Response Handling: ResponseEntity, Status Codes & Custom Response Envelopes"
slug: spring-boot-response-handling-responseentity-status-codes-custom-envelopes
subject: backend-distributed-systems
abstract: Take full control over HTTP responses in Spring Boot 3 using ResponseEntity<T>—returning 201 Created with Location URIs, 204 No Content on deletes, custom headers, and designing consistent generic ApiResponse<T> envelopes.
tags:
  - response-entity
  - http-status-codes
  - response-envelope
  - rest-api
  - spring-boot
  - spring-boot-3
  - api-design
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

In [Lesson 9.2](/notes/spring-boot-rest-controllers-path-variables-request-bodies-headers), our `createOrder()` method returned `OrderSummary` directly—which made Spring return **`200 OK`**.

That works for quick prototypes, **until** an API client asks:
- *"When I `POST` a new order, why did you send `200 OK` instead of **`201 Created`** with the new resource's **`Location`** URL?"*
- *"When I `DELETE` an order, why did you return `200 OK` with an empty body instead of **`204 No Content`**?"*
- *"Where do I attach custom headers like `ETag`, `Cache-Control`, or `X-Trace-Id`?"*

When you return a plain Java object, Spring locks you into `200 OK` with default headers. To control **all three parts** of an HTTP response cleanly, Spring gives you **`ResponseEntity<T>`**.

---

## 01. Inside `ResponseEntity<T>` (Status + Headers + Body)

Think of `ResponseEntity<T>` as a full HTTP response builder wrapping your generic payload `T`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                   Three Parts Inside ResponseEntity<T>                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ResponseEntity<OrderSummary>                                          │
│   ├── 1. HTTP Status Code   ──▶ 201 Created / 200 OK / 204 No Content   │
│   ├── 2. HTTP Headers       ──▶ Location: /api/v1/orders/ord_99         │
│   │                             X-RateLimit-Remaining: 98               │
│   └── 3. Generic Body <T>   ──▶ {"orderId":"ord_99","status":"PAID"}    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**What this diagram shows:** Returning `ResponseEntity<T>` lets a `@RestController` method set the exact HTTP status code, attach response headers (like `Location` or rate-limit metadata), and still let Jackson serialize the strongly-typed body `<T>` into JSON cleanly.

---

## 02. Fluent `ResponseEntity` Patterns You Use Every Day

Look how expressive `OrderController` becomes once we use `ResponseEntity`'s fluent builder methods:

```java
@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // 1. 200 OK with Custom Headers
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderSummary> getOrder(@PathVariable String orderId) {
        OrderSummary summary = orderService.findSummary(orderId);
        return ResponseEntity.ok()
                .header("X-API-Version", "1.0")
                .body(summary);
    }

    // 2. 201 Created + RFC-compliant Location URI Header!
    @PostMapping
    public ResponseEntity<OrderSummary> createOrder(
            @Valid @RequestBody CreateOrderRequest request) {
        OrderSummary created = orderService.createOrder(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.orderId())
                .toUri();

        return ResponseEntity.created(location).body(created);
    }

    // 3. 204 No Content (Zero body!) on Delete
    @DeleteMapping("/{orderId}")
    public ResponseEntity<Void> deleteOrder(@PathVariable String orderId) {
        orderService.delete(orderId);
        return ResponseEntity.noContent().build();
    }
}
```

### Status Code Quick Map for REST Endpoints

| Status Code | `ResponseEntity` Shortcut | When to Return It |
| :--- | :--- | :--- |
| **`200 OK`** | `ResponseEntity.ok(body)` | Standard `GET`, `PUT`, or `PATCH` returning a body. |
| **`201 Created`** | `ResponseEntity.created(uri).body(body)` | Successful `POST` creating a new resource (sets `Location` header automatically!). |
| **`202 Accepted`** | `ResponseEntity.accepted().body(job)` | Long async job queued for background processing. |
| **`204 No Content`** | `ResponseEntity.noContent().build()` | `DELETE` or state toggle returning zero response body (`ResponseEntity<Void>`). |
| **`400` / `404` / `409`** | Handled globally via `@RestControllerAdvice` | Bad validation (`400`), missing ID (`404`), or duplicate state conflict (`409`). |

:::callout{type="tip" title="Always Build Location URIs Dynamically"}
Never hardcode `"http://localhost:8080/api/v1/orders/" + id`! Using **`ServletUriComponentsBuilder.fromCurrentRequest()`** automatically picks up the active host, HTTPS scheme, reverse-proxy `Forwarded` headers, and base path in every environment (laptop, QA, and Kubernetes)!
:::

:::solution{title="Checkpoint: Why does deleteOrder return ResponseEntity<Void> with .build() instead of ResponseEntity<String>?"}
HTTP **`204 No Content`** explicitly forbids sending a response body! Using `ResponseEntity<Void>` + `.noContent().build()` clearly signals both to callers and OpenAPI/Swagger docs that zero JSON payload comes back on delete.
:::

---

## 03. Unified Response Envelopes (`ApiResponse<T>`) vs. Direct Bodies

In many enterprise teams, frontend apps ask for **one consistent outer wrapper** on every success response so logging metadata like `timestamp` and `traceId` sit in the same spot on every endpoint!

Using Java 21 **generics** (`Java Core 1.17`) and **`record`**, you can model a clean envelope in 6 lines:

```java
public record ApiResponse<T>(
    boolean success,
    T data,
    Instant timestamp
) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, Instant.now());
    }
}
```

Use it inside a controller returning `ResponseEntity<ApiResponse<OrderSummary>>`:

```json
{
  "success": true,
  "data": {
    "orderId": "ord_99",
    "status": "PAID",
    "quantity": 2
  },
  "timestamp": "2026-12-05T01:30:00Z"
}
```

### Should Every API Use a Custom Envelope? (Design Trade-Off)

Ask yourself honestly before adopting `ApiResponse<T>` everywhere:
- **Option A — Custom Envelope (`ApiResponse<T>`):** Great when internal frontends want uniform `data` + `meta` / pagination blocks across 50 endpoints.
- **Option B — Unwrapped Direct JSON + RFC 7807 `ProblemDetail` for Errors:** Cleaner for public REST APIs, webhooks, and mobile SDKs—since HTTP status codes (`200`, `201`, `404`) already report success/failure without wrapping every object inside `"success": true`!

**The one rule both options share:** **Stay 100% consistent across your API**, and never return `ApiResponse` wrapping a `204 No Content` delete!

:::solution{title="Checkpoint: If your controller method returns ResponseEntity<ApiResponse<OrderSummary>>, which class does Jackson serialize as the JSON root?"}
Spring strips off the `ResponseEntity` HTTP wrapper first (reading its status code and headers), then hands the inner **`ApiResponse<OrderSummary>`** object to Jackson—producing `{"success": true, "data": {...}, "timestamp": "..."}`.
:::

---

## 04. Quick Check

1. Which two things does `ResponseEntity.created(location).body(created)` set on the outgoing HTTP response?
2. Why use `ServletUriComponentsBuilder.fromCurrentRequest()` instead of concatenating `"http://localhost:8080..."`?

:::solution{title="Check Your Answers"}
1. It sets the HTTP status code to **`201 Created`**, adds the **`Location`** header pointing to `location`, and serializes `created` as the JSON response body.
2. Hardcoded `localhost` URLs break immediately in staging and production behind HTTPS load balancers; `ServletUriComponentsBuilder` inspects the incoming request host, port, and context path dynamically.
:::

---

## 05. What Comes Next?

Congratulations—you have wrapped up **Module 09: Building RESTful APIs with Spring MVC** (`9.1`–`9.3`)! You now understand `DispatcherServlet`, Jackson `HttpMessageConverter`s, binding `@PathVariable`/`@RequestParam`/`@RequestBody`/`@RequestHeader`, and crafting clean `ResponseEntity<T>` responses.

Notice one big piece we touched briefly in Lesson 9.2 and Table 02 above: **what happens when `@Valid` fails on bad JSON, or `orderService` throws `OrderNotFoundException`?** Without clean exception handling, Spring returns an ugly raw `500` or generic error!

In our next published lessons (**Module 11: Global Exception Handling & Error Observability**), we dive under the hood into JVM exceptions (`Lesson 11.1`), trace distributed stack traces (`11.2`), and build clean `@RestControllerAdvice` + RFC 7807 `ProblemDetail` handlers!

---

## 06. References & Official Docs

- [Spring Framework API — `ResponseEntity<T>`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/http/ResponseEntity.html)
- [Spring Framework API — `ServletUriComponentsBuilder`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/support/ServletUriComponentsBuilder.html)
- [MDN Web Docs — HTTP Response Status Codes (`200`, `201`, `204`, `4xx`)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)

---

## 07. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`ResponseEntity<T>`** | Spring wrapper giving full control over HTTP status code, headers, and typed response body `T`. |
| **`Location` Header** | Standard `201 Created` header holding the URI of the newly created resource. |
| **`204 No Content`** | Success status code for deletions or actions returning zero HTTP body (`ResponseEntity<Void>`). |
| **Response Envelope** | Consistent outer wrapper object (`ApiResponse<T>`) carrying `data` alongside standard metadata like `timestamp`. |
