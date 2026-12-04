---
title: "REST Controllers: @RestController, Path Variables, Request Bodies & Headers"
slug: spring-boot-rest-controllers-path-variables-request-bodies-headers
subject: backend-distributed-systems
abstract: Build clean REST endpoints in Spring Boot 3 using @RestController and HTTP verb mappings, bind URL segments (@PathVariable), query filters (@RequestParam), headers (@RequestHeader), and validated JSON payloads (@Valid @RequestBody), and avoid common binding traps.
tags:
  - rest-controllers
  - spring-mvc
  - rest-api
  - spring-boot
  - spring-boot-3
  - api-design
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

In [Lesson 9.1](/notes/spring-mvc-architecture-dispatcherservlet-handlermappings-httpmessageconverters), we watched `DispatcherServlet` route HTTP requests through `HandlerMapping` and `HandlerAdapter` right up to your Java method.

Now look at any real incoming HTTP request—notice it carries data in **four completely different places**: the URL path, the query string, HTTP headers, and the JSON body. Picking the wrong Spring annotation (or confusing `@PathVariable` with `@RequestParam`) quickly turns your API into an inconsistent mess.

Let's map every part of an HTTP request directly to its Spring MVC annotation, build a clean Java 21 `OrderController`, and avoid the binding traps that catch developers in production!

---

## 01. Mapping Every Part of an HTTP Request

Look at a raw `POST` request arriving at your service:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│               Where Data Lives in an HTTP Request -> Spring             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   POST /api/v1/customers/cust_42/orders?dryRun=false   HTTP/1.1         │
│                          └──────┬──────┘ └─────┬────┘                   │
│                          @PathVariable    @RequestParam                 │
│                                                                         │
│   X-Idempotency-Key: idem-98a1                                          │
│   └───────────────┬──────────┘                                          │
│             @RequestHeader                                              │
│                                                                         │
│   { "sku": "BOOK-101", "quantity": 2 }                                  │
│   └────────────────┬──────────────────┘                                 │
│          @Valid @RequestBody                                            │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**What this diagram shows:** Spring MVC splits incoming HTTP input across four targeted annotations: **`@PathVariable`** captures required resource identifiers embedded inside the URL path (`cust_42`), **`@RequestParam`** binds URL query string parameters (`?dryRun=false`), **`@RequestHeader`** reads HTTP metadata headers (`X-Idempotency-Key`), and **`@Valid @RequestBody`** triggers Jackson deserialization + Bean Validation on the JSON payload.

---

## 02. `@RestController` & HTTP Verb Mapping Shortcuts

Annotate your API class with **`@RestController`** (`@Controller` + `@ResponseBody` combined) and a base **`@RequestMapping`** path, then use the verb-specific annotations rather than verbose `@RequestMapping(method = RequestMethod.GET)`:

| Annotation | HTTP Verb | Typical Job | Idempotent? |
| :--- | :--- | :--- | :---: |
| **`@GetMapping`** | `GET` | Fetch one resource or list/search | Yes |
| **`@PostMapping`** | `POST` | Create a new resource or trigger action | No *(unless idempotency key used)* |
| **`@PutMapping`** | `PUT` | **Full replacement** of a resource | Yes |
| **`@PatchMapping`** | `PATCH` | **Partial update** of specific fields | Usually |
| **`@DeleteMapping`** | `DELETE` | Delete a resource | Yes |

---

## 03. Hands-On: A Clean Java 21 `OrderController`

Let's put all four binding annotations together using Java 21 **`record` DTOs** and thin delegation to `OrderService` (`Lesson 3.2`):

```java
package com.store.orders.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Clean immutable DTOs using Java 21 records
public record CreateOrderRequest(
    @NotBlank String sku,
    @Min(1) int quantity
) {}

public record OrderSummary(String orderId, String status, int quantity) {}

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // 1. @PathVariable: Identify ONE specific order
    @GetMapping("/{orderId}")
    public OrderSummary getOrder(@PathVariable String orderId) {
        return orderService.findSummary(orderId);
    }

    // 2. @RequestParam: Filter, search, or paginate (with safe defaults!)
    @GetMapping
    public List<OrderSummary> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orderService.listOrders(status, page, size);
    }

    // 3. @RequestHeader + @Valid @RequestBody: Create with validation & metadata
    @PostMapping
    public OrderSummary createOrder(
            @RequestHeader(value = "X-Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request) {
        return orderService.createOrder(idempotencyKey, request);
    }
}
```

### `@PathVariable` vs. `@RequestParam` — Which Should You Pick?

Think of the difference with one simple URI rule:
- **`@PathVariable` (`/orders/{orderId}`) identifies WHICH resource** you are acting on (almost always mandatory; omitting it changes the route completely!).
- **`@RequestParam` (`/orders?status=PAID&page=0`) filters, sorts, or modifies HOW** you query that collection (usually optional or backed by `defaultValue`).

---

## 04. Four Common Controller Traps (And Fixes)

1. **Forgetting `@Valid` next to `@RequestBody`:** Putting `@NotBlank` or `@Min(1)` inside `CreateOrderRequest` does **nothing** by itself! Without **`@Valid`** in the controller parameter list, Spring skips validation and hands invalid input straight to your service! *(Requires `spring-boot-starter-validation` in `pom.xml`.)*
2. **Optional `@RequestParam` crashing with `400 Bad Request`:** By default, `@RequestParam String status` sets `required = true`. Always write `required = false` or `defaultValue = "..."` for optional filters!
3. **`@PathVariable` name mismatch:** Make sure `@GetMapping("/{orderId}")` matches the Java parameter name `@PathVariable String orderId` cleanly (or specify `@PathVariable("orderId")`).
4. **Sending a `@RequestBody` on `@GetMapping`:** Never attach `@RequestBody` to `GET` requests—many HTTP proxies, browsers, and CDNs strip or reject `GET` payloads completely. Use `@RequestParam` for `GET` filters instead!

:::callout{type="tip" title="Keep Controllers Boring & Thin!"}
Never inject `OrderRepository` or put SQL/pricing math inside `@RestController`! A great controller does **only three things**: extract HTTP params/headers/body, trigger `@Valid`, and hand off to `@Service`—making your business logic testable without HTTP!
:::

:::solution{title="Checkpoint: What happens if a client calls GET /api/v1/orders?page=1 WITHOUT sending ?status=PAID?"}
In `listOrders()` above:
- `status` has `required = false`, so Spring passes **`null`** cleanly without error.
- `page` binds **`1`** (parsed automatically from String `"1"` to `int`).
- `size` falls back to **`20`** (`defaultValue = "20"`).
:::

---

## 05. Quick Check

1. What is the design rule separating **`@PathVariable`** from **`@RequestParam`** in REST URIs?
2. Why might `@Min(1) int quantity` inside a `@RequestBody` DTO fail to reject `quantity: -5`?

:::solution{title="Check Your Answers"}
1. Use **`@PathVariable`** to pinpoint a specific resource (`/orders/{id}`), and **`@RequestParam`** to filter, sort, or paginate a collection (`/orders?status=PAID&page=0`).
2. Either **`@Valid`** is missing before `@RequestBody` in the controller signature, or `spring-boot-starter-validation` is missing from `pom.xml`.
:::

---

## 06. What Comes Next?

Look closely at `createOrder()` in `OrderController` above: when it returns `OrderSummary`, Spring Boot returns **`200 OK`** automatically. Wait—REST conventions expect **`201 Created`** with a **`Location: /api/v1/orders/ord_99`** header when creating a new resource, **`204 No Content`** when deleting, and a clean unified JSON envelope across endpoints!

How do we take full control over HTTP status codes, headers, and response structures? That is **`ResponseEntity<T>`, Status Codes & Response Envelopes** in **Lesson 9.3**.

---

## 07. References & Official Docs

- [Spring Framework Reference — Annotated Controllers (`@RestController`, `@RequestMapping`)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html)
- [Spring Framework Reference — Handler Method Arguments (`@PathVariable`, `@RequestParam`, `@RequestBody`, `@RequestHeader`)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/arguments.html)

---

## 08. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **`@RestController`** | Composite annotation (`@Controller` + `@ResponseBody`) writing method returns straight to HTTP response bodies. |
| **`@PathVariable`** | Extracts a dynamic segment embedded in the URI path (`/orders/{orderId}`). |
| **`@RequestParam`** | Extracts query string parameters (`?status=PAID&page=0`), supporting `required = false` and `defaultValue`. |
| **`@RequestBody`** | Deserializes the incoming HTTP JSON/XML payload into a Java DTO via `HttpMessageConverter`. |
| **`@RequestHeader`** | Reads a named HTTP request header (`X-Idempotency-Key`, `Accept-Language`). |
