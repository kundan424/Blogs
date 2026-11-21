---
title: "Free Functions and Data: Why Code Does Not Have to Live Inside a Class"
slug: free-functions-and-data-first-class-functions
subject: typescript
abstract: An architectural, paradigm-shifting guide for Java and OOP engineers moving to TypeScript and React. Discover why classes are not the default unit of code organization, master the mechanics of module-scoped free functions, contrast heavy OOP encapsulation with plain data records, deconstruct bundler tree-shaking physics, and understand why modern React abandoned classes for pure functional components and hooks.
tags:
  - typescript
  - functional-programming
  - modular-design
  - clean-code
  - react
published: true
publishDate: Nov 22, 2026
updatedDate: Nov 22, 2026
readTime: 16m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: typescript
  name: "TypeScript Syllabus for React"
  module: "ts-mod-00"
  moduleName: "Orientation: From Java to TypeScript"
  lesson: "0.6"
---

# Free Functions and Data: Why Code Does Not Have to Live Inside a Class

If you have spent your engineering career building enterprise backends in **Java, C#, or Spring Boot**, your mind has been shaped by a foundational OOP axiom:

> *"Every line of executable code must live inside a method, and every method must belong to a class."*

In Java, code cannot exist in the ether. If you want to compute the distance between two Cartesian coordinates, you cannot write a standalone `distance(p1, p2)` function in a file. You are forced to create a class:

```java
// Java: Heavy ceremonial scaffolding for a pure mathematical function
package com.enterprise.util;

public final class GeometryUtils {
    // Private constructor to prevent misguided engineers from instantiating it
    private GeometryUtils() {
        throw new UnsupportedOperationException("Static utility class cannot be instantiated");
    }

    public static double calculateDistance(Point a, Point b) {
        return Math.sqrt(Math.pow(a.getX() - b.getX(), 2) + Math.pow(a.getY() - b.getY(), 2));
    }
}
```

When Java engineers transition to TypeScript and modern React, they instinctively import this architectural habit. They create classes called `StringUtils`, `DateService`, `AuthManager`, and `UserValidator`, complete with `private` constructors, `static` methods, and singleton instance patterns.

In TypeScript, **this is considered an anti-pattern.**

TypeScript is a multi-paradigm language with first-class support for functional and modular programming. Its execution unit is not the class—it is the **ES Module** (`.ts` file). In modern TypeScript and React, code does not live in classes; it lives in **pure free functions** operating over **unadorned data structures**.

In this deep dive, we will deconstruct the JVM architectural constraints that forced Java into class-centrism, examine how TypeScript modules execute code at the file level, explore the mechanical reasons why bundlers require free functions for **tree-shaking**, and uncover why the React community abandoned class components entirely in favor of functions and hooks.

---

## 01. Visual Overview: Class-Centric vs. Module-Centric Architecture

Study this structural comparison between how the Java Virtual Machine manages class blueprints versus how TypeScript/JavaScript modules structure code and data:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                               JAVA: THE CLASS-CENTRIC RUNTIME HIERARCHY                                │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘

  [ Disk: GeometryUtils.java ] ──▶ [ javac ] ──▶ [ GeometryUtils.class (Bytecode) ]
                                                            │
                                                            ▼ (Classloader)
                                               JVM METASPACE / METHOD AREA
                                      ┌─────────────────────────────────────────┐
                                      │ Class Object: com.enterprise.GeometryUtils
                                      │ ├─ Virtual Method Table (vtable)        │
                                      │ ├─ Static Method: calculateDistance()   │
                                      │ └─ Class Header & Reflection Metadata   │
                                      └─────────────────────────────────────────┘
                                                            ▲
                                                            │ (Invokestatic)
                                                    Calling Thread Stack


┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                           TYPESCRIPT: THE MODULE-CENTRIC FUNCTIONAL ARCHITECTURE                       │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘

  [ Disk: geometry.ts ]
  │
  ├─ export interface Point { x: number; y: number } ────▶ [ Erased at compile time! Zero runtime cost ]
  │
  └─ export function calculateDistance(a, b) ────────────▶ [ Emitted bare into ESM bundle ]
                                                                      │
                                                                      ▼ (Vite / Rollup Static Analysis)
                                                             TREE-SHAKEN PRODUCTION BUNDLE
                                                        ┌───────────────────────────────────────┐
                                                        │ // Only calculateDistance is bundled! │
                                                        │ function calculateDistance(a, b) {    │
                                                        │   return Math.hypot(a.x-b.x, a.y-b.y);│
                                                        │ }                                     │
                                                        └───────────────────────────────────────┘
                                                                      │
                                                                      ▼
                                                               JavaScript Engine
                                                        (Direct Function Pointer Invocation)
```

Notice the crucial architectural distinctions:
1. **Zero Class Metadata:** In TypeScript, the `Point` shape is a compile-time contract erased completely during build. No classloader is invoked, and no class definition metadata is loaded into browser memory.
2. **Direct Function Addressing:** `calculateDistance` is a top-level symbol. The runtime executes it directly as a plain JavaScript function pointer without traversing an object instance or class vtable.

---

## 02. The Java OOP Dogma: Why Everything Had to Be in a Class

To break the habit of putting everything inside a class, we must first understand why Java forced you to do it in the first place.

### The JVM Physical Constraints
When James Gosling and the Sun Microsystems team designed Java in 1995, they built it on top of the **Java Virtual Machine (JVM)**. The JVM's memory model, security verifier, classloader, and bytecode instructions were engineered around an uncompromising architectural rule:

- **Everything is an Object or a Primitive:** The JVM has no instruction for calling an arbitrary memory address in the ether. 
- **Method Invocations Require a Class Scope:** Bytecode instructions like `invokevirtual`, `invokestatic`, and `invokespecial` require a constant-pool reference to a specific class symbol (`com/example/MyClass.methodName`).
- **Files Map to Classes:** The Java language specification strictly decreed that a file `User.java` must contain a type declaration `public class User`.

Because Java 1.0 through 7 had no concept of top-level functions or closures, engineers needed a place to put standalone algorithms like mathematical formulas, string formatting, and collection filtering. The industry invented a pragmatic workaround: **The Static Utility Class**.

```java
// The OOP Workaround: Classes used as fake namespaces
public final class StringUtils {
    private StringUtils() {} // Defeat instantiation

    public static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }
}
```

In Java, `StringUtils` is not a real class in the domain-driven sense. It is not an entity, it has no encapsulated mutable state, and it models no noun in the real world. **It is merely a namespace wearing a class costume to satisfy the JVM classloader.**

### TypeScript Has Real Modules (ESM)
TypeScript and JavaScript do not run on the JVM. They run on modern JavaScript engines (V8, JavaScriptCore, SpiderMonkey) that natively implement the **ECMAScript Module (ESM)** specification.

In an ES Module, the **file itself is the namespace and the boundary of encapsulation**:

```typescript
// geometry.ts - The file IS the module!
export interface Point {
  readonly x: number;
  readonly y: number;
}

// Free function declared at file root:
export function calculateDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Private helper (unexported): invisible outside this file!
function validateCoordinates(p: Point): boolean {
  return Number.isFinite(p.x) && Number.isFinite(p.y);
}
```

When another file needs `calculateDistance`, it imports only what it needs:

```typescript
// app.ts
import { calculateDistance, Point } from './geometry';

const p1: Point = { x: 0, y: 0 };
const p2: Point = { x: 3, y: 4 };

const distance = calculateDistance(p1, p2); // 5
```

Wrapping `calculateDistance` in a `class GeometryUtils` in TypeScript adds zero safety, creates unnecessary syntactic noise, and harms bundle performance.

---

## 03. Plain Data vs. Heavy OOP Encapsulation

The second major Java habit to unlearn is **defensive class encapsulation**.

### The Java POJO / JavaBean Rite of Passage
In Java, if you want to represent a `Customer` with an ID, an email, and an active status, you traditionally write a 40-line ceremony:

```java
// Java: Defensive encapsulation boilerplate
public class Customer {
    private final String id;
    private final String email;
    private final boolean active;

    public Customer(String id, String email, boolean active) {
        this.id = Objects.requireNonNull(id);
        this.email = Objects.requireNonNull(email);
        this.active = active;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public boolean isActive() { return active; }

    @Override
    public boolean equals(Object o) { ... }
    @Override
    public int hashCode() { ... }
    @Override
    public String toString() { ... }
}
```

Even with Project Lombok (`@Value`, `@Getter`) or modern Java records (`record Customer(String id, String email, boolean active)`), the underlying mental model is nominal: `Customer` is a declared type that must be instantiated via a constructor (`new Customer(...)`).

### In TypeScript: Data is Just Data
In frontend engineering and API integration, you are constantly receiving JSON payloads over HTTP, transforming them, and rendering them into HTML.

In TypeScript, you do not write classes to wrap data. You declare an **interface or type alias**, and you instantiate plain JavaScript object literals:

```typescript
// 1. Declare the shape contract (Compile-time only! Erased at runtime)
export interface Customer {
  readonly id: string;
  readonly email: string;
  readonly active: boolean;
}

// 2. Instantiate data directly without constructors or 'new':
const user: Customer = {
  id: "cust_9921",
  email: "kundan@example.com",
  active: true,
};
```

### The Architectural Separation of Concerns
Notice the radical philosophical shift:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        OBJECT-ORIENTED VS. FUNCTIONAL DATA PHILOSOPHY                  │
└────────────────────────────────────────────────────────────────────────────────────────┘

  CLASSICAL OOP (Java):
  ┌────────────────────────────────────────────────────────┐
  │                        CLASS                           │
  │   [ Encapsulated Private State ] + [ Methods / Logic ] │
  └────────────────────────────────────────────────────────┘
  Problem: State and behavior are tightly coupled. Methods cannot be reused
  across different data structures without inheritance hierarchies or interfaces.

  MODULAR FUNCTIONAL (TypeScript / React):
  ┌───────────────────────────────┐       ┌───────────────────────────────┐
  │          PLAIN DATA           │       │        FREE FUNCTIONS         │
  │   interface Customer { ... }  │ ───▶  │  function deactivate(c): c    │
  │   const c = { id, email }     │       │  function sendEmail(c): void  │
  └───────────────────────────────┘       └───────────────────────────────┘
  Advantage: Data is transparent and serializable. Functions are pure,
  stateless, easily testable, and independently composable.
```

When data is separated from behavior:
1. **JSON Serialization is Free:** A plain object literal `{ id: "1", name: "Alice" }` matches standard JSON 1:1. No custom Jackson/Gson object mappers or deserializer annotations are required.
2. **Pure Transformations:** Functions like `deactivateCustomer(user)` accept a customer, return a new updated customer object, and mutate nothing:
   ```typescript
   export function deactivateCustomer(customer: Customer): Customer {
     return {
       ...customer,
       active: false,
     };
   }
   ```
3. **No `this` Ambiguity:** Because there is no object instance, there is no `this` keyword to lose or misbind.

---

## 04. The Tree-Shaking Physics: Why Bundlers Hate Static Classes

If the syntactic cleanliness of free functions does not convince you, the **physics of frontend performance** will.

On the backend, your Java `.jar` file sits on an enterprise server with gigabytes of RAM. Whether your compiled binary is 25 MB or 50 MB rarely impacts request throughput.

In the browser, **every single kilobyte of JavaScript must travel across a cellular radio network, be decompressed, and be parsed by a mobile CPU before the user can interact with the page.**

### What is Tree-Shaking?
**Tree-shaking** is a form of dead-code elimination used by modern frontend bundlers (Vite, Rollup, Webpack, esbuild). The bundler analyzes your ES Module dependency graph at build time. Any exported function that is never imported by any file in your application is physically stripped out of the emitted production bundle.

### The Static Class Tree-Shaking Failure
Suppose a well-meaning Java developer creates an arithmetic utility class in TypeScript:

```typescript
// mathUtils.ts - The OOP Class Approach
export class MathUtils {
  static add(a: number, b: number): number {
    return a + b;
  }

  static fibonacci(n: number): number {
    // 50 lines of complex recursion
    if (n <= 1) return n;
    return MathUtils.fibonacci(n - 1) + MathUtils.fibonacci(n - 2);
  }

  static complexMatrixMultiply(matrixA: number[][], matrixB: number[][]): number[][] {
    // 200 lines of matrix algebra logic
    return [[]];
  }
}
```

Now, your React component imports `MathUtils` because it only needs the simple `add` method:

```typescript
// CalculatorComponent.tsx
import { MathUtils } from './mathUtils';

export function addTotals(subtotal: number, tax: number) {
  return MathUtils.add(subtotal, tax);
}
```

**What gets bundled into your user's production browser build?**

**EVERYTHING.** The bundler will bundle `MathUtils.add`, `MathUtils.fibonacci`, AND `MathUtils.complexMatrixMultiply`!

Why? Because in JavaScript runtime semantics, a `class` is evaluated at runtime as an object containing a constructor function and prototype property descriptors. The bundler cannot prove that some dynamic code somewhere in your app will not execute:

```javascript
const method = "fibonacci";
MathUtils[method](10); // Dynamic reflection access!
```

Because JavaScript classes are dynamic runtime objects, bundlers **cannot safely prune unused static methods from a class**.

### The Free Function Victory
Now consider the idiomatic TypeScript approach using bare exported functions:

```typescript
// math.ts - The Modular Approach
export function add(a: number, b: number): number {
  return a + b;
}

export function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

export function complexMatrixMultiply(a: number[][], b: number[][]): number[][] {
  // 200 lines of code
  return [[]];
}
```

When you import only `add`:

```typescript
// CalculatorComponent.tsx
import { add } from './math';

export function addTotals(subtotal: number, tax: number) {
  return add(subtotal, tax);
}
```

Because ES Module imports are static and immutable, the bundler's AST parser proves with mathematical certainty that `fibonacci` and `complexMatrixMultiply` are unreferenced symbols.

**Outcome:** `fibonacci` and `complexMatrixMultiply` are 100% eliminated from the production bundle. Your users download zero bytes of dead code.

---

## 05. First-Class Functions & Closures as State Containers

In Java, if you need a routine that maintains state across calls, you create an object with private instance fields:

```java
// Java: Class instance holding state
public class RateLimiter {
    private int tokens;

    public RateLimiter(int initialTokens) {
        this.tokens = initialTokens;
    }

    public synchronized boolean acquire() {
        if (tokens > 0) {
            tokens--;
            return true;
        }
        return false;
    }
}
```

In TypeScript, functions are **first-class citizens**. A function can be assigned to a variable, passed as a parameter to another function, or returned from a function.

Instead of a class, you can create a stateful routine using a **Closure**:

```typescript
// TypeScript: Closure as an encapsulated state container
export function createRateLimiter(initialTokens: number) {
  let tokens = initialTokens; // Private lexical state!

  return function acquire(): boolean {
    if (tokens > 0) {
      tokens--;
      return true;
    }
    return false;
  };
}

// Usage:
const limiter = createRateLimiter(3);
console.log(limiter()); // true (tokens = 2)
console.log(limiter()); // true (tokens = 1)
console.log(limiter()); // true (tokens = 0)
console.log(limiter()); // false
```

### Why Closures Beat Stateful Classes for Utilities
1. **True Privacy:** The variable `tokens` is not accessible from outside `createRateLimiter`. There is no `private` keyword that can be bypassed by reflection or type-casting. It exists solely in the lexical scope environment of the returning closure.
2. **No `this` Keyword:** You never have to worry about whether `this` refers to the class instance, the DOM window, or `undefined`.
3. **Callable Directly:** Notice that `limiter()` is invoked directly like a function, not via `limiter.acquire()`.

### The `this` Execution Context Trap
In Java, `this` is completely predictable: inside any instance method, `this` unconditionally points to the heap memory address of the current object.

In JavaScript and TypeScript, **`this` is dynamically bound based on how the function is called**, leading to legendary production bugs:

```typescript
class ButtonHandler {
  private count = 0;

  handleClick() {
    this.count++; // ❌ CRASH at runtime when passed as a callback!
    console.log(this.count);
  }
}

const handler = new ButtonHandler();
const button = document.getElementById("submit-btn");

// Passing the method as a callback detaches it from its instance:
button?.addEventListener("click", handler.handleClick);
// When clicked: TypeError: Cannot read properties of undefined (reading 'count')
```

Why did this crash? Because when the browser DOM engine fires the click event, it invokes `handleClick()` without the `handler.` prefix. Inside `handleClick`, `this` is bound to the DOM Button element (or `undefined` in strict mode), NOT the `ButtonHandler` instance!

Java developers had to write bizarre workarounds:
```typescript
// The old, agonizing workarounds:
this.handleClick = this.handleClick.bind(this);
// or:
handleClick = () => { this.count++; };
```

**The modern solution:** Abandon classes for event handling. Use plain free functions and closures where `this` does not exist:

```typescript
// Clean, predictable, zero 'this' confusion:
export function createButtonController() {
  let count = 0;

  function handleClick() {
    count++;
    console.log(`Clicked ${count} times`);
  }

  return { handleClick };
}
```

---

## 06. The React Paradigm Shift: Why React Abandoned Class Components

If you look at React code written before 2019, you will see classes everywhere:

```tsx
// ⚠️ THE OLD WAY: React Class Component (Legacy)
class UserProfile extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { user: null, loading: true };
    this.handleRefresh = this.handleRefresh.bind(this); // The 'this' tax!
  }

  componentDidMount() {
    this.loadUserData();
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.userId !== this.props.userId) {
      this.loadUserData();
    }
  }

  componentWillUnmount() {
    this.cleanupListeners();
  }

  handleRefresh() {
    this.loadUserData();
  }

  render() {
    if (this.state.loading) return <div>Loading...</div>;
    return <h1>{this.state.user?.name}</h1>;
  }
}
```

In 2019, the React team released **React 16.8 with Hooks**, officially deprecating class components as the primary paradigm. Today, across modern industry codebases, virtually 100% of new React code is written with **Function Components**.

Why did the React core team abandon classes?

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        WHY REACT ABANDONED CLASS COMPONENTS                            │
└────────────────────────────────────────────────────────────────────────────────────────┘

  1. THE LIFECYCLE FRAGMENTATION TRAP:
     In classes, related logic was split across 3 lifecycle methods:
     - componentDidMount: Start interval, fetch data, subscribe to socket
     - componentDidUpdate: Re-fetch if props change
     - componentWillUnmount: Clear interval, unsubscribe from socket
     Unrelated concerns were jumbled together; related concerns were split apart.

  2. THE REUSABILITY WALL (Wrapper Hell):
     Classes provided no native mechanism to share stateful logic between components.
     Teams used Higher-Order Components (HOCs) and Render Props, resulting in component
     trees wrapped in 15 layers of nested scaffolding in React DevTools.

  3. BUNDLER & MINIFIER BARRIERS:
     Classes do not minify well. Method names on prototypes cannot be mangled or
     shortened reliably by Terser/esbuild without breaking runtime reflection.
```

### The Modern Way: Pure Functions and Hooks
In modern React, a component is simply a **pure free function that accepts props and returns JSX descriptors**:

```tsx
// ✅ THE MODERN WAY: Function Component with Hooks
import React, { useState, useEffect } from 'react';

interface UserProfileProps {
  readonly userId: string;
}

export function UserProfile({ userId }: UserProfileProps): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Encapsulate fetch + cleanup in ONE self-contained function!
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      const data = await api.fetchUser(userId);
      if (!cancelled) {
        setUser(data);
        setLoading(false);
      }
    }

    fetchData();

    return () => {
      cancelled = true; // Cleanup on unmount or userId change!
    };
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  return <h1>{user?.name}</h1>;
}
```

Notice what disappeared:
- No `class` keyword.
- No `extends React.Component`.
- No constructor.
- No `super(props)`.
- No `.bind(this)`.
- No `this.state` or `this.setState`.

The component is just a free function. State is managed by calling the free function `useState`. Side effects are managed by calling the free function `useEffect`.

---

## 07. Java vs. TypeScript Architectural Rosetta Stone

To help solidify your new mental model, consult this side-by-side architectural translation table:

| Architectural Pattern | Java / Spring Boot Paradigm | TypeScript / Modern React Paradigm |
| :--- | :--- | :--- |
| **Stateless Utility** | `public final class StringUtils { private StringUtils() {} public static boolean isBlank(...) }` | `export function isBlank(s: string): boolean { ... }` in an ES module |
| **Data Record / DTO** | `public class UserDto` with private fields, getters, setters, or `@Value` / `record UserDto(...)` | `export interface User { id: string; name: string; }` + raw object literal `{ id, name }` |
| **Data Transformation** | Service class method: `userMapper.toDto(user)` via injected Spring `@Component` | Pure free function: `export function toUserDto(user: User): UserDto` |
| **Callback / Strategy** | `@FunctionalInterface` interface or `java.util.function.Consumer<T>` | Free function signature: `(user: User) => void` or inline arrow function |
| **State + Encapsulation** | Class instance on the heap with private fields and public getter/setter methods | Closure container: `function createStore() { let state; return { getState, setState }; }` |
| **Dependency Injection** | `@Autowired` or constructor injection into Spring singleton bean service | Function parameter injection, currying / partial application, or React Context (`useContext`) |
| **Dead-Code Elimination** | ProGuard / R8 bytecode analysis (complex, runtime reflection risks) | Native ESM static tree-shaking by bundlers (unused functions are completely stripped) |
| **UI Components** | *N/A (HTML templates or desktop Swing/JavaFX classes)* | Pure function returning virtual DOM elements: `export function Card(props: CardProps)` |

---

## 08. Production Code Migration: From Spring Service to TypeScript Pure Module

Let us examine a concrete, realistic refactoring. 

### The Problem: A Cart Discount Engine
We need a module that calculates shopping cart totals, applies promotional discount codes, and checks if an order qualifies for free shipping.

### The Anti-Pattern: Java-Flavored TypeScript
Here is how a Java developer frequently writes this in TypeScript:

```typescript
// ❌ ANTI-PATTERN: The "Java in TypeScript" Class Scaffolding
export interface CartItem {
  id: string;
  price: number;
  quantity: number;
}

export class CartPricingService {
  private static readonly FREE_SHIPPING_THRESHOLD = 100;
  private static readonly SHIPPING_FLAT_FEE = 15;

  private constructor() {
    // Utility class; do not instantiate
  }

  public static calculateSubtotal(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  public static applyDiscount(subtotal: number, couponCode?: string): number {
    if (couponCode === "SAVE20") {
      return subtotal * 0.8;
    }
    return subtotal;
  }

  public static calculateShipping(subtotal: number): number {
    if (subtotal >= CartPricingService.FREE_SHIPPING_THRESHOLD) {
      return 0;
    }
    return CartPricingService.SHIPPING_FLAT_FEE;
  }

  public static calculateFinalTotal(items: CartItem[], couponCode?: string): number {
    const subtotal = CartPricingService.calculateSubtotal(items);
    const discounted = CartPricingService.applyDiscount(subtotal, couponCode);
    const shipping = CartPricingService.calculateShipping(discounted);
    return discounted + shipping;
  }
}
```

Why is this suboptimal?
1. The class wrapper serves zero purpose.
2. If another file only wants `calculateSubtotal`, importing `CartPricingService` bundles the entire class, defeating tree-shaking.
3. Repetitive `CartPricingService.` prefixes make the internal calculations unnecessarily verbose.

### The Idiomatic Solution: Pure Modular Functions
Here is the idiomatic TypeScript architecture:

```typescript
// ✅ IDIOMATIC: Pure Modular Free Functions (cartPricing.ts)

export interface CartItem {
  readonly id: string;
  readonly price: number;
  readonly quantity: number;
}

export interface PricingSummary {
  readonly subtotal: number;
  readonly discount: number;
  readonly shipping: number;
  readonly finalTotal: number;
}

// Module-level constants (unexported = private to this file!)
const FREE_SHIPPING_THRESHOLD = 100;
const SHIPPING_FLAT_FEE = 15;

// Individual exported free functions:
export function calculateSubtotal(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calculateDiscount(subtotal: number, couponCode?: string): number {
  if (couponCode === "SAVE20") {
    return subtotal * 0.2; // 20% discount
  }
  return 0;
}

export function calculateShipping(discountedTotal: number): number {
  return discountedTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_FEE;
}

// High-level composition function:
export function computeOrderSummary(
  items: readonly CartItem[],
  couponCode?: string
): PricingSummary {
  const subtotal = calculateSubtotal(items);
  const discount = calculateDiscount(subtotal, couponCode);
  const discountedSubtotal = subtotal - discount;
  const shipping = calculateShipping(discountedSubtotal);

  return {
    subtotal,
    discount,
    shipping,
    finalTotal: discountedSubtotal + shipping,
  };
}
```

Look at the benefits:
- **Clean Unit Testing:** You can test `calculateShipping(50)` directly without mocking a service instance or referencing a class.
- **Flawless Tree-Shaking:** If a micro-widget only displays shipping charges, it imports `import { calculateShipping } from './cartPricing'`. The bundler eliminates everything else.
- **Self-Documenting Return Types:** Returns a plain `PricingSummary` data structure that React components can consume without ceremony.

---

## 09. Module Checkpoints: Interactive Logical Verification

Test your understanding of module architecture, tree-shaking, and functional composition. Unfold each drawer to verify the logical proof and compiler deduction.

:::solution{title="Question 1: Tree-Shaking Static Utility Classes vs. Free Functions"}
**Scenario:**
You have a utility file containing 10 static methods inside a class `FormattingUtils`. Your dashboard component imports `FormattingUtils` and calls `FormattingUtils.formatCurrency(amount)`.
A colleague refactors the file into 10 separate exported free functions, and updates the component to `import { formatCurrency } from './formattingUtils'`.
Why does the second approach guarantee a smaller JavaScript bundle size in production, and why can't modern bundlers strip unused static methods from a class?

**Logical Answer & Proof:**
1. **JavaScript Class Semantics:**
   In JavaScript (ECMAScript 2015+), a `class` declaration is not merely a compile-time construct. At runtime, it evaluates to an object constructor function with attached static properties.
2. **Side-Effect Risk:**
   Evaluating a class can have runtime side-effects (e.g., executing static initialization blocks `static { ... }`, configuring prototype chains, or executing computed property keys). Bundlers cannot prove that evaluating the class object is side-effect-free.
3. **Dynamic Property Access:**
   Because JavaScript objects allow dynamic property indexing (`object[dynamicVariable]`), a bundler cannot statically guarantee that unused static methods on a class will not be accessed via reflection or dynamic property lookups. Therefore, bundlers must retain the entire class object and all its static properties.
4. **ESM Static Graph Analysis:**
   Free functions exported via ESM (`export function X`) have immutable, statically analyzable export bindings. When the bundler detects that symbol `formatCurrency` is imported but the other 9 exported symbols are never referenced in any import statement across the entire AST, it strips the unreferenced functions completely.
:::

:::solution{title="Question 2: The 'this' Context Loss in Event Listeners"}
**Scenario:**
A developer creates an input validator using a TypeScript class:
```typescript
class PasswordValidator {
  private minLength = 8;

  isValid(password: string): boolean {
    return password.length >= this.minLength;
  }
}
```
They pass this method as a callback to an array filter:
```typescript
const validator = new PasswordValidator();
const passwords = ["abc", "secret1234", "pass"];

const validPasswords = passwords.filter(validator.isValid);
```
Why does this code throw a runtime error in JavaScript/strict mode, and how does refactoring to a free function completely eliminate this risk?

**Logical Answer & Proof:**
1. **Detached Method Invocation:**
   In JavaScript, `validator.isValid` evaluates to a reference to the underlying function object. It does NOT automatically bind `this` to `validator`.
2. **Context Loss in Higher-Order Functions:**
   When `Array.prototype.filter` executes the callback, it invokes it as `callback(element)`—a bare function call without an object receiver.
3. **Strict Mode Failure:**
   In strict mode (which all TypeScript modules enforce), a bare function invocation binds `this` to `undefined`. When the function body attempts to evaluate `this.minLength`, it evaluates `undefined.minLength`, triggering a fatal `TypeError: Cannot read properties of undefined (reading 'minLength')`.
4. **The Free Function Immunity:**
   A free function does not use `this`. If written as:
   ```typescript
   export function isPasswordValid(password: string, minLength = 8): boolean {
     return password.length >= minLength;
   }
   ```
   Or curried as a closure:
   ```typescript
   export const createPasswordValidator = (minLength: number) => (password: string) => password.length >= minLength;
   ```
   The variable `minLength` is captured via lexical scope (a closure) rather than dynamic receiver binding (`this`). It can be passed to `.filter()`, `.map()`, `setTimeout()`, or DOM event listeners with 100% mathematical reliability.
:::

:::solution{title="Question 3: Separation of Data and Behavior vs. Anemic Domain Models"}
**Scenario:**
In enterprise Java DDD (Domain-Driven Design), separating data structures from behavior is often criticized as an *"Anemic Domain Model"* anti-pattern. Enterprise Java advocates placing business methods directly on the Entity class.
Why is this OOP criticism generally disregarded in modern TypeScript and React frontend architecture?

**Logical Answer & Proof:**
1. **Network Boundary & Serialization Reality:**
   Frontend applications do not own the persistent database; they receive JSON across an HTTP boundary. If a frontend uses stateful class entities with methods, every API response must be parsed and hydrated into class instances via `new User(response.data)` before methods can be called. This adds significant CPU deserialization latency on mobile devices.
2. **React's Immutability Prerequisite:**
   React's rendering engine relies on shallow reference equality checks (`prevProps !== nextProps`) to detect changes. OOP classes encourage in-place mutation (`user.setName("Bob")`), which bypasses React's change detection and causes UI render glitches.
3. **Pure Functional Pipelines:**
   In frontend engineering, data is treated as immutable value snapshots, and UI components are pure projections of that data (`UI = f(State)`). Free functions acting on plain data structures align perfectly with React's unidirectional data flow, time-travel debugging, Redux/Zustand state management, and structural typing.
:::

---

## 10. Summary & Next Steps in Module 0

You have now broken the class-centric mental lock:
1. **Modules Are the Building Blocks:** In TypeScript, the file is the module. Functions, interfaces, and constants live at file scope.
2. **Data Is Just Data:** Use `interface` and `type` to describe shapes. Instantiate plain object literals without constructors or classes.
3. **Bundlers Love Free Functions:** Standalone functions enable granular tree-shaking, keeping production bundles fast and lean.
4. **React Is Functional:** Modern React components are pure free functions mapping props to JSX, using closures and hooks to handle state.

In the final lesson of Module 0 ([Lesson 0.7: Module 0 Mini-Build: Installing TSC & Observing Type Erasure](/notes/installing-tsc-observing-type-erasure)), we will move from theory to terminal: we will set up a fresh TypeScript development environment, compile code with `tsc`, inspect the emitted JavaScript, and watch your type annotations vanish in real time.

---

:::callout{type="info" title="Explore the Complete Curriculum"}
Ready to view where this lesson fits within the complete architectural roadmap? Browse all 11 modules, learning milestones, and hands-on projects across the full curriculum.

[View Full TypeScript for React Curriculum →](/learning-paths/typescript)
:::
