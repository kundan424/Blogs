---
title: "Global Exception Handling in Spring Boot (@RestControllerAdvice & @ExceptionHandler)"
slug: spring-boot-global-exception-handling-restcontrolleradvice-exceptionhandler
subject: backend-distributed-systems
abstract: "A complete progression from unhandled 500 Internal Server Errors and repetitive try-catch blocks to clean Global Exception Handling in Spring Boot 3: building three sample APIs throwing ArithmeticException, NullPointerException, and a custom checked TestException; seeing why client responses hide root causes by default; centralizing error responses with @RestControllerAdvice, @ControllerAdvice, and @ExceptionHandler; and returning structured ResponseEntity / ProblemDetail payloads."
tags:
  - spring-boot
  - spring-boot-3
  - exception-handling
  - rest-controller-advice
  - exception-handler
  - spring-mvc
  - interview-guide
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 08m read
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
  lesson: "2.16"
---

# Global Exception Handling in Spring Boot (`@RestControllerAdvice` & `@ExceptionHandler`)

**Global Exception Handling** is an essential part of well-structured Spring Boot applications. Instead of returning opaque `500 Internal Server Error` payloads to clients—or duplicating `try-catch` blocks in every controller endpoint—Spring lets you centralize error handling in a single dedicated handler.

In this guide, we follow the complete progression:
1. Why unhandled exceptions hurt API clients (demonstrated with three APIs throwing **runtime** and **compile-time** exceptions).
2. Why local `try-catch` blocks inside controllers quickly break down.
3. Implementing **Global Exception Handling** cleanly with **`@RestControllerAdvice`** and **`@ExceptionHandler`**.

---

## 1. Starting Example: Three APIs & Intentionally Triggering Exceptions

Suppose we create a Spring Boot application with a `@RestController` exposing three simple endpoints—**API 1**, **API 2**, and **API 3**—returning `"hello"`, `"hi"`, and `"hey"`.

When everything succeeds:
- `GET /api1` → `"hello"`
- `GET /api2` → `"hi"`
- `GET /api3` → `"hey"`

Now let us intentionally introduce **three different exceptions** across those endpoints:

1. **API 1 — `ArithmeticException` (Runtime / Unchecked):** Divide by zero (`10 / 0`).
2. **API 2 — `NullPointerException` (Runtime / Unchecked):** Assign a `String` variable `a = null;` and call `a.length()`.
3. **API 3 — Custom Checked `TestException` (Compile-Time Exception):**
   Create a custom exception extending `Exception` and overriding the constructor that accepts an error message:
   ```java
   public class TestException extends Exception {
       public TestException(String message) {
           super(message);
       }
   }
   ```
   Because `TestException` extends `Exception` (rather than `RuntimeException`), it is a **checked (compile-time) exception**—so the compiler requires declaring `throws TestException` on the method signature (and no statements can follow `throw` inside the same execution path).

Here is the controller with all three exceptions:

```java
@RestController
public class DemoController {

    @GetMapping("/api1")
    public String api1() {
        int result = 10 / 0; // Throws ArithmeticException: / by zero
        return "hello";
    }

    @GetMapping("/api2")
    public String api2() {
        String a = null;
        int len = a.length(); // Throws NullPointerException
        return "hi";
    }

    @GetMapping("/api3")
    public String api3() throws TestException {
        throw new TestException("This is a test error message");
    }
}
```

### What Happens When We Call These APIs?

Run the project and call `/api1`, `/api2`, and `/api3` in Postman:
- Every endpoint responds with **`500 Internal Server Error`** and a generic error body like:
  ```json
  {
    "timestamp": "2026-12-06T12:00:00.000+00:00",
    "status": 500,
    "error": "Internal Server Error",
    "path": "/api1"
  }
  ```
- **Console logs vs. API response:** In your server logs, you can clearly see `ArithmeticException: / by zero`, `NullPointerException`, and `TestException: This is a test error message`. **In the HTTP response body, however, the caller receives zero information about what actually went wrong!**

If a frontend UI or external API client connects to your service, telling them only `"500 Internal Server Error"` gives them no actionable reason to display or recover from. We need a controlled response body explaining the error cleanly.

---

## 2. First Attempt: Local `try-catch` Inside Every Endpoint (And Why It Breaks Down)

The natural first instinct in Java is wrapping each endpoint body in a **`try-catch`** block and returning `e.getMessage()` and `e.getClass()` in the response:

```java
@RestController
public class DemoController {

    @GetMapping("/api1")
    public String api1() {
        try {
            int result = 10 / 0;
            return "hello";
        } catch (Exception e) {
            return e.getClass().getSimpleName() + ": " + e.getMessage();
        }
    }

    @GetMapping("/api2")
    public String api2() {
        try {
            String a = null;
            int len = a.length();
            return "hi";
        } catch (Exception e) {
            return e.getClass().getSimpleName() + ": " + e.getMessage();
        }
    }

    @GetMapping("/api3")
    public String api3() {
        try {
            throw new TestException("This is a test error message");
        } catch (Exception e) {
            return e.getClass().getSimpleName() + ": " + e.getMessage();
        }
    }
}
```

### Why Controller-Level `try-catch` Does Not Scale

Repeating `try-catch` in all three methods reveals three immediate problems in real applications:

1. **Massive Boilerplate & Code Duplication:** A production codebase has dozens of controllers and hundreds of endpoints—copying `try-catch` into every method bloats business/routing code and violates DRY.
2. **Inconsistent HTTP Status Codes:** Simply returning a `String` inside `catch` returns **`200 OK`** even though an error occurred! Setting proper status codes (`400`, `404`, `500`) manually in every `catch` block makes duplication even worse.
3. **Mixed Responsibilities:** Controllers should focus strictly on request mapping and delegating to services—not exception formatting.

What we want instead is clean controller methods with **zero `try-catch` noise**, backed by one **Global Exception Handler**.

---

## 3. The Solution: Global Exception Handling with `@RestControllerAdvice` & `@ExceptionHandler`

Spring MVC solves cross-controller exception handling cleanly with two annotations:

1. **`@RestControllerAdvice`** (on a dedicated handler class):
   - Combines **`@ControllerAdvice`** + **`@ResponseBody`** (just like `@RestController` = `@Controller` + `@ResponseBody` covered in [Lesson 2.4](/notes/spring-boot-restcontroller-vs-controller-explained)).
   - Intercepts exceptions thrown from **any** `@RestController` across your entire application and serializes the handler return value straight into the HTTP response body (as JSON).
2. **`@ExceptionHandler(...)`** (on methods inside that class):
   - Targets specific exception classes (`ArithmeticException.class`, `NullPointerException.class`, `TestException.class`, or a fallback `Exception.class`).

```text
GET /api1, /api2, or /api3
       │
       ▼
DemoController (Zero try-catch!) ──► Throws ArithmeticException / NPE / TestException
       │
       ▼  Intercepted by DispatcherServlet (ExceptionHandlerExceptionResolver)
GlobalExceptionHandler (@RestControllerAdvice)
       ├── @ExceptionHandler(ArithmeticException.class)  ──► 400 Bad Request JSON
       ├── @ExceptionHandler(NullPointerException.class) ──► 500 Server Error JSON
       ├── @ExceptionHandler(TestException.class)        ──► 400 / Custom Status JSON
       └── @ExceptionHandler(Exception.class)            ──► Fallback 500 JSON
```

### Step 1: Define a Structured Error Payload (`ErrorResponse`)

Instead of raw plain text, return a consistent JSON structure to API callers:

```java
public record ErrorResponse(
        int status,
        String exceptionType,
        String message,
        LocalDateTime timestamp
) {}
```

### Step 2: Create `GlobalExceptionHandler`

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ArithmeticException.class)
    public ResponseEntity<ErrorResponse> handleArithmeticException(ArithmeticException ex) {
        ErrorResponse body = new ErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                ex.getClass().getSimpleName(),
                ex.getMessage(),
                LocalDateTime.now()
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<ErrorResponse> handleNullPointerException(NullPointerException ex) {
        ErrorResponse body = new ErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                ex.getClass().getSimpleName(),
                "Unexpected null reference encountered",
                LocalDateTime.now()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    @ExceptionHandler(TestException.class)
    public ResponseEntity<ErrorResponse> handleTestException(TestException ex) {
        ErrorResponse body = new ErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                ex.getClass().getSimpleName(),
                ex.getMessage(),
                LocalDateTime.now()
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    // Fallback handler for any other unhandled exception
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        ErrorResponse body = new ErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                ex.getClass().getSimpleName(),
                ex.getMessage(),
                LocalDateTime.now()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
```

### Step 3: Clean `DemoController` (No `try-catch` Needed!)

Go back to the clean `DemoController` from Section 1 (`api1`, `api2`, `api3 throws TestException`)—no `try-catch` blocks anywhere:

- Calling `GET /api1` now returns **`400 Bad Request`** with:
  ```json
  {
    "status": 400,
    "exceptionType": "ArithmeticException",
    "message": "/ by zero",
    "timestamp": "2026-12-06T23:10:00"
  }
  ```
- Calling `GET /api3` returns **`400 Bad Request`** with `"message": "This is a test error message"` and `"exceptionType": "TestException"`.

---

## 4. How `@ExceptionHandler` Resolution Works & Spring Boot 3 `ProblemDetail`

Two important details interviewers frequently ask about Global Exception Handling:

1. **Most-Specific Exception Wins First:**
   In `GlobalExceptionHandler`, both `TestException` (which extends `Exception`) and the fallback `@ExceptionHandler(Exception.class)` match a thrown `TestException`. Spring's `ExceptionHandlerExceptionResolver` always selects the **most specific exception handler** in the inheritance hierarchy (`TestException` over `Exception`), and only falls back to `@ExceptionHandler(Exception.class)` when no more specific handler matches.
2. **Scoping `@RestControllerAdvice`:**
   By default, `@RestControllerAdvice` applies globally to every controller. You can also narrow its scope if needed:
   - By package: `@RestControllerAdvice(basePackages = "com.example.api.v1")`
   - By annotation: `@RestControllerAdvice(annotations = RestController.class)`
3. **Standard RFC 7807 / RFC 9457 with `ProblemDetail` (Spring Boot 3):**
   In Spring Boot 3 / Spring Framework 6, instead of writing a custom `ErrorResponse` record, you can return Spring's built-in `org.springframework.http.ProblemDetail` (or extend `ResponseEntityExceptionHandler` to handle built-in Spring MVC exceptions such as validation failures uniformly).

---

## 5. Summary: Local `try-catch` vs. Global `@RestControllerAdvice`

| Approach | Code Duplication | HTTP Status Control | Separation of Concerns | Recommended For |
| :--- | :--- | :--- | :--- | :--- |
| **No Handling** | None | Generic `500` with opaque body | N/A | Never in production APIs |
| **Controller `try-catch`** | High (repeated per API) | Manual in every `catch` block | Poor (mixes routing & error formatting) | Only localized recovery (e.g. fallback cache) |
| **`@RestControllerAdvice` + `@ExceptionHandler`** | **Zero** (single central class) | **Explicit & consistent** via `ResponseEntity` | **Clean** (controllers stay readable) | **All REST API error mapping** |

---

## 6. Authoritative References & Further Reading

1. [Spring Framework Reference — Controller Advice (`@ControllerAdvice` & `@RestControllerAdvice`)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-advice.html)
2. [Spring Framework Reference — `@ExceptionHandler` Methods](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-exceptionhandler.html)
3. [Spring Framework Reference — Error Responses (`ProblemDetail` / RFC 9457)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)
