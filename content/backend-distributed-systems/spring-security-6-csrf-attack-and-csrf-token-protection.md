---
title: "CSRF Attack & CSRF Token Protection Explained"
slug: spring-security-6-csrf-attack-and-csrf-token-protection
subject: backend-distributed-systems
abstract: "Understand Cross-Site Request Forgery (CSRF) from first principles: how an evil website exploits browser-managed JSESSIONID cookies to forge requests against your bank or trusted APIs, why GET endpoints behave differently from state-changing POST/PUT/DELETE endpoints, replicating both GET and POST CSRF attacks locally, and how Spring Security blocks forged requests with CSRF tokens via REST (/csrf + X-CSRF-TOKEN) and hidden HTML form fields (_csrf on /logout)."
tags:
  - spring-security
  - spring-security-6
  - csrf
  - csrf-token
  - web-security
  - jsessionid
  - spring-boot
  - spring-boot-3
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 09m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: spring-boot-production-mastery
  name: "Spring Boot"
  module: "sb-mod-18"
  moduleName: "Spring Security 6"
  lesson: "18.4"
---

# CSRF Attack & CSRF Token Protection Explained

In the previous lessons of this Spring Security 6 module, we saw how `JSESSIONID` cookies maintain authenticated sessions across requests. Now we examine one of the most important web security vulnerabilities tied directly to session cookies—**CSRF (Cross-Site Request Forgery)**—and how **Spring Security** prevents it using a **CSRF token**.

---

## 01. What Is a CSRF Attack? (A Real-Life Browser Scenario)

**CSRF** stands for **Cross-Site Request Forgery**.

Imagine this everyday browser scenario:
1. You open your browser and log in to a legitimate, trusted website—for example, your **bank**, your **email**, or another sensitive application.
2. While still logged in, you visit a different site in another tab—perhaps searching for a pirated movie download or clicking on an unexpected popup—and land on a **malicious ("evil") website** without realizing it.
3. Behind your back, that evil website **pretends to be the legitimate client** where you are already logged in and sends HTTP requests straight to your trusted application's API!

If your application is not CSRF-protected, its APIs are exposed to a CSRF attack:
- **Money could be deducted** from your bank account.
- **Stocks or orders could be tampered with**.
- **You could be forcibly logged out** of your own account.

In short, a **CSRF attack** is a malicious website pretending to be a legitimate client where the user is already authenticated, tricking the user's browser into hitting the trusted server's APIs.

---

## 02. How Does an Evil Website Pretend to Be You? (The `JSESSIONID` Cookie Trap)

How does an unrelated website get the server to treat its forged API request as coming from *you*? The key lies in **`JSESSIONID`** and **browser cookie behavior**.

Using our baseline Spring Boot + `spring-boot-starter-security` app (`/hello`, `/hey`, `/hi` with `thecuriouscoder` / `12345`):
1. When you log in to `http://localhost:8080`, Spring Security creates a session (`JSESSIONID`, for example `8524...BD7`) and stores it in your **browser's cookie jar**.
2. On every subsequent request to `localhost:8080`, the browser **automatically attaches `Cookie: JSESSIONID=8524...BD7`** in the request headers.
3. Because the backend trusts that `JSESSIONID` to identify who is authenticated, **anyone who triggers a request from your browser to `localhost:8080` gets your `JSESSIONID` sent automatically by the browser**!

```text
  USER LOGGED IN ON localhost:8080 (Browser holds Cookie: JSESSIONID=8524...BD7)
         │
         ▼  User visits malicious site (win-iphone.html) & clicks "Claim your gift"
┌────────────────────────────┐
│ Evil Website               │  Submits hidden/bait form to localhost:8080
└──────────────┬─────────────┘
               │ Browser AUTOMATICALLY attaches `Cookie: JSESSIONID=8524...BD7`!
               ▼
┌────────────────────────────┐
│ Spring Boot Server         │  Sees valid JSESSIONID ──▶ thinks request is legitimate!
└────────────────────────────┘
```

---

## 03. Replicating a Live CSRF Attack on `GET /hello`

Let's replicate a CSRF attack locally step by step.

### Step 1: Log In and Note Your `JSESSIONID`
1. Start the application, log out if already signed in, and log back in as `thecuriouscoder` / `12345`.
2. Hit `http://localhost:8080/hi` and inspect **Network → Request Headers → Cookie**: note the active `JSESSIONID` (e.g., `8524...BD7`).

### Step 2: Create the Bait "Evil" Page (`win-iphone.html`)
To simulate a malicious external site, create a standalone HTML page that lures the user with a free iPhone gift button while pointing its `<form>` action at your running Spring Boot API:

```html title="win-iphone.html"
<!DOCTYPE html>
<html>
<head>
    <title>Win an iPhone!</title>
</head>
<body>
    <h1>Click here for a free gift!</h1>
    <form action="http://localhost:8080/hello" method="get">
        <button type="submit">Claim your gift</button>
    </form>
</body>
</html>
```

### Step 3: Trigger the Attack & Inspect Network Headers
Open `win-iphone.html` in the same browser where you logged into `localhost:8080`, open DevTools → **Network**, and click **Claim your gift**:
- The browser fires a request to `http://localhost:8080/hello`.
- Inspect the request headers: **`Cookie: JSESSIONID=8524...BD7`** was attached **automatically by the browser**—the exact same `JSESSIONID` from your legitimate session!
- The server responds with **`Hello World`**.

### What Happens If You Are Logged Out?
Log out of `http://localhost:8080`, return to `win-iphone.html`, and click **Claim your gift** again:
- The attack **fails** (redirected to `/login`), because you have no active session cookie on `localhost:8080` for the browser to attach. CSRF only works when the victim holds an active authenticated session!

---

## 04. Why Did `GET /hello` Succeed With Spring Security Enabled?

Wait—we already have `spring-boot-starter-security` enabled! Why didn't Spring Security block the forged `GET /hello` request from `win-iphone.html`? Does Spring Security not protect against CSRF?

It **does** protect against CSRF—just **not on `GET` requests**, for two critical architectural reasons:

1. **The Evil Site Cannot Read the Response:** Even though the browser automatically attaches `JSESSIONID` and hits `http://localhost:8080/hello`, **the external evil website does not receive or read the response body** (`"Hello World"` is rendered to the user's browser, not handed back to the attacker's server).
2. **`GET` Endpoints Must Never Mutate State:** By HTTP design, a `GET` endpoint is strictly read-only—it returns data and **never** writes to a database or deducts money. *(If your `GET` endpoint ever deducts money or changes state, that is a broken API design!)*

Because read-only `GET` requests do not alter server state and attackers cannot read cross-origin responses, CSRF protection focuses on **state-changing HTTP methods: `POST`, `PUT`, and `DELETE`**.

---

## 05. Replicating a `POST` Attack (`BankController`) & Watching Spring Security Block It

Let's test what happens on a state-changing `POST` endpoint!

### Step 1: Create `BankController.java`

```java title="BankController.java"
package com.example.securitydemo.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/bank")
public class BankController {

    @PostMapping("/debit")
    public String debit() {
        // In a real banking system, this performs a database write / debits money
        return "Money deducted";
    }
}
```

### Step 2: Update the Evil HTML Page (`win-iphone-2.html`) to Send `POST`

```html title="win-iphone-2.html"
<!DOCTYPE html>
<html>
<head>
    <title>Win an iPhone!</title>
</head>
<body>
    <h1>Click here for a free gift!</h1>
    <form action="http://localhost:8080/bank/debit" method="post">
        <button type="submit">Claim your gift</button>
    </form>
</body>
</html>
```

### Step 3: Trigger the `POST` Attack While Logged In
1. Restart the Spring Boot app and log in at `http://localhost:8080/hi` (`thecuriouscoder` / `12345`).
2. Open `win-iphone-2.html` with DevTools → **Network** open and click **Claim your gift**.
3. Look at what happens:
   - Instead of `"Money deducted"`, the browser displays an error page!
   - Check the Network tab: `POST http://localhost:8080/bank/debit` still carried `Cookie: JSESSIONID=...`, **yet Spring Security rejected it with `403 Forbidden`!**

Why? Because by default, Spring Security enforces **CSRF protection on every state-changing endpoint (`POST`, `PUT`, `DELETE`)**—requiring not just a valid `JSESSIONID` session, but also a valid **CSRF token**.

---

## 06. How the CSRF Token Works (Why Evil Sites Cannot Forge It)

A **CSRF Token** is a unique, server-generated secret value that a client must explicitly include on state-changing requests (`POST`, `PUT`, `DELETE`) **in addition to** the `JSESSIONID` session cookie.

**Why can't an evil website bypass it?**
- **`JSESSIONID`** is stored in a **cookie** and sent **automatically** by the browser on any request to your domain.
- The **CSRF Token** is **NOT sent automatically by the browser** as a cross-site cookie! Because the malicious site neither possesses the token nor can inject it into your request automatically, Spring Security rejects the forged `POST` with `403 Forbidden`.

### Two Ways Legitimate Clients Obtain the CSRF Token

1. **Exposed via a Backend API Endpoint:** The client calls a `GET` endpoint (e.g., `/csrf`) to retrieve the current CSRF token before making a `POST`/`PUT`/`DELETE` request (common in Postman tests and decoupled clients).
2. **Embedded Inside a Server-Rendered HTML Form (or JavaScript):** When the server renders an HTML form (such as Spring Security's `/logout` page), it embeds a hidden input containing the CSRF token right inside the form.

Let's walk through both mechanisms live!

---

## 07. Method 1: Exposing a `/csrf` Endpoint & Testing `POST /bank/debit` in Postman

Suppose we try calling `POST http://localhost:8080/bank/debit` directly in Postman:
1. With no auth → **`401 Unauthorized`**.
2. Add Basic Auth (`thecuriouscoder` / `12345`) and send `POST /bank/debit` → **still `401 Unauthorized` / blocked**, because Postman sent the session cookie / credentials **without a CSRF token**!

### Step 1: Expose a `/csrf` Endpoint

Spring Security stores the active `CsrfToken` as a request attribute keyed by `CsrfToken.class.getName()`. Expose a `GET /csrf` endpoint to return it:

```java title="CsrfController.java"
package com.example.securitydemo.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CsrfController {

    @GetMapping("/csrf")
    public CsrfToken getCsrf(HttpServletRequest request) {
        return (CsrfToken) request.getAttribute(CsrfToken.class.getName());
    }
}
```

### Step 2: Fetch the Token in Postman (`GET /csrf`)

Restart the app and call `GET http://localhost:8080/csrf` in Postman with **Basic Auth** (`thecuriouscoder` / `12345`):

```json
{
  "parameterName": "_csrf",
  "headerName": "X-CSRF-TOKEN",
  "token": "ucnI...example-token-value...DKC"
}
```

Notice the two key fields returned in the JSON response:
- **`headerName`:** `X-CSRF-TOKEN` (the exact HTTP header name Spring Security expects)
- **`token`:** the unique CSRF token string

### Step 3: Call `POST /bank/debit` With `X-CSRF-TOKEN`

1. Verify `GET /hi` still succeeds **without** any CSRF token header (confirming `GET` endpoints do not require CSRF tokens).
2. Switch to `POST http://localhost:8080/bank/debit` with Basic Auth:
   - Without `X-CSRF-TOKEN` (or with an old/stale token value) → blocked (`401` / `403`).
   - Add header **`X-CSRF-TOKEN: <fetched-token>`** and hit **`http://localhost:8080/bank/debit`** *(watch out for path typos like `/debit` returning `404 Not Found` instead of `/bank/debit`!)* → **`200 OK` ("Money deducted")**!

---

## 08. Method 2: Hidden `_csrf` Field in Server-Rendered HTML Forms (`/logout` Demo)

Now observe the second delivery mechanism directly inside the browser using Spring Security's built-in **`/logout`** page!

1. Log in on Chrome at `http://localhost:8080/hi` (`thecuriouscoder` / `12345`).
2. Visit `http://localhost:8080/logout`. Spring Security displays the confirmation page: *"Are you sure you want to log out?"* with a **Log Out** button.
3. Why does clicking **Log Out** work? Clicking that button fires **`POST /logout`**—a state-changing `POST` request that **requires a CSRF token**!
4. Open DevTools → **Elements** on `/logout` and inspect the `<form>` inside `<body>`:

```html
<form class="form-signin" method="post" action="/logout">
    <h2 class="form-signin-heading">Are you sure you want to log out?</h2>
    <input name="_csrf" type="hidden" value="ucnI...DKC" />
    <button class="btn btn-lg btn-primary btn-block" type="submit">Log Out</button>
</form>
```

Look at that hidden `<input>` field:
- **`name="_csrf"`** (matching `parameterName` from the `CsrfToken` object!)
- **`type="hidden"`**
- **`value="..."`** (the server-rendered CSRF token for this session)

5. Enable **Preserve log** in DevTools → **Network**, click **Log Out**, and inspect the **`POST /logout`** request **Payload**:

```text
_csrf: ucnI...DKC
```

The browser submitted `_csrf` inside the form payload because the legitimate HTML page from `localhost:8080` embedded it when rendering `/logout`. An evil third-party site (`win-iphone-2.html`) never has access to that token, so any forged `POST`, `PUT`, or `DELETE` request from an attacker is rejected immediately with `403 Forbidden`.

---

## 09. Summary Comparison: `GET` vs. `POST / PUT / DELETE` Under CSRF

| Aspect | `GET` Endpoints (`/hello`, `/hi`) | State-Changing Endpoints (`POST`, `PUT`, `DELETE` — e.g. `/bank/debit`, `/logout`) |
| :--- | :--- | :--- |
| **Expected Behavior** | Read-only; must **never** mutate DB or deduct money | Mutates application/database state |
| **Session Cookie (`JSESSIONID`)** | Sent automatically by browser | Sent automatically by browser |
| **CSRF Token Required?** | **No** (cross-site attacker cannot read response) | **Yes** (`X-CSRF-TOKEN` header or `_csrf` form field) |
| **Forged Request From Evil Site** | Executes, though response is unreadable cross-origin | **Blocked (`403 Forbidden`)** because attacker lacks CSRF token |

---

## 10. Authoritative References & Further Reading

- [Spring Security Reference — Cross Site Request Forgery (CSRF) Protection](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)
- [Spring Security Reference — `CsrfToken` & Single-Page / API Client Integration](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html#csrf-integration)
- [OWASP — Cross-Site Request Forgery (CSRF) Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
