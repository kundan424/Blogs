---
title: "JWT (JSON Web Token) Authentication in Spring Security 6"
slug: spring-security-6-jwt-json-web-token-authentication
subject: backend-distributed-systems
abstract: "A complete walkthrough of JSON Web Token (JWT) authentication in Spring Security 6: why JWT solves Basic Auth per-request database overhead and Session Auth statefulness, header.payload.signature anatomy (Base64URL encoding vs. secret signing), implementing JwtService with JJWT, exposing /users/authenticate via AuthenticationManager, securing endpoints with JwtFilter (OncePerRequestFilter) before UsernamePasswordAuthenticationFilter, debugging the SecurityContextHolder null check, and handling deleted-user revocation."
tags:
  - spring-security
  - spring-security-6
  - jwt
  - json-web-token
  - stateless-authentication
  - onceperrequestfilter
  - jjwt
  - spring-boot
  - spring-boot-3
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 19m read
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
  lesson: "18.5"
---

# JWT (JSON Web Token) Authentication in Spring Security 6

In this guide, we examine **JWT**, also known as **JSON Web Token**, and implement end-to-end stateless JWT authentication in our Spring Boot + Spring Security 6 project.

---

## 1. Why Do We Need JWT? (Basic Auth vs. Session Auth vs. JWT)

Before writing any JWT code, step back and ask a basic question: when we talk about Spring Security, what do we actually need?

We need to **secure our APIs** so random callers on the internet cannot invoke endpoints and access our data. For that, the server needs a reliable way to identify:

1. **Who the user is** (authentication)
2. **Whether they are allowed to access an API** (authorization)

### Approach 1: Basic Authentication

The simplest way to identify the user is **Basic Authentication** (covered in Lesson 18.3):

- The client sends a `username` and `password` inside the `Authorization` header with **every** API request.
- On the server side, credentials live in the database (for example, MySQL `users`).
- Every time the client calls an API, the server receives the credentials and validates them against the database.

**Why this falls short:**
1. The client must transmit credentials on every single API call.
2. The server must execute a **database query on every single API request** just to authenticate the caller—neither efficient nor scalable under load.

### Approach 2: Session-Based Authentication

The second approach is **Session-Based Authentication**:

- The user logs in **once** with `username` and `password`. Credentials are validated against the database only once.
- After login succeeds, the server generates a **Session ID**, stores session state on the server (in server memory, Redis, or a database), and sends the Session ID back to the client (typically as a cookie such as `JSESSIONID`).
- For every subsequent API call, the client only sends the Session ID. The server looks up that Session ID in its session store, identifies the user, and grants access.

**Why this still has a limitation:**
- The server must **remember** every active session. That makes session-based authentication **stateful**.
- If you run multiple backend instances (microservices or horizontally scaled nodes behind a load balancer), session state must be shared (e.g., via sticky sessions or centralized Redis), adding operational overhead and lookup cost.

### Approach 3: Stateless JWT Authentication

What if the server does **not** store any session state at all, and does **not** need a database lookup on every request?

That is the problem **JWT** solves:

- **Session ID is just a pointer:** the user identity, roles, and expiration live on the server, and the token merely points to that server-side record.
- **JWT is the data itself:** instead of returning an opaque random Session ID, the server creates a signed token that **contains the user's claims inside it** (such as `username`, `roles`, `permissions`, and `expiration`), signs it with a secret key, and returns the token to the client.
- On subsequent requests, the client sends the JWT in the `Authorization: Bearer <token>` header.
- The server does **not** need to remember the token or query the database to check who the caller is—it verifies the cryptographic signature with its secret key, confirms the token has not expired, and reads the claims directly from the token.

| Mechanism | Credentials / Token Sent per Request | Server State | Per-Request DB Auth Lookup | Scalability |
| :--- | :--- | :--- | :--- | :--- |
| **Basic Auth** | `Authorization: Basic <base64(user:pass)>` | Stateless | Yes (every request) | Low (DB bottleneck) |
| **Session Auth** | `JSESSIONID` cookie (pointer) | **Stateful** (server memory / Redis / DB) | Only at login, then session-store lookup | Requires shared session store |
| **JWT** | `Authorization: Bearer <header.payload.signature>` | **Stateless** | Only at `/authenticate` login | High (any node with secret verifies) |

:::callout{type="tip" title="Mental Model: Pointer vs. Self-Contained Data"}
Think of a **Session ID** as a coat-check ticket—useful only because the server keeps the matching coat in its closet. Think of a **JWT** as a tamper-evident passport—it carries your name, roles, and expiry right inside it, signed by an authority whose signature any server node can verify without calling the central closet.
:::

---

## 2. Inside a JWT: Header, Payload, and Signature (`jwt.io`)

If you visit [jwt.io](https://jwt.io), you can inspect any JWT directly in the browser. A JWT always consists of **three dot-separated strings**:

```text
<Header>.<Payload>.<Signature>
```

Each segment has a specific role:

### 1. Header (Algorithm & Token Type)

The header specifies metadata about the token, primarily the **signing algorithm** (`alg`) and token type (`typ`):

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

Examples of algorithms you will see include `HS256` (HMAC with SHA-256), `HS384`, or asymmetric algorithms like `RS384`.

### 2. Payload (Claims / Token Data)

The payload carries **claims**—statements about the user and token metadata:

```json
{
  "sub": "thecuriouscoder",
  "iat": 1733443200,
  "exp": 1733445000
}
```

Standard and custom claims commonly seen in JWTs include:

- `sub` (**Subject**): identifies the principal/username (for example, `"thecuriouscoder"`).
- `iat` (**Issued At**): timestamp when the token was generated.
- `exp` (**Expiration Time**): timestamp after which the token must be rejected.
- Custom claims: e.g., `"name"`, `"admin": true`, `"role": "admin"`, `"user": "thecuriouscoder"`.

### 3. Signature (Integrity Verification)

The signature guarantees that **nobody modified the header or payload in transit** and that the token was minted by a server holding the secret key. Conceptually, HMAC signing computes:

```text
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secretKey
)
```

:::callout{type="warning" title="Crucial Security Distinction: Encoding Is NOT Encryption"}
A very common misconception is that `HS256` encrypts the payload. **It does not.**
- The **Header** and **Payload** are merely **Base64URL-encoded**. Anyone who intercepts the JWT can decode the middle section on `jwt.io` or with any Base64 decoder and read your `sub`, roles, or custom claims in plain JSON. **Never put passwords or sensitive secrets inside a JWT payload.**
- The **Algorithm (`alg`) + Secret Key** produce only the **Signature**—the third section—so the server can verify authenticity and detect tampering.
- Because validation relies on a shared secret key (with symmetric algorithms like `HS256`), if your **secret key leaks**, an attacker can forge valid tokens for any user. Protect the secret key strictly (for example, via environment variables or a secret manager rather than hardcoding in production repositories).
:::

---

## 3. The 4-Step JWT Authentication Lifecycle

Putting the pieces together, stateless JWT authentication follows a clean 4-step lifecycle:

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant SecurityFilter as JwtFilter (OncePerRequestFilter)
    participant AuthMgr as AuthenticationManager
    participant DB as MySQL (users table)
    participant API as Protected Controller (/hi)

    Note over Client,DB: Step 1 — Login & Token Generation
    Client->>AuthMgr: POST /users/authenticate { username, password }
    AuthMgr->>DB: Load UserDetails & verify BCrypt hash
    DB-->>AuthMgr: Valid User
    AuthMgr-->>Client: 200 OK (Signed JWT: header.payload.signature)

    Note over Client,API: Steps 2–4 — Authenticated API Call (No DB Hit)
    Client->>SecurityFilter: GET /hi (Authorization: Bearer <jwt>)
    SecurityFilter->>SecurityFilter: Parse token, verify signature with SECRET, check expiration
    SecurityFilter->>SecurityFilter: Set Authentication in SecurityContextHolder
    SecurityFilter->>API: Forward request
    API-->>Client: 200 OK ("Hi, ...")
```

1. **Token Generation:** User logs in once at `/users/authenticate` with `username` and `password`. After validating credentials against the database, `JwtService` packs claims (`sub`, `iat`, `exp`) and signs the JWT with our secret key.
2. **Client Stores & Sends Token:** On every subsequent protected request (such as `/hi`), the client sends the JWT inside the HTTP `Authorization` header prefixed with `Bearer `:
   ```http
   Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOi...
   ```
3. **Token Validation (`JwtFilter`):** A custom filter reads the `Bearer` header, verifies the signature using the secret key, checks expiration, extracts the username, and populates Spring Security's `SecurityContextHolder`.
4. **Access Granted:** Because `SecurityContextHolder` now holds an authenticated principal, Spring Security authorizes the request and forwards it to the controller—**with zero database calls for authentication**.

---

## 4. Starting Project Recap (Before Adding JWT)

We continue directly in the same Spring Boot project from Lessons 18.3 and 18.4, where we already have:

- **`SecurityConfig`**: defines a `@Bean SecurityFilterChain`, `PasswordEncoder` (`BCryptPasswordEncoder`), and `AuthenticationManager`, with CSRF disabled (`csrf.disable()`), `/users/**` permitted via `.permitAll()`, all other endpoints requiring `.authenticated()`, and HTTP Basic enabled (`.httpBasic(Customizer.withDefaults())`).
- **Database & Entity**: MySQL table `users` mapped to `UserEntity` (`username`, `password`, etc.) and `UserRepository`.
- **`UserService`**: implements `UserDetailsService` (`loadUserByUsername`) to fetch users from MySQL.
- **`UserController`**: exposes endpoints including user registration (`saveUserWithEncodedPassword`, which encodes passwords using `PasswordEncoder` before persisting to MySQL) and protected test endpoints like `/hi` / `/hello`.

Previously, hitting `/hi` in Postman with **Basic Auth** (`username` + raw `password`) passed because `.httpBasic(...)` was enabled and validated credentials against MySQL on every request. Our goal now is to **replace Basic Auth** with **stateless JWT authentication**.

---

## 5. Step 1 — Add JJWT Dependencies to `pom.xml`

JWT creation and parsing are **not** built into `spring-boot-starter-security` out of the box. We add three JJWT artifacts (`io.jsonwebtoken`) to `pom.xml`:

- `jjwt-api`: public JWT builder/parser interfaces (`Jwts`, `Claims`, `SignatureAlgorithm`).
- `jjwt-impl`: runtime implementation of JJWT.
- `jjwt-jackson`: JSON serializer/deserializer backed by Jackson so claims convert cleanly.

```xml
<!-- JJWT (JSON Web Token) dependencies -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
```

After adding these dependencies, reload Maven so IntelliJ/IDE indexes all `io.jsonwebtoken.*` classes.

---

## 6. Step 2 — Build `JwtService` (Token Generation & Validation)

Create a `@Service` class named `JwtService` responsible for two jobs:
1. **Generating** a signed JWT for an authenticated username.
2. **Validating** an incoming JWT's cryptographic signature, checking expiration, and extracting claims.

### Secret Key Setup (`SECRET` and `getSignKey()`)

HMAC SHA-256 (`HS256`) requires a secret key of at least **256 bits** (32 bytes / characters). Define a strong `SECRET` string and convert it into a `java.security.Key` using JJWT's `Keys.hmacShaKeyFor(...)`:

```java
package com.example.securitydemo.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService {

    private static final String SECRET = "this-is-a-very-strong-secret-key-for-hs256-jwt-signing-256-bits";

    private Key getSignKey() {
        byte[] keyBytes = SECRET.getBytes();
        return Keys.hmacShaKeyFor(keyBytes);
    }
```

### Generating Tokens (`generateToken`)

Inside `generateToken(String username)`:
- Prepare a `Map<String, Object> claims = new HashMap<>()` for any extra claims you want to embed (e.g., roles or custom attributes).
- Use `Jwts.builder()` to set:
  - `setClaims(claims)`
  - `setSubject(username)` (sets the `sub` claim)
  - `setIssuedAt(new Date(System.currentTimeMillis()))` (sets `iat`)
  - `setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 30))` (sets `exp` to **30 minutes** from now: `1000 ms * 60 s * 30 min`)
  - `signWith(getSignKey(), SignatureAlgorithm.HS256)`
  - `.compact()` to serialize into `<header>.<payload>.<signature>`.

:::callout{type="note" title="Call Order in Jwts.builder()"}
Call `setClaims(claims)` **before** `.setSubject(username)`, `.setIssuedAt(...)`, and `.setExpiration(...)`—or use `.addClaims(claims)`—because `setClaims(emptyMap)` overwrites previously set standard claims (`sub`, `iat`, `exp`) if invoked afterward.
:::

### Verifying Signature & Extracting Claims

On incoming requests, `JwtFilter` needs to parse the token, verify its signature with the same `getSignKey()`, extract `Claims`, read `sub` (`extractUsername`), and verify the token is not expired (`isTokenExpired`):

```java
    public String generateToken(String username) {
        Map<String, Object> claims = new HashMap<>();
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 30)) // 30 minutes
                .signWith(getSignKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims verifySignatureAndExtractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSignKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String extractUsername(String token) {
        return verifySignatureAndExtractAllClaims(token).getSubject();
    }

    public Date getExpiration(String token) {
        return verifySignatureAndExtractAllClaims(token).getExpiration();
    }

    public boolean isTokenExpired(String token) {
        return getExpiration(token).before(new Date());
    }
}
```

If anyone tampers with even a single character of the header or payload—or signs a token with a different secret key—`parseClaimsJws(token)` throws a `SignatureException` / `JwtException` immediately.

---

## 7. Step 3 — Expose `/users/authenticate` with `AuthRequest` & `AuthenticationManager`

Clients need an endpoint to exchange their `username` and `password` for a JWT.

First, create a simple request POJO `AuthRequest` to bind the JSON login body:

```java
package com.example.securitydemo.dto;

public class AuthRequest {
    private String username;
    private String password;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
```

Next, inject both `AuthenticationManager` and `JwtService` into `UserController` and add `@PostMapping("/authenticate")` (mapped under `/users`, so the full path is `POST /users/authenticate`):

```java
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public UserController(
            UserService userService,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    // Existing registration endpoint: /users/save (permitted via /users/**)

    @PostMapping("/authenticate")
    public String authenticateAndGetToken(@RequestBody AuthRequest authRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        authRequest.getUsername(),
                        authRequest.getPassword()
                )
        );

        if (authentication.isAuthenticated()) {
            return jwtService.generateToken(authRequest.getUsername());
        } else {
            throw new UsernameNotFoundException("Invalid user request!");
        }
    }
}
```

Notice what happens inside `authenticateAndGetToken`:
1. `authenticationManager.authenticate(...)` delegates to our configured `DaoAuthenticationProvider` → `UserService.loadUserByUsername(...)` → `BCryptPasswordEncoder.matches(...)`.
2. If the password or username is wrong, Spring Security throws an `AuthenticationException` (returning `401` / `403`).
3. If credentials match, we generate and **return** the signed JWT string (`return jwtService.generateToken(...)`—watch out not to leave the controller method returning `void` by mistake, otherwise the HTTP response body will be empty!).

Because `SecurityConfig` permits `/users/**` via `.permitAll()`, clients can reach `POST /users/authenticate` without already holding a token.

---

## 8. Step 4 — Implement `JwtFilter` (`OncePerRequestFilter`) & Wire `SecurityConfig`

Once a client has a JWT, how does Spring Security validate that token on protected endpoints like `GET /hi`? We write a custom security filter extending `OncePerRequestFilter`, which guarantees Spring executes it **once per incoming HTTP request**.

### Writing `JwtFilter`

```java
package com.example.securitydemo.filter;

import com.example.securitydemo.service.JwtService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");
        String token = null;
        Claims claims = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7); // Strip "Bearer " (7 characters)
            claims = jwtService.verifySignatureAndExtractAllClaims(token);
        }

        if (token != null
                && claims != null
                && !jwtService.isTokenExpired(token)
                && SecurityContextHolder.getContext().getAuthentication() == null) {

            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(
                            claims.getSubject(),
                            null,
                            new ArrayList<>()
                    );
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }

        filterChain.doFilter(request, response);
    }
}
```

Walk carefully through every line of `doFilterInternal`:

1. **Read the `Authorization` header:** Check if it is non-null and starts with `"Bearer "` (note the trailing space). Since `"Bearer "` is 7 characters long, `authHeader.substring(7)` extracts the raw JWT string.
2. **Verify signature and extract claims:** `jwtService.verifySignatureAndExtractAllClaims(token)` validates the signature with `SECRET` and parses the `Claims`. Notice there is **no database query** here—only cryptographic signature verification and claim parsing.
3. **Guard the `SecurityContextHolder` update:**
   - Ensure `token != null` (so requests to permitted endpoints like `/users/authenticate` or `/users/save` without a Bearer token safely skip JWT validation instead of throwing a `NullPointerException`).
   - Check `!jwtService.isTokenExpired(token)` so expired tokens are never accepted.
   - Check `SecurityContextHolder.getContext().getAuthentication() == null` so we only populate the security context if this request has not already been authenticated.
4. **Set the authenticated `UsernamePasswordAuthenticationToken`:**
   - Notice we pass `claims.getSubject()` as the principal, `null` for credentials (no password needed once the JWT signature is verified), and `new ArrayList<>()` for authorities (or mapped role authorities from claims if configured).
   - Attach request metadata (`remoteAddress`, etc.) via `WebAuthenticationDetailsSource().buildDetails(request)`.
   - Save it into `SecurityContextHolder.getContext().setAuthentication(authToken)`.
5. **Continue the filter chain:** Always call `filterChain.doFilter(request, response)` at the end so the request continues downstream toward the controller.

:::callout{type="danger" title="Common `JwtFilter` Bug Caught Live in Testing"}
Watch two easy mistakes when writing `JwtFilter` for the first time:
1. **Inverting the `SecurityContextHolder` check (`!= null` instead of `== null`):** On an unauthenticated stateless request, `SecurityContextHolder.getContext().getAuthentication()` starts as `null`. If you accidentally write `getAuthentication() != null`, your `if` block never executes, `SecurityContextHolder` remains empty, and every protected request fails with **`403 Forbidden`** even with a valid JWT!
2. **Forgetting `token != null`:** If you send a request without an `Authorization: Bearer ...` header (for example, to `/users/authenticate`), `token` stays `null`. Calling `jwtService.isTokenExpired(token)` without guarding `token != null` will fail with a null/empty JWT `IllegalArgumentException`.
:::

### Updating `SecurityConfig`

Now update `SecurityConfig` to:
1. Inject our `JwtFilter`.
2. **Remove `.httpBasic(Customizer.withDefaults())`** (we are no longer using HTTP Basic Auth).
3. Register `JwtFilter` **before** `UsernamePasswordAuthenticationFilter.class` using `.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`.
4. (Recommended for pure stateless APIs) Configure `.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))` so Spring Security never creates `JSESSIONID` HTTP sessions either.

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/users/**").permitAll()
                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {
        return config.getAuthenticationManager();
    }
}
```

Why `.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`? Because `JwtFilter` must inspect the `Authorization: Bearer <token>` header and populate `SecurityContextHolder` **before** Spring Security's standard authentication and authorization filters evaluate whether the request is authenticated.

---

## 9. Testing End-to-End in Postman

Restart the Spring Boot application and verify the exact behavior in Postman:

### Test 1 — Verify Old Basic Auth Now Fails
- Request: `GET http://localhost:8080/hi`
- Auth: **Basic Auth** (`username` + `password`)
- Result: **`403 Forbidden`** — expected, because `.httpBasic(...)` has been removed and the endpoint expects a JWT.

### Test 2 — Authenticate and Obtain a JWT
- Request: `POST http://localhost:8080/users/authenticate`
- Body (`raw` → `JSON`):
  ```json
  {
    "username": "thecuriouscoder",
    "password": "your-raw-password"
  }
  ```
- Result: **`200 OK`** with the raw JWT string in the response body (e.g., `eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOi...`).
- Copy that JWT and paste it into [jwt.io](https://jwt.io): you will see `"alg": "HS256"` in the decoded Header, and `"sub"`, `"iat"`, `"exp"` in the decoded Payload—confirming the expiry (`exp`) is 30 minutes after `iat`.

### Test 3 — Call Protected Endpoint `/hi` with Bearer Token
- Request: `GET http://localhost:8080/hi`
- Auth: **Bearer Token** (paste the copied JWT, which Postman sends as `Authorization: Bearer <token>`)
- Result: **`200 OK`** with `"Hi, ..."`!

On this `/hi` call, `JwtFilter` validated the token signature and expiration purely in memory using `SECRET`, populated `SecurityContextHolder`, and allowed the request through—**without hitting MySQL at all**.

---

## 10. A Critical Trade-Off: Stateless JWT & User Deletion / Revocation

Let us test one very important real-world scenario to understand the trade-off of purely stateless JWTs:

1. Suppose `"thecuriouscoder"` logged in and received a valid JWT (with a 30-minute expiry).
2. Next, an admin **deletes that user directly from the MySQL `users` table**:
   ```sql
   DELETE FROM users WHERE username = 'thecuriouscoder';
   ```
3. Now try calling `GET http://localhost:8080/hi` again with that **existing, unexpired JWT** in Postman.

**What happens?**
It **still returns `200 OK`**!

Why? Because our `JwtFilter` is **100% stateless**: it only checks the cryptographic signature and expiration date embedded inside the JWT. It never queries the database to verify whether the user still exists, was disabled, or had their password changed/revoked!

### How Production Systems Handle This Trade-Off

There are two main ways teams mitigate this behavior, depending on their requirements:

1. **Check the user in the database (or a fast blacklist/cache) inside `JwtFilter`:**
   - Extract `username` from the JWT, load `UserDetails` via `userService.loadUserByUsername(username)`, validate that the user still exists/is active, and pass `userDetails.getAuthorities()` into `UsernamePasswordAuthenticationToken`.
   - **Trade-off:** you get immediate revocation when a user is deleted or blocked, **but** you lose pure statelessness because every API request makes a database/cache lookup again.
2. **Keep JWT purely stateless with a very short expiration time (+ Refresh Tokens):**
   - Instead of making access tokens valid for 30 minutes or hours, issue short-lived access tokens (for example, **5 minutes** or **10–15 minutes**) paired with a refresh token flow.
   - **Trade-off:** a deleted user's existing JWT stays valid only for the remaining tiny window until `exp` expires, while keeping access-token validation 100% stateless on every API request.

:::callout{type="info" title="Recap: When Pure Statelessness Shines"}
If an authentication/identity service signs a JWT, downstream microservices holding the verification key (or public key under RS256) can trust the token's `sub`, `roles`, and `exp` immediately with zero DB round-trips—as long as you design your token expiry (`exp`) and revocation strategy consciously around your security SLA.
:::

---

## 11. Authoritative References & Further Reading

1. [RFC 7519 — JSON Web Token (JWT) Specification](https://datatracker.ietf.org/doc/html/rfc7519)
2. [jwt.io — JWT Debugger & Introduction](https://jwt.io/introduction)
3. [Spring Security 6 Reference — Servlet Filter Architecture (`OncePerRequestFilter`)](https://docs.spring.io/spring-security/reference/servlet/architecture.html)
4. [Spring Security 6 Reference — `SecurityFilterChain` & Filter Ordering (`addFilterBefore`)](https://docs.spring.io/spring-security/reference/servlet/configuration/java.html)
5. [JJWT (`io.jsonwebtoken`) GitHub Documentation](https://github.com/jwtk/jjwt)
