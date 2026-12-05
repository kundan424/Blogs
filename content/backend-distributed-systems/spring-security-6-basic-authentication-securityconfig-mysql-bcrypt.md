---
title: "Basic Authentication Explained: SecurityConfig, MySQL & BCryptPasswordEncoder"
slug: spring-security-6-basic-authentication-securityconfig-mysql-bcrypt
subject: backend-distributed-systems
abstract: "Master Spring Security 6 Basic Authentication end to end: replacing the default login form via SecurityConfig (@Configuration, @EnableWebSecurity, SecurityFilterChain), Authorization: Basic Base64 headers in Postman, excluding routes with requestMatchers().permitAll(), migrating credentials from application.properties to MySQL with UserDetailsService and BCryptPasswordEncoder, fixing every real configuration error, and tracing BasicAuthenticationFilter through DaoAuthenticationProvider."
tags:
  - spring-security
  - spring-security-6
  - basic-authentication
  - userdetailsservice
  - bcrypt
  - mysql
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
  lesson: "18.3"
---

# Basic Authentication Explained: SecurityConfig, MySQL & BCryptPasswordEncoder

In [Lesson 18.2](/notes/spring-security-6-form-and-session-authentication-explained), we saw how adding `spring-boot-starter-security` and configuring `spring.security.user.name` / `spring.security.user.password` in `application.properties` gives us **Form-Based Authentication** and **Session-Based Authentication** (`JSESSIONID`).

When an application has a **UI or frontend**, a login form makes sense. When your application is **purely a backend REST API** with no UI and no HTML login page, **Basic Authentication** is a much more natural fit.

In this lesson, we walk through every step of switching from default form login to **Basic Authentication**, testing `Authorization: Basic` headers in Postman, excluding endpoints selectively, moving hardcoded credentials into **MySQL** using `UserDetailsService` and `BCryptPasswordEncoder`, fixing every error along the way, and tracing the internal Spring Security classes (`BasicAuthenticationFilter` → `ProviderManager` → `DaoAuthenticationProvider`).

---

## 01. Why Basic Authentication Instead of Form Login?

Recall what happens in Form + Session Authentication:
1. Calling `/hello` shows an HTML `/login` form.
2. Submitting credentials (`thecuriouscoder` / `12345`) creates a server-side session and returns a `JSESSIONID` cookie.
3. Subsequent requests (`/hi`, `/hey`) automatically pass that `JSESSIONID` cookie so you do not log in again.

Now suppose your service is **backend-only**—called by mobile clients, Postman, or other backend services rather than a browser UI. You do **not** want an HTML login form. Instead, you want **Basic Authentication**.

---

## 02. Configuring `SecurityConfig` (And the First-Attempt Security Trap)

By default, Spring Security enables Form-Based Authentication. To override that default behavior and configure Basic Authentication, create a `SecurityConfig` class:
- **`@Configuration`**: Marks the class as a source of Spring `@Bean` definitions.
- **`@EnableWebSecurity`**: Tells Spring Boot that we are providing our own web security configuration instead of relying solely on the default out-of-the-box setup.

### Attempt 1: Defining `SecurityFilterChain` Without `authorizeHttpRequests`

Look at what happens if you register a `SecurityFilterChain` bean with only `httpBasic(...)`:

```java title="SecurityConfig.java"
package com.example.securitydemo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .httpBasic(Customizer.withDefaults())
                .build();
    }
}
```

Run the project and visit `http://localhost:8080/hi` in your browser:
- The HTML login form is **gone** (we overrode form login!).
- **Unexpected problem:** `/hi` prints `"Hi World"` immediately with **no authentication prompt at all!**

**Why?** With default Form-Based Authentication, Spring Security secures *every* endpoint automatically. Once you define your own `SecurityFilterChain` bean, **Basic Authentication does not protect any API unless you explicitly specify which requests require authentication**.

### Attempt 2: Securing Every Request (`authorizeHttpRequests`)

Add `.authorizeHttpRequests(...)` with a lambda telling Spring Security that **every** incoming request must be authenticated:

```java title="SecurityConfig.java"
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            .authorizeHttpRequests(auth -> auth
                    .anyRequest().authenticated()
            )
            .httpBasic(Customizer.withDefaults())
            .build();
}
```

Rerun the application and visit `http://localhost:8080/hi` in the browser:
- Instead of the full HTML login form, the browser displays a **Sign-in Popup** (the browser's built-in HTTP Basic authentication prompt).
- Enter `thecuriouscoder` and `12345` → you are authenticated and `"Hi World"` loads!

---

## 03. Testing Basic Authentication in Postman & Decoding `Authorization: Basic`

Since we do not need a browser UI for backend APIs, let's switch to **Postman**.

Hit `GET http://localhost:8080/hi` in Postman without credentials:

```text
401 Unauthorized
```

Because Postman has neither an HTML login form nor a browser popup, how do we send our username and password?

### The `Authorization` Request Header Format

Basic Authentication transmits credentials inside an HTTP **Request Header**:
- **Header Key:** `Authorization`
- **Header Value:** `Basic <Base64(username:password)>`

Specifically, you join `username` and `password` with a colon (`username:password`), **Base64-encode** that string, and prefix it with `Basic ` so credentials are not sent as raw readable text in the header during transit.

*(Security reminder: Base64 is **encoding**, not encryption—anyone who intercepts the header can decode it, which is why Basic Auth in production must always run over HTTPS/TLS.)*

### Using Postman's Authorization Tab & Verifying with `base64 -d`

In Postman:
1. Open the **Authorization** tab and select **Basic Auth**.
2. Enter Username (`thecuriouscoder`) and Password (`12345`).
3. Look at the **Headers** tab—notice Postman automatically added a header (increasing headers from e.g. `8` to `9`):

```http
Authorization: Basic dGhlY3VyaW91c2NvZGVyOjEyMzQ1
```

Copy that Base64 string and decode it in your terminal:

```bash
echo "dGhlY3VyaW91c2NvZGVyOjEyMzQ1" | base64 -d
# Output: thecuriouscoder:12345
```

When that header reaches the Spring Boot server, Spring Security decodes the Base64 token back into `username` and `password` to verify them.

### Stateless Per-Request Behavior

Click **Send** on `/hi` → **`200 OK` ("Hi World")**.

Now test `/hey` and `/hello` in separate Postman tabs **without** setting Basic Auth on them:
- Both return **`401 Unauthorized`**!
- Unlike session-based authentication (where logging in once creates a `JSESSIONID` that unlocks every endpoint), with Basic Auth in Postman **you must send credentials on every single protected API call**. Once you set Basic Auth on `/hey` and `/hello`, they return `"Hey World"` and `"Hi World"`.

---

## 04. Excluding Specific Endpoints (`requestMatchers().permitAll()`)

What if `/hello` should be publicly accessible while `/hey` and `/hi` still require Basic Authentication?

Use **`requestMatchers(...)`** paired with **`permitAll()`** before `.anyRequest().authenticated()`:

```java title="SecurityConfig.java"
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/hello").permitAll()
                    .anyRequest().authenticated()
            )
            .httpBasic(Customizer.withDefaults())
            .build();
}
```

Rerun and verify in Postman with **No Auth**:
- `GET http://localhost:8080/hi` → **`401 Unauthorized`**
- `GET http://localhost:8080/hey` → **`401 Unauthorized`**
- `GET http://localhost:8080/hello` → **`200 OK` ("Hello World")**

---

## 05. Moving Credentials From `application.properties` to MySQL

Hardcoding `spring.security.user.name` and `spring.security.user.password` inside `application.properties` only works for a single demo user and is unsafe for real applications. Let's store users in an external **MySQL** database and connect Spring Security to it.

### Step 1: Add JPA & MySQL Dependencies (`pom.xml`)

```xml title="pom.xml"
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

### Step 2: Configure MySQL Properties (`application.properties`)

Remove `spring.security.user.name` and `spring.security.user.password` from `application.properties`, and add your MySQL connection properties:

```properties title="src/main/resources/application.properties"
spring.datasource.url=jdbc:mysql://localhost:3306/security_db
spring.datasource.username=root
spring.datasource.password=1234
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
```

*(Note: `root` and `1234` here are your **MySQL server** credentials—do not confuse them with your application API users!)*

Verify in **MySQL Workbench** (connected to `localhost:3306` as `root` / `1234`) that your `users` table exists with four columns (`id`, `username`, `password`, `is_active`) and is initially empty.

### Step 3: Create `UserEntity`, `UserRepository`, and `UserService` (`UserDetailsService`)

#### 1. `UserEntity.java`

Map a JPA entity to the `users` table:

```java title="UserEntity.java"
package com.example.securitydemo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;

    @Column(name = "password")
    private String password;

    @Column(name = "is_active")
    private boolean isActive;

    public UserEntity() {}

    public UserEntity(Long id, String username, String password, boolean isActive) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}
```

*(Note: You can also use Lombok annotations like `@Getter`, `@Setter`, `@NoArgsConstructor`, `@AllArgsConstructor` to eliminate boilerplate.)*

#### 2. `UserRepository.java`

Declare a derived query matching active users by username (`SELECT * FROM users WHERE username = ? AND is_active = true`):

```java title="UserRepository.java"
package com.example.securitydemo.repository;

import com.example.securitydemo.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByUsernameAndIsActive(String username, boolean isActive);
}
```

#### 3. `UserService.java` Implementing `UserDetailsService`

Think carefully: the naive approach would be calling `getUserFromUsername(username)` manually inside every controller endpoint and checking the password yourself. If you did that manually in every API, **what would be the point of using Spring Security?**

Instead, implement Spring Security's **`UserDetailsService`** interface and override **`loadUserByUsername(String username)`**, returning a Spring Security **`UserDetails`** object via `User.builder()`:

```java title="UserService.java"
package com.example.securitydemo.service;

import com.example.securitydemo.entity.UserEntity;
import com.example.securitydemo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class UserService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    public UserEntity getUserFromUsername(String username) {
        return userRepository.findByUsernameAndIsActive(username, true)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        UserEntity user = getUserFromUsername(username);

        return User.builder()
                .username(user.getUsername())
                .password(user.getPassword())
                .authorities(Collections.emptyList()) // Roles & authorities added in upcoming lessons
                .build();
    }
}
```

### Step 4: Wire `UserDetailsService` & `DaoAuthenticationProvider` in `SecurityConfig`

Remember from our architecture:
- Requests land on **`BasicAuthenticationFilter`** (for Basic Auth) instead of `UsernamePasswordAuthenticationFilter`.
- **`AuthenticationManager`** (`ProviderManager`) bridges filters and providers.
- **`DaoAuthenticationProvider`** holds the core logic that fetches `UserDetails` and matches the password!

Therefore, we register both a `UserDetailsService` bean and an `AuthenticationManager` bean configuring `DaoAuthenticationProvider` inside `SecurityConfig`:

```java title="SecurityConfig.java"
@Bean
public UserDetailsService userDetailsService() {
    return new UserService();
}

@Bean
public AuthenticationManager authenticationManager(UserDetailsService userDetailsService) {
    DaoAuthenticationProvider daoAuthenticationProvider = new DaoAuthenticationProvider();
    daoAuthenticationProvider.setUserDetailsService(userDetailsService);
    return new ProviderManager(daoAuthenticationProvider);
}
```

---

## 06. Troubleshooting `PasswordEncoder` & Adding `BCryptPasswordEncoder`

Let's run the app and watch the three real errors you hit—and how to solve each one cleanly.

### Error 1: Empty `users` Table → `401 Unauthorized`
Postman returns `401 Unauthorized` because `users` in MySQL is still empty. Insert a row via MySQL Workbench (`thecuriouscoder`, `12345`, `is_active = 1`) and retry Postman.

### Error 2: Plain-Text Password Fails — Missing `PasswordEncoder`
Postman *still* returns `401 Unauthorized`! Look at the IntelliJ console logs:

```text
Given that there is no default password encoder configured, each password must have a password encoding prefix
```

Spring Security refuses to store or compare plain-text passwords like `"12345"` directly in the database. It expects passwords to be **encoded/hashed** using a **`PasswordEncoder`**—for example, **`BCryptPasswordEncoder`**.

#### Fix Part A: Register a `PasswordEncoder` Bean & Clean Up Plain-Text Row
Add the `PasswordEncoder` bean in `SecurityConfig`:

```java title="SecurityConfig.java"
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

Delete the plain-text user row from the MySQL `users` table so we can save a properly BCrypt-encoded user through our application.

#### Fix Part B: Create `UserController` to Encode & Save Users
Create `UserController` with an endpoint that encodes the incoming password using the autowired `PasswordEncoder` bean before saving:

```java title="UserController.java"
package com.example.securitydemo.controller;

import com.example.securitydemo.entity.UserEntity;
import com.example.securitydemo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @RequestMapping("/encode-password")
    public void saveUserWithEncodedPassword(
            @RequestParam String username,
            @RequestParam String password) {
        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setActive(true);
        userRepository.save(user);
    }
}
```

Permit `/users/**` in `SecurityConfig` temporarily so we can seed users during testing *(in production, user creation endpoints must be restricted to authorized admin roles—covered in upcoming role-based access lessons)*:

```java title="SecurityConfig.java"
.authorizeHttpRequests(auth -> auth
        .requestMatchers("/hello", "/users/**").permitAll()
        .anyRequest().authenticated()
)
```

*(Watch out for URL typos: calling `/user/encode-password` returns `401 Unauthorized` because `@RequestMapping("/users")` expects **`/users/encode-password`**!)*

Call `http://localhost:8080/users/encode-password?username=thecuriouscoder&password=12345` in Postman → returns **`200 OK`**. Inspect MySQL Workbench: `users` now contains `thecuriouscoder` with a BCrypt hash (`$2a$10$...`).

### Error 3: `401 Unauthorized` Even After BCrypt Encoding!
Try calling `/hi` in Postman with `thecuriouscoder` and `12345`—it **still returns `401 Unauthorized`**!

**Why?** Look at `authenticationManager(...)` in `SecurityConfig`: we created `DaoAuthenticationProvider` and set `userDetailsService`, **but we never wired `passwordEncoder` into `DaoAuthenticationProvider`!**

**Fix:** Inject `PasswordEncoder` into `authenticationManager(...)` and call `setPasswordEncoder(passwordEncoder)`:

```java title="SecurityConfig.java"
@Bean
public AuthenticationManager authenticationManager(
        UserDetailsService userDetailsService,
        PasswordEncoder passwordEncoder) {
    DaoAuthenticationProvider daoAuthenticationProvider = new DaoAuthenticationProvider();
    daoAuthenticationProvider.setUserDetailsService(userDetailsService);
    daoAuthenticationProvider.setPasswordEncoder(passwordEncoder);
    return new ProviderManager(daoAuthenticationProvider);
}
```

Rerun the application and hit `GET http://localhost:8080/hi` in Postman with Basic Auth (`thecuriouscoder` / `12345`) → **`200 OK` ("Hi World")**!

### Supporting Multiple Users Dynamically

Create a second user via `/users/encode-password`:
- `username`: `thecuriouscoder2`
- `password`: `123456`

Confirm MySQL Workbench now holds two rows. In Postman, hitting `/hey` without credentials fails with `401 Unauthorized`, while sending Basic Auth (`thecuriouscoder2` / `123456`) succeeds with `"Hey World"`.

---

## 07. Internal Architecture Trace: `BasicAuthenticationFilter` to `BCryptPasswordEncoder`

Let's trace the exact Spring Security classes and methods executed on every Basic Auth request:

```text
  HTTP Request: Authorization: Basic dGhlY3VyaW91c2NvZGVyOjEyMzQ1
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. BasicAuthenticationFilter.doFilterInternal(...)                      │
│    • Registered automatically by .httpBasic(...) in SecurityFilterChain │
│    • Decodes Base64 header into username + password                     │
│    • Creates UsernamePasswordAuthenticationToken                        │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. AuthenticationManager ──▶ ProviderManager.authenticate(...)          │
│    • Iterates List<AuthenticationProvider>                              │
│    • Calls provider.supports(...) ──▶ selects DaoAuthenticationProvider │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3. AbstractUserDetailsAuthenticationProvider.authenticate(...)          │
│    │                                                                    │
│    ├──▶ retrieveUser() [DaoAuthenticationProvider]                      │
│    │      Calls our UserService.loadUserByUsername(username)            │
│    │      Returns UserDetails loaded from MySQL (`users` table)         │
│    │                                                                    │
│    └──▶ additionalAuthenticationChecks() [DaoAuthenticationProvider]    │
│           Calls PasswordEncoder.matches(presentedPassword,              │
│                                         userDetails.getPassword())      │
│           (BCryptPasswordEncoder verifies hash match!)                  │
└─────────────────────────────────────────────────────────────────────────┘
```

1. **`BasicAuthenticationFilter.doFilterInternal(...)`:** Replaces `UsernamePasswordAuthenticationFilter` when `.httpBasic(...)` is configured; extracts and decodes the `Authorization: Basic` header and delegates to **`AuthenticationManager`**.
2. **`ProviderManager.authenticate(...)`:** Loops over registered providers, checks `supports(...)`, and selects **`DaoAuthenticationProvider`**.
3. **`AbstractUserDetailsAuthenticationProvider.authenticate(...)`:** Parent class of `DaoAuthenticationProvider` that calls:
   - **`retrieveUser(...)`** (implemented in `DaoAuthenticationProvider`) → invokes our **`UserDetailsService.loadUserByUsername(...)`** (`UserService`) to fetch the user from MySQL.
   - **`additionalAuthenticationChecks(...)`** (implemented in `DaoAuthenticationProvider`) → invokes **`PasswordEncoder.matches(...)`** (`BCryptPasswordEncoder`) to verify the submitted password against the hashed password stored in `UserDetails`.

---

## 08. Complete `SecurityConfig` Reference

```java title="SecurityConfig.java"
package com.example.securitydemo.config;

import com.example.securitydemo.service.UserService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/hello", "/users/**").permitAll()
                        .anyRequest().authenticated()
                )
                .httpBasic(Customizer.withDefaults())
                .build();
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return new UserService();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider daoAuthenticationProvider = new DaoAuthenticationProvider();
        daoAuthenticationProvider.setUserDetailsService(userDetailsService);
        daoAuthenticationProvider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(daoAuthenticationProvider);
    }
}
```

---

## 09. Authoritative References & Further Reading

- [Spring Security Reference — Basic Authentication (`BasicAuthenticationFilter`)](https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/basic.html)
- [Spring Security Reference — `UserDetailsService` & `DaoAuthenticationProvider`](https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/dao-authentication-provider.html)
- [Spring Security Reference — Password Storage & `BCryptPasswordEncoder`](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html)
- [Spring Security Reference — Authorizing HTTP Requests (`requestMatchers`, `permitAll`)](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html)
