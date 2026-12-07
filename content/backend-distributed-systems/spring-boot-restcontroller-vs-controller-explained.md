---
title: "Difference Between @RestController and @Controller in Spring Boot"
slug: spring-boot-restcontroller-vs-controller-explained
subject: backend-distributed-systems
abstract: "A complete, demo-driven explanation of @RestController vs. @Controller for Spring Boot interviews: debunking the JSON vs. HTML misconception, showing how @Controller treats return values as view names (404 until Thymeleaf resolves rahul.html via ViewResolver), proving @Controller can return JSON too via MappingJackson2JsonView and ModelAndView, and demonstrating how @ResponseBody bypasses ViewResolver to show why @RestController = @Controller + @ResponseBody."
tags:
  - rest-controllers
  - spring-mvc
  - rest-api
  - spring-boot
  - spring-boot-3
  - interview-guide
  - architecture
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 07m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-09"
  moduleName: "Building RESTful APIs with Spring MVC"
  lesson: "9.2"
---

# Difference Between `@RestController` and `@Controller` in Spring Boot

**`@RestController` vs. `@Controller`** is one of the most frequently asked Spring Boot interview questions. The question looks simple on the surface, yet a crisp, accurate answer requires explaining **how Spring MVC resolves return values** rather than repeating a common myth.

Let us start with a concrete Spring Boot setup, expose the #1 misconception, prove every difference live in code and Postman, and finish with a concise summary table you can keep for interview revision.

---

## 1. The #1 Misconception in Interviews

Suppose we create a minimal Spring Boot application with a single endpoint `GET /name` returning the hardcoded string `"Rahul"`:

```java
@RestController
public class NameController {

    @GetMapping("/name")
    public String getName() {
        return "Rahul";
    }
}
```

When interviewers ask *"What is the difference between `@RestController` and `@Controller`?"*, a huge number of developers answer:

> *"We use `@RestController` when we want to return a JSON response, and `@Controller` when we want to return an HTML or JSP (Java Server Pages) response."*

**That is a misconception.** It is **not** the true difference—because you can return a JSON response using `@Controller` as well!

---

## 2. Difference 1 — Direct Response Data vs. View Name

Here is the **actual** core difference:

- **`@RestController`** treats the method's return value **directly as response data** written straight into the HTTP response body.
- **`@Controller`** treats the method's return value as a **view name** (the identifier of a view/template—whether HTML, JSP, JSON, or another format).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             How Spring Boot Interprets Return Value "Rahul"             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  @RestController ──► Treats "Rahul" as DATA ──► Writes "Rahul" directly │
│                                                  to HTTP Response Body  │
│                                                                         │
│  @Controller     ──► Treats "Rahul" as a VIEW NAME                      │
│                          │                                              │
│                          ▼                                              │
│                    ViewResolver searches templates / view beans         │
│                    ├── Found (e.g. templates/rahul.html) ──► Renders it │
│                    └── Missing                           ──► 404 Error  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Proof Step A: `@RestController` Returns `"Rahul"` Directly

With `@RestController` on `NameController`, run the Spring Boot app and call `GET http://localhost:8080/name` in Postman:
- **Response:** `200 OK` with body **`Rahul`**.
- `@RestController` treated `"Rahul"` purely as response data and sent it directly to the client.

### Proof Step B: Switching to `@Controller` Returns `404 Not Found`

Now change only one line—replace `@RestController` with `@Controller`:

```java
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class NameController {

    @GetMapping("/name")
    public String getName() {
        return "Rahul";
    }
}
```

Restart the application and hit `GET http://localhost:8080/name` again in Postman:
- **Response:** **`404 Not Found`**!
- **Why did the exact same URL fail with `404`?** Because under `@Controller`, Spring did **not** treat `"Rahul"` as data—it treated `"Rahul"` as the **name of a view/template**, searched the project for a view named `Rahul`, found none, and returned `404`.

### Proof Step C: Adding an HTML View (`rahul.html`) + Thymeleaf

To verify that `@Controller` really is looking for a template matching `"Rahul"`, let us create that view:

1. Add the **Thymeleaf** starter dependency in `pom.xml` so Spring Boot can locate HTML templates from `src/main/resources/templates/`:
   ```xml
   <dependency>
       <groupId>org.springframework.boot</groupId>
       <artifactId>spring-boot-starter-thymeleaf</artifactId>
   </dependency>
   ```
2. Create `src/main/resources/templates/rahul.html`:
   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
       <meta charset="UTF-8">
       <title>Names</title>
   </head>
   <body>
       <h1>Name1</h1>
       <p>Rahul</p>
   </body>
   </html>
   ```
3. Reload Maven, restart the app (without touching `NameController` at all!), and hit `GET http://localhost:8080/name` in Postman.
4. **Response:** `200 OK` returning the full rendered `rahul.html` template!

---

## 3. Difference 2 — `ViewResolver` Behind the Scenes

How did Spring MVC know that returning `"Rahul"` from `@Controller` should load `src/main/resources/templates/rahul.html`?

It used Spring MVC's **`ViewResolver`** interface:

- **`@Controller` uses `ViewResolver`:** When a `@Controller` method returns a view name (`"Rahul"`), Spring passes that name to a **`ViewResolver`** implementation, which locates the matching template (`templates/rahul.html`), renders it, and writes the result to the HTTP response.
- **`@RestController` does not need `ViewResolver`:** Because the return value is serialized straight into the response body as data, `ViewResolver` is never invoked.

---

## 4. Debunking the Myth: Returning JSON from `@Controller` (`MappingJackson2JsonView`)

To prove once and for all that `@Controller` is **not** limited to HTML/JSP and can return **JSON** too, let us build a JSON view using Spring's `View` interface and `ModelAndView`.

:::callout{type="note" title="Legacy Pattern Used Only for Demonstration"}
Modern Spring Boot applications use `@RestController` to return JSON cleanly. The `View` bean + `ModelAndView` setup below is an older Spring MVC pattern shown strictly to prove how `@Controller` works with JSON views under the hood.
:::

1. Remove `rahul.html` and declare a JSON `View` bean inside your main `@SpringBootApplication` class (using **`MappingJackson2JsonView`**, an implementation of Spring's `View` interface):

   ```java
   @SpringBootApplication
   public class DemoApplication {

       public static void main(String[] args) {
           SpringApplication.run(DemoApplication.class, args);
       }

       @Bean("jsonViewTemplate")
       public View jsonViewTemplate() {
           return new MappingJackson2JsonView();
       }
   }
   ```

2. Update `NameController` (still annotated with **`@Controller`**, **not** `@RestController`) to return a `ModelAndView` holding the view name `"jsonViewTemplate"` and a `Map<String, Object>` containing our data:

   ```java
   @Controller
   public class NameController {

       @GetMapping("/name")
       public ModelAndView getName() {
           Map<String, Object> map = new HashMap<>();
           map.put("name", "Rahul");
           return new ModelAndView("jsonViewTemplate", map);
       }
   }
   ```

3. Restart the app and call `GET http://localhost:8080/name` in Postman:
   ```json
   {
       "name": "Rahul"
   }
   ```

Both `@Controller` and `@RestController` can produce JSON! What actually differentiates them is **returning a view name (resolved via `ViewResolver`) vs. returning raw data directly in the response body**.

---

## 5. Difference 3 — `@ResponseBody` & Why `@RestController = @Controller + @ResponseBody`

What if you keep **`@Controller`** on your class, revert `getName()` back to returning `"Rahul"`, and do **not** create any HTML or JSON view—how can `@Controller` still return `"Rahul"` directly without a `404`?

Add **`@ResponseBody`**:

```java
@Controller
public class NameController {

    @GetMapping("/name")
    @ResponseBody
    public String getName() {
        return "Rahul";
    }
}
```

Re-run and hit `GET http://localhost:8080/name` in Postman:
- **Response:** `200 OK` with **`Rahul`** (no `404`!).
- **Why?** **`@ResponseBody` explicitly instructs Spring MVC to bypass `ViewResolver`** and write the return value directly into the HTTP response body.

And if you inspect the source definition of **`@RestController`**, you will see it is literally a **composed annotation** containing both **`@Controller`** and **`@ResponseBody`**:

```java
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Controller
@ResponseBody
public @interface RestController {
    // Convenience meta-annotation so you never repeat @ResponseBody on every handler
}
```

Spring Boot introduced `@RestController` so REST API developers can annotate a controller once without placing `@ResponseBody` on every class or method manually.

---

## 6. Interview Cheat Sheet: Summary of Differences

| Aspect | `@RestController` | `@Controller` |
| :--- | :--- | :--- |
| **Return Value Interpretation** | Treats return value **directly as response data** written to the HTTP response body. | Treats return value as a **view name** (HTML, JSP, JSON view, etc.). |
| **View Resolution (`ViewResolver`)** | **No `ViewResolver` needed**—skips view resolution completely. | Uses Spring MVC's **`ViewResolver`** to locate and render the template for the view name. |
| **Composition & `@ResponseBody`** | Convenience combination of **`@Controller` + `@ResponseBody`**. | Requires explicit **`@ResponseBody`** if you want to bypass `ViewResolver` and return data directly. |
| **Can It Return JSON?** | Yes (built-in via `HttpMessageConverter`). | Yes (either via a JSON `View` like `MappingJackson2JsonView` or via `@ResponseBody`). |

---

## 7. Authoritative References & Further Reading

1. [Spring Framework Reference — `@Controller` & Annotated Controllers](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html)
2. [Spring Framework Reference — `@ResponseBody` & `@RestController`](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responsebody.html)
3. [Spring Framework Reference — View Resolution (`ViewResolver` & `ModelAndView`)](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/viewresolver.html)
4. [Spring Framework Javadoc — `MappingJackson2JsonView`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/view/json/MappingJackson2JsonView.html)
