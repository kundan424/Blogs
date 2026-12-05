---
title: "Authorization in Spring Security 6: Roles, Permissions & Method Security"
slug: spring-security-6-authorization-roles-permissions-method-security
subject: backend-distributed-systems
abstract: "Complete guide to Authorization in Spring Security 6 built on top of our JWT project: implementing role-based access control (ROLE_ADMIN, ROLE_STAFF, ROLE_GUEST) across UserEntity, UserService, JwtService, and JwtFilter; why the ROLE_ prefix matters between hasRole vs. hasAuthority; URL-level security with requestMatchers; AuthorizationManager internals (RequestMatcherDelegating, PreAuthorize, PostAuthorize); method-level security with @PreAuthorize and returnObject @PostAuthorize; and decoupling Role from Permission enums."
tags:
  - spring-security
  - spring-security-6
  - authorization
  - rbac
  - method-security
  - preauthorize
  - postauthorize
  - jwt
  - spring-boot
  - spring-boot-3
published: true
publishDate: Dec 06, 2026
updatedDate: Dec 06, 2026
readTime: 14m read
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
  lesson: "18.6"
---

# Authorization in Spring Security 6: Roles, Permissions & Method Security

In this continuation of our Spring Boot + JWT project from Lesson 18.5, we implement **Authorization** in **Spring Security 6**—using **roles**, **method security (`@PreAuthorize` / `@PostAuthorize`)**, and **decoupled fine-grained permissions**.

> Make sure you have completed the JWT implementation from Lesson 18.5 first, because every step here extends the same `UserEntity`, `UserService`, `JwtService`, `UserController`, `JwtFilter`, and `SecurityConfig`.

---

## 1. Authentication vs. Authorization (Hotel Management Scenario)

Imagine building a **hotel management application** with three room APIs:

1. **Add a room** (`POST /rooms`)
2. **View all rooms** (`GET /rooms`)
3. **View a specific room by ID** (`GET /rooms/{id}`)

And suppose the system has three types of users:

- **`ADMIN`**: full access—can add rooms, view any individual room, and view all rooms.
- **`STAFF`**: read-only operational access—can view any room and view all rooms, **but cannot add a room**.
- **`GUEST`**: most restricted access—can **only view their own room**, cannot view all rooms, and cannot add a room.

Notice the crucial distinction: **all three users are already logged in (authenticated)** with valid credentials and JWTs. Yet even after authentication, they do **not** have equal access to every API.

- **Authentication** verifies *who you are*.
- **Authorization** verifies *what you are allowed to access*—implemented in Spring Security using **roles** and **permissions**.

| User Role | `POST /rooms` (Add Room) | `GET /rooms` (View All Rooms) | `GET /rooms/{id}` (View Specific Room) |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | Allowed | Allowed | Allowed |
| **`STAFF`** | Forbidden (`403`) | Allowed | Allowed |
| **`GUEST`** | Forbidden (`403`) | Forbidden (`403`) | Allowed (plus `@PostAuthorize` ownership check) |

---

## 2. Phase 1 — Adding `role` to `UserEntity`, MySQL, `UserService`, and JWT

First, let us wire a single `String role` through the database, `UserDetails`, JWT generation, and JWT validation.

### Step 1: Update MySQL `users` Table and `UserEntity`

Our existing `users` table has columns `id`, `username`, `password`, and `is_active`. Add the new `role` column and clear old users so we can register fresh users with roles:

```sql
ALTER TABLE users ADD COLUMN role VARCHAR(50);
DELETE FROM users;
```

In `UserEntity`, add `private String role;` mapped with `@Column(name = "role")`, include it in the all-arguments constructor (leaving the no-argument constructor intact for JPA), and add `getRole()` / `setRole()`:

```java
@Entity
@Table(name = "users")
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String password;
    private boolean isActive;

    @Column(name = "role")
    private String role;

    public UserEntity() {
    }

    public UserEntity(Long id, String username, String password, boolean isActive, String role) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.isActive = isActive;
        this.role = role;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    // Existing getters & setters for id, username, password, isActive...
}
```

Also update your user registration endpoint (`saveUser`) in `UserController` so creating a user accepts `role` alongside `username` and `password` and stores it in MySQL.

### Step 2: Pass Roles to Spring Security in `UserService`

In `UserService` (`implements UserDetailsService`), `loadUserByUsername(...)` bridges our MySQL database and Spring Security by returning a `UserDetails` object. Previously, we passed an empty list for `authorities`. Now pass `new SimpleGrantedAuthority(user.getRole())`:

```java
@Override
public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

    return new org.springframework.security.core.userdetails.User(
            user.getUsername(),
            user.getPassword(),
            List.of(new SimpleGrantedAuthority(user.getRole()))
    );
}
```

Now Spring Security knows the user's `username`, `password`, **and `role`** (stored inside `authorities`).

### Step 3: Embed `"role"` Inside the JWT in `JwtService`

Because a JWT is a self-contained token carrying all user data inside it, we must include the user's role as a claim when minting the token in `JwtService`:

```java
public String generateToken(String username, String role) {
    Map<String, Object> claims = new HashMap<>();
    claims.put("role", role);

    return Jwts.builder()
            .setClaims(claims)
            .setSubject(username)
            .setIssuedAt(new Date(System.currentTimeMillis()))
            .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 30))
            .signWith(getSignKey(), SignatureAlgorithm.HS256)
            .compact();
}
```

### Step 4: Extract Role During `/authenticate` in `UserController`

When `authenticationManager.authenticate(...)` succeeds inside `UserController`, Spring Security has already called `UserService.loadUserByUsername(...)` internally and populated `authentication.getAuthorities()`.

Extract that authority, strip the `"ROLE_"` prefix before placing it in the JWT payload, and pass it to `jwtService.generateToken(...)`:

```java
@PostMapping("/authenticate")
public String authenticateAndGetToken(@RequestBody AuthRequest authRequest) {
    Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                    authRequest.getUsername(),
                    authRequest.getPassword()
            )
    );

    if (authentication.isAuthenticated()) {
        String role = authentication.getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        return jwtService.generateToken(authRequest.getUsername(), role);
    } else {
        throw new UsernameNotFoundException("Invalid user request!");
    }
}
```

### Step 5: Restore `SimpleGrantedAuthority` in `JwtFilter`

When an incoming request hits `JwtFilter`, extract `"role"` from the parsed JWT `Claims`, prepend `"ROLE_"` back so Spring Security recognizes it as a role, and pass it as the third argument to `UsernamePasswordAuthenticationToken` (replacing the empty `ArrayList<>()` we had before):

```java
if (token != null
        && claims != null
        && !jwtService.isTokenExpired(token)
        && SecurityContextHolder.getContext().getAuthentication() == null) {

    String role = claims.get("role", String.class);

    List<SimpleGrantedAuthority> authorities = List.of(
            new SimpleGrantedAuthority("ROLE_" + role)
    );

    UsernamePasswordAuthenticationToken authToken =
            new UsernamePasswordAuthenticationToken(
                    claims.getSubject(),
                    null,
                    authorities
            );
    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
    SecurityContextHolder.getContext().setAuthentication(authToken);
}
```

:::callout{type="important" title="Why Do We Strip and Re-Add the `ROLE_` Prefix?"}
In Spring Security, **roles are stored as authorities prefixed with `ROLE_`** (for example, `ROLE_ADMIN`, `ROLE_STAFF`, `ROLE_GUEST`):
- When we store `"ADMIN"` cleanly inside the JWT `"role"` claim, we remove `"ROLE_"` (`replace("ROLE_", "")`) so the token carries clean domain data.
- Whenever we hand a role *back* to Spring Security (`UserDetails` in `UserService`, or `SecurityContextHolder` in `JwtFilter`), it **must** carry `"ROLE_"` (`"ROLE_" + role`) if we want `.hasRole("ADMIN")` / `@PreAuthorize("hasRole('ADMIN')")` to work—because Spring Security automatically prepends `ROLE_` behind the scenes when evaluating `hasRole(...)`!
:::

---

## 3. Phase 2 — URL-Based Authorization (`RoomController` & `SecurityConfig`)

Create `RoomController` with our three hotel room endpoints:

```java
@RestController
@RequestMapping("/rooms")
public class RoomController {

    @PostMapping
    public String addRoom() {
        return "Room added";
    }

    @GetMapping("/{id}")
    public String getRoomById(@PathVariable Long id) {
        return "Room fetched for ID " + id;
    }

    @GetMapping
    public String getRooms() {
        return "All rooms";
    }
}
```

Notice that both `addRoom()` and `getRooms()` map to `/rooms`, distinguished by HTTP method (`POST` vs. `GET`).

Now configure URL-level role rules inside `SecurityConfig` using `.requestMatchers(HttpMethod, pattern)`:

```java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/users/**").permitAll()
                    .requestMatchers(HttpMethod.POST, "/rooms").hasRole("ADMIN")
                    .requestMatchers(HttpMethod.GET, "/rooms").hasAnyRole("ADMIN", "STAFF")
                    .requestMatchers(HttpMethod.GET, "/rooms/**").hasAnyRole("ADMIN", "STAFF", "GUEST")
                    .anyRequest().authenticated()
            )
            .sessionManagement(session ->
                    session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
}
```

### Testing All 3 Roles in Postman

Register three users in MySQL (note the `ROLE_` prefix when persisting):

1. **`thecuriouscoder`** (`password`: `12345`, `role`: `ROLE_ADMIN`)
2. **`thecuriouscoder2`** (`password`: `12345`, `role`: `ROLE_STAFF`)
3. **`thecuriouscoder3`** (`password`: `12345`, `role`: `ROLE_GUEST`)

Generate a JWT via `POST /users/authenticate` for each user and test `Authorization: Bearer <token>`:

- **`thecuriouscoder` (`ROLE_ADMIN`):** `POST /rooms`, `GET /rooms`, and `GET /rooms/1` all return **`200 OK`**.
- **`thecuriouscoder2` (`ROLE_STAFF`):** `GET /rooms/1` and `GET /rooms` return **`200 OK`**, while `POST /rooms` returns **`403 Forbidden`**.
- **`thecuriouscoder3` (`ROLE_GUEST`):** `GET /rooms/1` returns **`200 OK`**, while `POST /rooms` and `GET /rooms` return **`403 Forbidden`**.
- Unconfigured endpoints such as `/hello`, `/hey`, `/hi`: still accessible with any valid JWT because `.anyRequest().authenticated()` requires authentication without restricting roles.

### `hasRole` vs. `hasAuthority` Convention

You will often see two styles in Spring Security codebases:

```java
// Option A: Role helpers (Spring prepends "ROLE_" automatically)
.requestMatchers(HttpMethod.POST, "/rooms").hasRole("ADMIN")
.requestMatchers(HttpMethod.GET, "/rooms").hasAnyRole("ADMIN", "STAFF")

// Option B: Raw authority helpers (you MUST include "ROLE_" yourself for roles)
.requestMatchers(HttpMethod.POST, "/rooms").hasAuthority("ROLE_ADMIN")
.requestMatchers(HttpMethod.GET, "/rooms").hasAnyAuthority("ROLE_ADMIN", "ROLE_STAFF")
.requestMatchers(HttpMethod.GET, "/rooms/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_STAFF", "ROLE_GUEST")
```

Both produce identical behavior—`hasRole("ADMIN")` simply checks whether the user's `authorities` contain `"ROLE_ADMIN"`, whereas `hasAuthority(...)` performs an exact string match with no prefix added.

---

## 4. Phase 3 — Under the Hood: `AuthorizationManager` & Method Security

In interviews, questions often go one layer deeper into the Spring Security interfaces powering authorization:

- Just as **authentication** relies on **`AuthenticationManager`**, **authorization** in Spring Security 6 is driven by the **`AuthorizationManager`** functional interface (with its `authorize(...)` method).

```mermaid
flowchart TB
    AuthMgr["AuthorizationManager (Functional Interface: authorize)"]
    ReqMgr["RequestMatcherDelegatingAuthorizationManager<br/>(URL rules in SecurityConfig)"]
    PreMgr["PreAuthorizeAuthorizationManager<br/>(@PreAuthorize before method runs)"]
    PostMgr["PostAuthorizeAuthorizationManager<br/>(@PostAuthorize on returnObject)"]

    AuthMgr --> ReqMgr
    AuthMgr --> PreMgr
    AuthMgr --> PostMgr
```

### Why Switch from `SecurityConfig` to Method Security?

Real applications have dozens of controllers and hundreds of endpoints. Listing every HTTP method and URL path in `SecurityConfig` quickly turns `SecurityConfig` into a massive, hard-to-maintain file.

Instead, we can enable **Method Security** with `@EnableMethodSecurity` on `SecurityConfig`, remove the `/rooms` rules from `requestMatchers` (keeping `/users/**` permitted and `.anyRequest().authenticated()`), and place `@PreAuthorize` directly on controller methods.

### Applying `@PreAuthorize` in `RoomController`

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    // Only /users/** permitAll() + anyRequest().authenticated() here!
}
```

And in `RoomController`:

```java
@RestController
@RequestMapping("/rooms")
public class RoomController {

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public String addRoom() {
        return "Room added";
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public String getRooms() {
        return "All rooms";
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'GUEST')")
    public String getRoomById(@PathVariable Long id) {
        return "Room fetched for ID " + id;
    }
}
```

:::callout{type="warning" title="Pitfall: `hasRole(...)` vs. `hasAnyRole(...)` with Multiple Roles"}
If you accidentally write `@PreAuthorize("hasRole('ADMIN', 'STAFF', 'GUEST')")`, Spring Security fails with `403 Forbidden` because `hasRole` accepts **only a single role argument**. Whenever specifying multiple roles, always use `hasAnyRole('ADMIN', 'STAFF', ...)`!
:::

At runtime, `@PreAuthorize` triggers **`PreAuthorizeAuthorizationManager`** **before** the Java method executes.

### Data-Driven Post-Checks with `@PostAuthorize`

What if authorization depends on the **data returned** by the method (for example, checking whether the requested `Room` actually belongs to the currently logged-in user)?

Create a `Room` model with `id` and `assignedTo`:

```java
public class Room {
    private Long id;
    private String assignedTo;

    public Room(Long id, String assignedTo) {
        this.id = id;
        this.assignedTo = assignedTo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAssignedTo() {
        return assignedTo;
    }

    public void setAssignedTo(String assignedTo) {
        this.assignedTo = assignedTo;
    }
}
```

Now return a `Room` from `getRoomById` and annotate it with `@PostAuthorize`:

```java
@GetMapping("/{id}")
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'GUEST')")
@PostAuthorize("returnObject.assignedTo == authentication.name")
public Room getRoomById(@PathVariable Long id) {
    return new Room(id, "thecuriouscoder");
}
```

How this works via **`PostAuthorizeAuthorizationManager`**:
1. `@PreAuthorize` runs first—allowing `ADMIN`, `STAFF`, or `GUEST` to enter the method.
2. `getRoomById` runs and builds `Room(id, "thecuriouscoder")`.
3. `@PostAuthorize` inspects the returned value (`returnObject.assignedTo`) and compares it against `authentication.name` (the authenticated username in `SecurityContextHolder`).
4. **Testing in Postman:**
   - Calling `GET /rooms/1` with `thecuriouscoder`'s JWT returns **`200 OK`** (`{"id": 1, "assignedTo": "thecuriouscoder"}`).
   - Calling `GET /rooms/1` with `thecuriouscoder2`'s JWT returns **`403 Forbidden`**—even though `thecuriouscoder2` has `ROLE_STAFF` and passed `@PreAuthorize`, `authentication.name` (`"thecuriouscoder2"`) does not match `returnObject.assignedTo` (`"thecuriouscoder"`).

---

## 5. Phase 4 — Decoupling Roles & Permissions (`Role` and `Permission` Enums)

So far, our controller rules reference **roles** directly (`ADMIN`, `STAFF`, `GUEST`). In larger applications, it is much cleaner to separate:
- **Roles** (*types of users*: `ROLE_ADMIN`, `ROLE_STAFF`, `ROLE_GUEST`)
- **Permissions** (*operations those users are permitted to perform*: `ROOM_ADD`, `ROOM_VIEW`, `ROOM_VIEW_ALL`)

A user is assigned a **Role**, each **Role** maps to a set of **Permissions**, and APIs authorize based on **Permissions**—decoupling controller security rules from specific job titles.

```mermaid
flowchart LR
    User["UserEntity<br/>(thecuriouscoder)"] --> Role["Role Enum<br/>(ROLE_STAFF)"]
    Role --> P1["Permission.ROOM_VIEW"]
    Role --> P2["Permission.ROOM_VIEW_ALL"]
    API1["GET /rooms/{id}"] -.->|"hasAuthority('ROOM_VIEW')"| P1
    API2["GET /rooms"] -.->|"hasAuthority('ROOM_VIEW_ALL')"| P2
```

### Step 1: Define `Permission` and `Role` Enums

Create `Permission.java`:

```java
public enum Permission {
    ROOM_ADD,
    ROOM_VIEW,
    ROOM_VIEW_ALL
}
```

Create `Role.java`, associating each role with its `Set<Permission>`:

```java
public enum Role {
    ROLE_ADMIN(Set.of(Permission.ROOM_ADD, Permission.ROOM_VIEW, Permission.ROOM_VIEW_ALL)),
    ROLE_STAFF(Set.of(Permission.ROOM_VIEW, Permission.ROOM_VIEW_ALL)),
    ROLE_GUEST(Set.of(Permission.ROOM_VIEW));

    private final Set<Permission> permissions;

    Role(Set<Permission> permissions) {
        this.permissions = permissions;
    }

    public Set<Permission> getPermissions() {
        return permissions;
    }
}
```

### Step 2: Update `UserEntity` & `UserController` Registration to Use `Role` Enum

Replace `String role` with `Role role` in `UserEntity` and annotate it with `@Enumerated(EnumType.STRING)` so JPA stores the readable enum name (`"ROLE_ADMIN"`, `"ROLE_STAFF"`, `"ROLE_GUEST"`) as a string column in MySQL:

```java
@Enumerated(EnumType.STRING)
@Column(name = "role")
private Role role;
```

Update the all-arguments constructor, getter/setter (`Role getRole()`, `setRole(Role role)`), and `UserController`'s registration endpoint parameter from `String` to `Role`.

### Step 3: Populate Both Roles and Permissions in `UserService`

In `UserService.loadUserByUsername(...)`, build a `List<GrantedAuthority>` containing **both** the role (`user.getRole().name()`) **and** every mapped permission (`permission.name()`), so both role-based and permission-based checks work simultaneously:

```java
@Override
public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

    List<GrantedAuthority> authorities = new ArrayList<>();
    authorities.add(new SimpleGrantedAuthority(user.getRole().name()));

    for (Permission permission : user.getRole().getPermissions()) {
        authorities.add(new SimpleGrantedAuthority(permission.name()));
    }

    return new org.springframework.security.core.userdetails.User(
            user.getUsername(),
            user.getPassword(),
            authorities
    );
}
```

Keep `JwtService.generateToken(String username, String role)` unchanged—we still store `"role": "ADMIN"` (clean string without `ROLE_`) inside the JWT claims, and compute its permissions dynamically during filter validation.

### Step 4: Expand Role + Permissions Inside `JwtFilter`

Inside `JwtFilter.doFilterInternal(...)`, convert the JWT `"role"` string back into the `Role` enum (`Role.valueOf("ROLE_" + role)`), then populate `List<SimpleGrantedAuthority>` with **both** the `Role` name and all of its mapped `Permission` names:

```java
if (token != null
        && claims != null
        && !jwtService.isTokenExpired(token)
        && SecurityContextHolder.getContext().getAuthentication() == null) {

    String role = claims.get("role", String.class);
    Role roleEnum = Role.valueOf("ROLE_" + role);

    List<SimpleGrantedAuthority> authorities = new ArrayList<>();
    authorities.add(new SimpleGrantedAuthority(roleEnum.name()));

    for (Permission permission : roleEnum.getPermissions()) {
        authorities.add(new SimpleGrantedAuthority(permission.name()));
    }

    UsernamePasswordAuthenticationToken authToken =
            new UsernamePasswordAuthenticationToken(
                    claims.getSubject(),
                    null,
                    authorities
            );
    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
    SecurityContextHolder.getContext().setAuthentication(authToken);
}
```

Notice why `"ROLE_" + role` is needed before `Role.valueOf(...)`: the JWT claim holds `"ADMIN"`, whereas our `Role` enum constant is named `ROLE_ADMIN`. Prepending `"ROLE_"` maps cleanly back to `Role.ROLE_ADMIN`, whose `.name()` already includes the `"ROLE_"` prefix.

### Step 5: Authorize by Permission in `RoomController`

Now update `RoomController` to authorize on **permissions** via `hasAuthority(...)` (note that permissions have **no** `ROLE_` prefix):

```java
@RestController
@RequestMapping("/rooms")
public class RoomController {

    @PostMapping
    @PreAuthorize("hasAuthority('ROOM_ADD')")
    public String addRoom() {
        return "Room added";
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROOM_VIEW_ALL')")
    public String getRooms() {
        return "All rooms";
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROOM_VIEW')")
    public String getRoomById(@PathVariable Long id) {
        return "Room fetched for ID " + id;
    }
}
```

### Final Verification in Postman

Clear the `users` table (`DELETE FROM users LIMIT 3;`), restart the app, and re-register our three users passing only their `role` (`ROLE_ADMIN`, `ROLE_STAFF`, `ROLE_GUEST`)—notice we never assign individual permissions directly to users:

1. **`thecuriouscoder` (`ROLE_ADMIN`):** acquires `ROLE_ADMIN` + `[ROOM_ADD, ROOM_VIEW, ROOM_VIEW_ALL]` → `POST /rooms`, `GET /rooms`, and `GET /rooms/1` all succeed (`200 OK`).
2. **`thecuriouscoder2` (`ROLE_STAFF`):** acquires `ROLE_STAFF` + `[ROOM_VIEW, ROOM_VIEW_ALL]` → `GET /rooms/1` and `GET /rooms` succeed (`200 OK`); `POST /rooms` returns **`403 Forbidden`**.
3. **`thecuriouscoder3` (`ROLE_GUEST`):** acquires `ROLE_GUEST` + `[ROOM_VIEW]` → `GET /rooms/1` succeeds (`200 OK`); `POST /rooms` and `GET /rooms` return **`403 Forbidden`**.

Because `authorities` contains **both** the `ROLE_*` entries and the `ROOM_*` permissions, you can even mix role-based checks (`hasRole(...)`) and permission-based checks (`hasAuthority(...)`) side by side across your application.

---

## 6. Authoritative References & Further Reading

1. [Spring Security 6 Reference — Authorize HTTP Requests (`hasRole` vs. `hasAuthority`)](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html)
2. [Spring Security 6 Reference — Method Security (`@EnableMethodSecurity`, `@PreAuthorize`, `@PostAuthorize`)](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)
3. [Spring Security 6 Reference — Authorization Architecture & `AuthorizationManager`](https://docs.spring.io/spring-security/reference/servlet/authorization/architecture.html)
4. [Spring Security `SimpleGrantedAuthority` Javadoc](https://docs.spring.io/spring-security/site/docs/current/api/org/springframework/security/core/authority/SimpleGrantedAuthority.html)
