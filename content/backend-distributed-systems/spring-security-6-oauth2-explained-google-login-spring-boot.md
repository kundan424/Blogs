---
title: "OAuth 2.0 Explained from Scratch & Google Sign-In in Spring Security 6"
slug: spring-security-6-oauth2-explained-google-login-spring-boot
subject: backend-distributed-systems
abstract: "A complete first-principles walkthrough of the OAuth 2.0 Authorization Code flow and Spring Boot 3 integration: breaking down Resource Owner, Authorization Server (Google), and Client (LeetCode); tracing client_id, redirect_uri, scope, response_type=code, and CSRF state live in browser DevTools; why the authorization code + server-to-server client_secret exchange protects access tokens; configuring Google Cloud Console credentials; and building an OAuth2 client with spring-boot-starter-oauth2-client, SecurityFilterChain oauth2Login, and @AuthenticationPrincipal OAuth2User."
tags:
  - spring-security
  - spring-security-6
  - oauth2
  - authorization-code-flow
  - google-oauth
  - spring-boot
  - spring-boot-3
  - authentication
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 12m read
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
  lesson: "18.7"
---

# OAuth 2.0 Explained from Scratch & Google Sign-In in Spring Security 6

In this guide, we break down **OAuth 2.0** from absolute scratch—tracing every single HTTP call happening behind the scenes—and then build a working **Sign in with Google** integration inside a Spring Boot + Spring Security 6 application.

---

## 1. What Is OAuth 2.0? (The Real-World Problem)

**OAuth 2.0** is an **authorization framework** that allows a third-party application to securely access a user's resources from an authorization server **without ever sharing the user's credentials**.

To make that definition concrete, think of signing into a website like **LeetCode**:

- You can register with a LeetCode-specific email and password, **or** click **"Sign in with Google"**.
- In this flow, there are three actors:
  1. **User (Resource Owner):** You.
  2. **Authorization Server:** **Google**, which stores and verifies your Google credentials.
  3. **Third-Party Application (Client):** **LeetCode**, which wants to sign you in and read basic profile info (like your email or profile icon).

**Does Google ever share your Google username and password with LeetCode?**
**No—never.** Sharing raw credentials with third-party sites is dangerous: if the third-party app is compromised or malicious, anyone holding your password gets full access to your Google account.

Instead of sharing your password, **Google issues an `access_token`**. With that access token, LeetCode can fetch only the resources Google permits (such as your email ID and avatar), while never knowing your Google password.

---

## 2. Behind the Scenes: The 5-Step OAuth 2.0 Authorization Code Flow

Replacing passwords with an `access_token` sounds straightforward, yet several coordinated HTTP requests happen under the hood to make sure that token never leaks in the browser.

```mermaid
sequenceDiagram
    autonumber
    participant Browser as User & Browser (on LeetCode)
    participant ClientBE as Client Backend (LeetCode / Spring Boot)
    participant GoogleAuth as Google Auth & Consent Server
    participant GoogleAPI as Google Token & UserInfo API

    Note over Browser,GoogleAuth: Step 1 — Authorization Request (Client Front End -> Google)
    Browser->>GoogleAuth: Redirect with client_id, redirect_uri, scope, response_type=code, state

    Note over Browser,GoogleAuth: Step 2 — Consent Screen
    GoogleAuth-->>Browser: Show account picker & consent ("Share email & profile?")
    Browser->>GoogleAuth: User clicks "Continue"

    Note over Browser,ClientBE: Step 3 — Redirect Callback (Google -> Client Callback URL)
    GoogleAuth-->>Browser: Redirect to redirect_uri?code=<auth_code>&state=<same_state>
    Browser->>ClientBE: Browser hits Client callback URL with code & state

    Note over ClientBE,GoogleAPI: Steps 4–5 — Private Server-to-Server (S2S) Exchange
    ClientBE->>GoogleAPI: S2S POST token-uri (code + client_id + client_secret)
    GoogleAPI-->>ClientBE: Returns access_token (invisible in Browser!)
    ClientBE->>GoogleAPI: S2S GET user-info-uri (Authorization: Bearer access_token)
    GoogleAPI-->>ClientBE: Returns User Profile (name, email, picture)
    ClientBE-->>Browser: User logged in! Session saved in SecurityContextHolder
```

Let us examine each step and inspect what travels in the real payloads on LeetCode's Network tab:

### Step 1: The Authorization Request (`Sign in with Google`)

When you click **Sign in with Google** on LeetCode, LeetCode's frontend triggers a redirect to **Google's Authorization API** carrying five key query parameters:

1. **`client_id`**: Earlier, LeetCode registered itself as a developer application on Google and received a **`client_id`** and a **`client_secret`**. `client_id` uniquely identifies *which* client application is asking Google for access.
2. **`redirect_uri`**: When you click "Sign in with Google", your browser leaves LeetCode and visits Google's page. Once Google finishes verifying you, it needs to know *where* to send you back—this is LeetCode's **callback URL** (`redirect_uri`).
3. **`scope`**: A list of permissions defining exactly what data the client is requesting (for example, `email` and `profile`).
4. **`response_type`**: Tells Google what kind of response the client expects (`code` for the **Authorization Code** flow).
5. **`state`**: A random unique string generated by the client to preserve **request integrity** (CSRF protection). When Google calls back LeetCode later, it echoes this exact `state` back so the client knows the callback corresponds to a genuine login flow it initiated, rather than a forged external request.

**Crucial detail:** Google does **not** return an `access_token` or even an authorization `code` in response to this first request. Instead, it redirects you to Step 2.

### Step 2: The Consent Screen

Google refuses to share any user data with a third-party app unless the user explicitly approves it. After you pick your Google account, Google renders the **Consent Screen** stating which details it is about to share with LeetCode (such as your email address) and waits for you to click **Continue**.

### Step 3: Callback URI Invocation (`Google` → `LeetCode`)

Once you click **Continue**, the direction reverses: Google redirects your browser to LeetCode's **`redirect_uri`** (callback API), appending two key fields:

- **`code`**: The short-lived **Authorization Code**.
- **`state`**: The exact same random `state` value sent in Step 1.

If you open Chrome DevTools (**Network** tab) while signing into LeetCode with Google, you can watch this exact flow happen:
1. First, the Google authorization endpoint fires with `client_id`, `redirect_uri`, `scope=email`, `response_type=code`, and `state`.
2. Next, after clicking **Continue** on the consent screen, the callback API hits LeetCode's domain with the **identical `state`** and a visible **`code`** query parameter.

:::callout{type="important" title="Authorization Code != Access Token"}
At Step 3, LeetCode **still does not have the `access_token`**. The `code` you see in the browser Network tab is only a one-time **authorization code**, not the `access_token`.
:::

### Step 4: Private Server-to-Server (`S2S`) Token Exchange

After the callback reaches LeetCode's **backend server**, LeetCode's browser session suddenly finishes logging in—yet you never saw an `access_token` cross the browser Network tab. Why?

Because Steps 4 and 5 happen privately **server-to-server (`S2S`)**:

1. LeetCode's **backend server** calls **Google's Fetch Token API** directly over HTTPS.
2. In the payload, LeetCode sends:
   - `code` (the authorization code received in Step 3)
   - `client_id`
   - `client_secret`
3. Google checks that the `code` matches what it just issued **and** validates `client_id` + `client_secret` to authenticate LeetCode's backend.
4. Only then does Google return the **`access_token`** directly to LeetCode's backend!

### Step 5: Fetching User Resources (`access_token` → Profile)

Still holding only the `access_token` (and not yet your name, email, or avatar), LeetCode's backend calls **Google's User Profile API**, passing the **`access_token`**. Google verifies the token and returns the permitted user profile data (`name`, `email`, `picture`).

### Why Use an Authorization Code Instead of Sending the Access Token Directly?

A natural question arises: *why introduce a temporary `code` at all instead of returning the `access_token` directly in the Step 3 callback?*

1. As we saw in DevTools, **anything sent in the Step 3 callback URL passes through the browser**—meaning it can be inspected in DevTools, browser history, proxies, or malicious extensions. If Google returned the `access_token` directly there, anyone snooping on the redirect could steal it.
2. You might counter: *"What if someone steals the `code` from the browser callback and hits Google's token endpoint themselves?"*
3. **Why that fails:** Google's Fetch Token endpoint also requires the **`client_secret`**, which is stored **strictly on the client's backend server** and never touches the browser. Without the `client_secret`, a stolen authorization `code` is useless!

---

## 3. Implementing Google OAuth 2.0 in Spring Boot 3

Do we need to manually code the authorization redirect, `/login/oauth2/code/google` callback controller, `state` verification, S2S `RestClient` token exchange, and profile API calls ourselves?

**No!** With **`spring-boot-starter-oauth2-client`**, Spring Boot and Spring Security automate the entire 5-step flow through dependencies and `application.yml` configuration.

### Step 1: Create the Project & Add `pom.xml` Dependencies

Create a Spring Boot project (`oauth-client-service`) with three dependencies:

- `spring-boot-starter-web`
- `spring-boot-starter-security`
- `spring-boot-starter-oauth2-client` (turns our Spring Boot app into an OAuth 2.0 client)

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-client</artifactId>
    </dependency>
</dependencies>
```

### Step 2: Register Your App in Google Cloud Console (`console.cloud.google.com`)

Before filling in `application.yml`, register our Spring Boot app as an OAuth 2.0 client on Google:

1. Open [Google Cloud Console](https://console.cloud.google.com) and create a new project.
2. Navigate to **APIs & Services → OAuth consent screen**:
   - Click **Get Started**.
   - Enter an application name (e.g., **`Spring OAuth2`**) and your support email.
   - Choose Audience: **External** (so any Google account can test it).
   - Add developer contact email, accept, and click **Create / Finish**.
3. Navigate to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application** (name e.g., `Spring OAuth2 Demo`).
   - Under **Authorized redirect URIs**, add Spring Security's default Google callback endpoint:
     ```text
     http://localhost:8080/login/oauth2/code/google
     ```
     (You can customize this path in `application.yml`, but `/login/oauth2/code/{registrationId}` works automatically out of the box with `spring-boot-starter-oauth2-client`.)
   - Click **Create** and copy the generated **Client ID** and **Client Secret**.
4. Open **Data Access / Scopes**, add **`email`** and **`profile`**, update, and **Save**.

### Step 3: Configure `application.yml`

Wire the Google registration credentials and OAuth2 provider URIs in `src/main/resources/application.yml`:

```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: YOUR_GOOGLE_CLIENT_ID
            client-secret: YOUR_GOOGLE_CLIENT_SECRET
            authorization-grant-type: authorization_code
            scope:
              - profile
              - email
        provider:
          google:
            authorization-uri: https://accounts.google.com/o/oauth2/v2/auth
            token-uri: https://oauth2.googleapis.com/token
            user-info-uri: https://www.googleapis.com/oauth2/v3/userinfo
```

What each `provider.google` URL maps to in our 5-step diagram:
- `authorization-uri`: Step 1 endpoint where the browser goes to pick a Google account and give consent.
- `token-uri`: Step 4 S2S endpoint called internally by Spring Security to exchange `code + client-id + client-secret` for the `access_token`.
- `user-info-uri`: Step 5 endpoint called with the `access_token` to retrieve the user's `name`, `email`, and `picture`.

### Step 4: Integrate `OAuth2LoginAuthenticationFilter` in `SecurityConfig`

Adding `spring-boot-starter-oauth2-client` brings `OAuth2LoginAuthenticationFilter` onto the classpath—the filter that coordinates redirects, callbacks, token exchanges, and profile loading. To plug it into Spring Security's `SecurityFilterChain`, create `SecurityConfig` with `.oauth2Login(Customizer.withDefaults())`:

```java
package com.example.oauthclient.config;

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
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .anyRequest().authenticated()
                )
                .oauth2Login(Customizer.withDefaults())
                .build();
    }
}
```

Here, every request requires `.authenticated()`, and `.oauth2Login(Customizer.withDefaults())` registers `OAuth2LoginAuthenticationFilter` inside the `SecurityFilterChain`.

### Step 5: Create Test Endpoints (`/hello`, `/hi`, `/hey`, `/me`)

Create a controller with simple protected endpoints plus a `/me` endpoint to inspect the authenticated Google user's attributes:

```java
package com.example.oauthclient.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class DemoController {

    @GetMapping("/hello")
    public String hello() {
        return "Hello World";
    }

    @GetMapping("/hi")
    public String hi() {
        return "Hi World";
    }

    @GetMapping("/hey")
    public String hey() {
        return "Hey World";
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal OAuth2User principal) {
        return Map.of(
                "name", principal.getAttribute("name"),
                "email", principal.getAttribute("email"),
                "picture", principal.getAttribute("picture")
        );
    }
}
```

---

## 4. Testing Live & Understanding Where `OAuth2User` Lives (`SecurityContextHolder`)

Start the Spring Boot application (`localhost:8080`) and test in your browser:

1. **First API Call (`http://localhost:8080/hello`):**
   - Because you are not logged in yet, Spring Security redirects your browser to Google's sign-in page.
   - Select your Google account → Google displays the consent screen (*"Spring OAuth2 wants access to your name, profile picture, email"*) → click **Continue**.
   - Google invokes `http://localhost:8080/login/oauth2/code/google` → Spring exchanges the `code` for the `access_token` behind the scenes, calls `user-info-uri`, stores the user in Spring Security's session/context, and serves **`Hello World`**!
2. **Subsequent Calls (`/hello`, `/hi`, `/hey`):**
   - Refresh `/hello` or navigate to `http://localhost:8080/hi` or `/hey`: they return immediately **without redirecting back to Google**. Why? Because once OAuth 2.0 login completes, our Spring Boot app retains the authenticated user inside Spring Security's **`SecurityContext`**.
3. **Inspecting User Info (`http://localhost:8080/me`):**
   - Calling `/me` returns JSON containing `"name"`, `"email"`, and `"picture"` (the profile picture URL from Google).
   - If you want to test the full Google consent screen again from a clean slate, open **Google Account → Third-party connections**, delete the **Spring OAuth2** connection, and hit `http://localhost:8080/me` in a fresh session.

### `@AuthenticationPrincipal` vs. `SecurityContextHolder`

How does `@AuthenticationPrincipal OAuth2User principal` receive your Google profile? Under the hood, `@AuthenticationPrincipal` simply reads the `OAuth2User` stored inside **`SecurityContextHolder`**:

```java
@GetMapping("/me")
public Map<String, Object> meFromContext() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    OAuth2User user = (OAuth2User) authentication.getPrincipal();

    return Map.of(
            "name", user.getAttribute("name"),
            "email", user.getAttribute("email"),
            "picture", user.getAttribute("picture")
    );
}
```

Just like Form Login, Basic Auth, and JWT in previous lessons, **every** authentication mechanism in Spring Security converges on populating `SecurityContextHolder.getContext().getAuthentication()`—here with an `OAuth2User` principal holding the attributes fetched from Google's UserInfo endpoint.

---

## 5. Authoritative References & Further Reading

1. [RFC 6749 — The OAuth 2.0 Authorization Framework](https://datatracker.ietf.org/doc/html/rfc6749)
2. [Spring Security 6 Reference — OAuth 2.0 Login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html)
3. [Spring Boot Reference — OAuth2 Client Common Properties (`google`)](https://docs.spring.io/spring-boot/reference/web/spring-security.html#web.security.oauth2)
4. [Google Identity — Using OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)
