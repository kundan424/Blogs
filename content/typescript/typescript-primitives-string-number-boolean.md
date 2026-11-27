---
title: "TypeScript Primitives: string, number, and boolean"
slug: typescript-primitives-string-number-boolean
subject: typescript
abstract: An architectural exploration of TypeScript's core primitive data types for Java and backend engineers. Demystify the single IEEE 754 floating-point number type, master string manipulation and template literals, eliminate the dangerous uppercase wrapper object trap (string vs String), understand runtime autoboxing, and navigate safe integer boundaries between number and bigint.
tags:
  - typescript
  - primitives
  - types
  - clean-code
published: true
publishDate: Nov 23, 2026
updatedDate: Nov 23, 2026
readTime: 16m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: typescript
  name: "TypeScript Syllabus for React"
  module: "ts-mod-01"
  moduleName: "Core Types and Everyday Types"
  lesson: "1.2"
---

# TypeScript Primitives: string, number, and boolean

When engineers transition from backend systems written in **Java, C#, or C++** to modern **TypeScript and React**, primitive data types are often dismissed as trivial. After all, every programmer understands strings, numbers, and booleans.

However, treating TypeScript's primitives as identical to Java's primitives is a dangerous trap. 

In Java, your mental model of numbers is defined by byte sizes and CPU registers:
- `byte` (8-bit signed integer)
- `short` (16-bit signed integer)
- `int` (32-bit two's complement integer)
- `long` (64-bit signed integer)
- `float` (32-bit single-precision floating point)
- `double` (64-bit double-precision floating point)
- `char` (16-bit UTF-16 code unit)

In TypeScript and JavaScript, **none of those exist.** There is only one numeric primitive for standard math: **`number`**.

Furthermore, Java developers are conditioned to reach for boxed wrapper objects (`java.lang.Integer`, `java.lang.String`, `java.lang.Boolean`) when working with collections or generics (`List<String>`). In TypeScript, writing the uppercase type `String` instead of lowercase `string` is a subtle, critical anti-pattern that can cause severe type-checking failures.

In this deep dive, we will examine the three foundational primitives—**`string`**, **`number`**, and **`boolean`**—deconstruct the single IEEE 754 floating-point memory model, master template string literals, understand how the JavaScript engine performs runtime **autoboxing**, and eliminate the notorious **Uppercase Wrapper Object Trap**.

---

## 01. Visual Overview: Primitive Memory Model vs. Object Wrappers

Study how the V8 JavaScript engine stores primitive values directly in memory versus how boxed object wrappers allocate heap memory:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                              JAVASCRIPT & TYPESCRIPT PRIMITIVE STORAGE                                 │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘

  LOWERCASE PRIMITIVES (Idiomatic TypeScript):
  const name: string = "Alice";      ──▶ Stored as raw immutable UTF-16 byte sequence in String Table
  const count: number = 42;          ──▶ Stored as 64-bit IEEE 754 Double (or SMI Small Integer in V8)
  const active: boolean = true;      ──▶ Stored as immediate boolean literal flag (0 or 1)

  typeof name   === "string"   (Primitive value!)
  typeof count  === "number"   (Primitive value!)
  typeof active === "boolean"  (Primitive value!)


┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                          UPPERCASE BOXED WRAPPER OBJECTS (The Anti-Pattern)                            │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘

  BOXED WRAPPER OBJECTS (Do NOT use as types!):
  const boxedStr = new String("Alice");   ──▶ HEAP ALLOCATION: Full JS Object
                                              ├─ Prototype: String.prototype
                                              ├─ Internal [[PrimitiveValue]]: "Alice"
                                              └─ Object Hash Map Header

  typeof boxedStr === "object"   (It is NOT a primitive string!)
  boxedStr === "Alice"           (FALSE! Compares object memory reference to primitive value!)

  TypeScript Assignability Rule:
  string ⊆ String   (A primitive is assignable to a wrapper object)
  String ⊈ string   (A wrapper object is NEVER assignable to a primitive!)
```

This fundamental division between primitive scalars and heap-allocated wrapper objects is the root of common beginner bugs.

---

## 02. The Core Primitives

In TypeScript, the three fundamental building blocks for modeling data are lowercase `string`, `number`, and `boolean`.

### 1. `string`: Textual Data
The `string` type represents all textual data. In JavaScript and TypeScript, strings are **immutable UTF-16 sequences**. Once created, a string's characters cannot be mutated in place.

TypeScript supports three syntactic forms for string literals:

```typescript
// 1. Single quotes (Standard frontend style)
const firstName: string = 'Kundan';

// 2. Double quotes (Identical semantics to single quotes)
const lastName: string = "Kumar";

// 3. Backticks: Template String Literals (ES2015+)
const fullName: string = `${firstName} ${lastName}`;
```

Unlike Java, which historically required `StringBuilder` or verbose concatenation (`firstName + " " + lastName`), template string literals in TypeScript allow arbitrary expression interpolation and multiline formatting:

```typescript
const itemsInCart = 3;
const totalAmount = 149.95;

// Embedded expressions evaluated at runtime:
const receipt: string = `
Order Summary:
---------------------------
Items Ordered : ${itemsInCart}
Tax Rate      : ${(0.0825 * 100).toFixed(2)}%
Total Payable : $${totalAmount.toFixed(2)}
`;
```

### 2. `number`: The Unified 64-Bit Float
In Java, if you divide an integer by an integer, the JVM performs integer truncation:

```java
// Java:
int a = 5;
int b = 2;
System.out.println(a / b); // Prints: 2 (Decimal truncated!)
```

In TypeScript, **there is no distinct `int` type**. Every `number` is an **IEEE 754 double-precision 64-bit floating point value**:

```typescript
// TypeScript:
const a: number = 5;
const b: number = 2;
console.log(a / b); // Prints: 2.5 (Standard true division!)
```

The `number` type represents:
- Positive and negative integers: `42`, `-100`, `0`
- Decimal floating-point numbers: `3.14159`, `-0.007`
- Hexadecimal notation: `0xFF` (255)
- Binary notation: `0b1010` (10)
- Octal notation: `0o744` (484)
- Special numeric edge values: `Infinity`, `-Infinity`, and `NaN` ("Not a Number")

```typescript
const maxSpeed: number = Infinity;
const invalidCalc: number = 0 / 0; // Evaluates to NaN

console.log(typeof NaN); // 👉 "number"! (Yes, NaN has type number)
```

### 3. `boolean`: Binary Truth
The `boolean` type has exactly two values: `true` and `false`.

```typescript
let isAuthenticated: boolean = false;
let hasSubscription: boolean = true;
```

In set theory ([Lesson 0.4](/notes/types-as-sets-unions-string-or-number)), `boolean` is not a monolithic primitive keyword; it is defined as the union of two singleton literal sets:

```typescript
// In TypeScript's internal type engine:
type boolean = true | false;
```

---

## 03. The Dangerous Capitalization Trap: `string` vs. `String`

If there is one lesson every Java engineer must remember, it is this:

> **In TypeScript, ALWAYS use lowercase `string`, `number`, and `boolean`. NEVER use uppercase `String`, `Number`, or `Boolean` as type annotations.**

### Why Java Developers Make This Mistake
In Java, generic type parameters cannot be primitives. You cannot write `List<int>` or `Map<String, boolean>`; you are forced to write `List<Integer>` and `Map<String, Boolean>`.

Because Java developers write `String` with a capital `S` all day long, their muscle memory instinctively carries over into TypeScript:

```typescript
// ❌ CRITICAL ANTI-PATTERN: Uppercase Wrapper Types!
function processUser(id: Number, name: String, active: Boolean) {
  // Danger!
}
```

### What Uppercase `String`, `Number`, and `Boolean` Actually Are
In JavaScript, `String`, `Number`, and `Boolean` are global built-in constructor functions. They were added to JavaScript in 1995 to mimic Java's object wrapper classes (`java.lang.String`):

```javascript
// JavaScript Runtime Behavior:
const primitiveStr = "hello";
const objectWrapper = new String("hello");

console.log(typeof primitiveStr);  // 👉 "string"
console.log(typeof objectWrapper); // 👉 "object"!
```

Because `new String(...)` creates a heavyweight JavaScript object instance rather than a primitive value, it breaks standard equality checks:

```javascript
const a = "admin";
const b = new String("admin");

console.log(a == b);  // true  (Coerced equality)
console.log(a === b); // FALSE! (Strict reference comparison fails!)
```

### The Compiler Assignability Error
Look at what happens when you type a parameter as uppercase `String` and try to pass it to a function expecting lowercase `string`:

```typescript
function printHeading(text: String) {
  // text is the wrapper object interface!
}

function saveToDatabase(content: string) {
  // content requires a true primitive
}

function handleInput(input: String) {
  // ❌ COMPILE ERROR TS2322: Type 'String' is not assignable to type 'string'.
  // 'string' is a primitive, but 'String' is a wrapper object. 
  // Prefer using 'string' when possible.
  saveToDatabase(input);
}
```

The TypeScript compiler explicitly intercepts this mistake and warns you: *"Prefer using 'string' when possible."*

### The Only Valid Use of Uppercase `String`, `Number`, `Boolean`
The uppercase identifiers should only be used as **conversion functions** at runtime, never as type annotations:

```typescript
// ✅ Valid runtime parsing using constructor functions without 'new':
const rawInput = "1042";
const parsedNumber: number = Number(rawInput); // Parses to primitive 1042

const count = 55;
const convertedString: string = String(count); // Converts to primitive "55"

const truthyCheck: boolean = Boolean("non-empty"); // Converts to true
```

---

## 04. How Primitives Have Methods: Runtime Autoboxing

A common question from computer science students is:

> *"If `string` is a raw primitive scalar and not an object, why can I call methods like `message.toUpperCase()` or `message.trim()` on it?"*

In C or Go, primitive scalars do not have methods. In Java, primitives like `int` have no methods; you must use static helpers (`Integer.toString(x)`).

In JavaScript and TypeScript, primitives appear to have methods because the JavaScript runtime engine performs **Autoboxing** (or *Object Wrapping*):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          HOW JAVASCRIPT AUTOBOXING WORKS                               │
└────────────────────────────────────────────────────────────────────────────────────────┘

  1. Developer writes:
     const result = "hello".toUpperCase();

  2. JavaScript Engine (V8) automatically executes under the hood:
     ┌────────────────────────────────────────────────────────┐
     │ a. Transient Wrapper: new String("hello")              │
     │ b. Method Invocation: String.prototype.toUpperCase()   │
     │ c. Extract Result   : Primitive "HELLO"                │
     │ d. Garbage Collect  : Dispose of transient object      │
     └────────────────────────────────────────────────────────┘

  3. Result returned to developer:
     "HELLO" (Raw primitive!)
```

TypeScript models this behavior seamlessly: the primitive type `string` defines all the methods available on `String.prototype` (`slice`, `indexOf`, `replace`, `includes`, `split`), allowing you to call methods on raw primitives with full static type checking and zero runtime boilerplate.

---

## 05. The IEEE 754 Floating-Point Quirks & Safe Integers

Because JavaScript numbers are double-precision floats (64-bit IEEE 754), backend developers must be acutely aware of two numeric limitations:

### 1. Floating-Point Binary Rounding
In binary floating-point representation, numbers like `0.1` and `0.2` cannot be represented with infinite precision, just as $1/3$ cannot be represented cleanly in finite decimal digits ($0.3333...$):

```typescript
console.log(0.1 + 0.2); // 👉 0.30000000000000004
console.log(0.1 + 0.2 === 0.3); // 👉 FALSE!
```

**Production Best Practice:** Never store currency or financial amounts as floating-point dollars (`19.99`). Store currency in the smallest integer unit (cents: `1999`) and divide by 100 solely for display presentation.

### 2. The Safe Integer Threshold (`Number.MAX_SAFE_INTEGER`)
A 64-bit float dedicates:
- 1 bit for the sign ($+/-$)
- 11 bits for the exponent
- 52 bits for the mantissa (fraction)

With 52 bits of fraction plus 1 implicit leading bit, JavaScript can safely represent integers without rounding errors up to $2^{53} - 1$:

```typescript
// 9,007,199,254,740,991 (approximately 9 quadrillion)
const maxSafe = Number.MAX_SAFE_INTEGER;

console.log(maxSafe + 1); // 9007199254740992
console.log(maxSafe + 2); // 9007199254740992 (Collision! Overflow rounding!)
```

### The Solution for Enterprise IDs: `bigint`
In enterprise backend databases (PostgreSQL, MySQL), database primary keys frequently use 64-bit integers (`BIGINT` or Snowflake/Twitter IDs). 

If a backend sends a 64-bit integer ID like `9223372036854775807` over JSON as a raw number, **the JavaScript engine will corrupt the last four digits**!

To represent arbitrary-precision integers beyond $2^{53} - 1$, TypeScript and modern JavaScript provide the **`bigint`** primitive:

```typescript
// bigint literal denoted by the trailing 'n'
const bigDatabaseId: bigint = 9223372036854775807n;

const nextId: bigint = bigDatabaseId + 1n; // 9223372036854775808n (Precise!)
```

Notice that `number` and `bigint` cannot be mixed in arithmetic operations:

```typescript
const num = 10;
const big = 20n;

// ❌ COMPILE ERROR TS2365: Operator '+' cannot be applied to types 'number' and 'bigint'.
const sum = num + big;

// Explicit conversion required:
const safeSum = BigInt(num) + big; // 30n
```

---

## 06. Primitive Types vs. Literal Types

In TypeScript, primitives have **narrow sub-types** called **Literal Types**.

When you declare a variable using `let`, TypeScript infers the broad primitive type because the value can change in the future:

```typescript
let status = "pending"; 
// Inferred Type: string
// Allowable values: ANY conceivable text string ("active", "cancelled", "49392")
```

When you declare a constant using `const`, the value cannot change. Therefore, TypeScript infers the exact **string literal type**:

```typescript
const environment = "production";
// Inferred Type: "production"
// Allowable values: ONLY the exact string "production"
```

In the mathematical set theory framework ([Lesson 0.4](/notes/types-as-sets-unions-string-or-number)):
- `string` is an infinite set containing all possible strings.
- `"production"` is a singleton set containing exactly one value.
- `"production" ⊆ string` (The literal is a subset of the primitive).

```typescript
let currentEnv: "development" | "staging" | "production";

currentEnv = "production";  // ✅ Legal
// ❌ COMPILE ERROR TS2322: Type '"local"' is not assignable to type 
// '"development" | "staging" | "production"'.
currentEnv = "local";
```

Combining primitives and literal types via unions allows you to model real-world business constraints with surgical precision.

---

## 07. Java vs. TypeScript: The Primitives Rosetta Stone

| Dimension | Java (JDK) | TypeScript (Strict Mode) |
| :--- | :--- | :--- |
| **Integer Types** | `byte` (8-bit), `short` (16-bit), `int` (32-bit), `long` (64-bit) | Unified **`number`** (64-bit IEEE 754 float) |
| **Decimal Types** | `float` (32-bit), `double` (64-bit) | Unified **`number`** |
| **Integer Division (`5 / 2`)** | `2` (Truncated integer division) | `2.5` (True floating-point division) |
| **Arbitrary Precision** | `java.math.BigInteger` | Primitive **`bigint`** (`100n`) |
| **Character Type** | `char` (16-bit Unicode unit) | Single-character `string` (`const c: string = "a";`) |
| **String Type** | `java.lang.String` (Reference class) | Primitive **`string`** |
| **Wrapper Classes** | `Integer`, `Double`, `Boolean` (Mandatory for Generics) | `String`, `Number`, `Boolean` (**Anti-pattern! Do not use!**) |
| **Template Interpolation** | Verbose `String.format()` or Java 21+ `STR` template | Native backtick syntax: `` `Hello ${name}` `` |
| **Nullability** | Any object wrapper can be `null` | Disallowed under `strictNullChecks` unless `T \| null` |
| **Special Values** | `Double.NaN`, `Double.POSITIVE_INFINITY` | Global primitives: `NaN`, `Infinity`, `-Infinity` |

---

## 08. Production Code Demonstration: An Immutable Financial Order

Let us examine a production-grade TypeScript module that utilizes primitives, template strings, literal types, and `bigint` without falling into any of the Java wrapper traps:

```typescript
// src/order.ts

// 1. Literal union for order state
export type PaymentStatus = "pending" | "settled" | "refunded" | "failed";

// 2. Strongly typed domain record using lowercase primitives
export interface FinancialOrder {
  readonly orderId: string;
  readonly accountId: bigint; // 64-bit database ID from PostgreSQL
  readonly amountInCents: number; // Integer cents to prevent float rounding
  readonly currency: "USD" | "EUR" | "GBP";
  readonly isInternational: boolean;
  readonly status: PaymentStatus;
}

// 3. Pure helper function demonstrating template literals & string formatting
export function formatOrderSummary(order: FinancialOrder): string {
  // Convert integer cents back to display currency
  const dollars = (order.amountInCents / 100).toFixed(2);
  
  // BigInt must be converted explicitly to string for template embedding
  const accountStr = order.accountId.toString();

  return `
[ORDER ${order.orderId}]
Account  : #${accountStr}
Amount   : ${dollars} ${order.currency}
Status   : ${order.status.toUpperCase()}
Routing  : ${order.isInternational ? "Cross-Border International" : "Domestic Clearing"}
  `.trim();
}

// 4. Sample instance instantiation
export const sampleOrder: FinancialOrder = {
  orderId: "ord_9921_x",
  accountId: 9007199254740995n, // Exceeds Number.MAX_SAFE_INTEGER!
  amountInCents: 4999, // $49.99
  currency: "USD",
  isInternational: false,
  status: "settled",
};

console.log(formatOrderSummary(sampleOrder));
```

Notice:
- No uppercase `String`, `Number`, or `Boolean` anywhere in the types.
- Database IDs that exceed $2^{53} - 1$ are safely typed as `bigint`.
- Currency amounts are stored as integer cents to avoid floating-point math corruption.

---

## 09. Module Checkpoints: Interactive Logical Verification

Test your understanding of primitives, wrappers, and numeric boundaries. Unfold each drawer to verify the logical proof and compiler deduction.

:::solution{title="Question 1: The 'String' vs 'string' Assignability Asymmetry"}
**Scenario:**
Given the following variable declarations:
```typescript
let primitive: string = "hello";
let wrapper: String = new String("hello");
```
1. Does `wrapper = primitive` compile?
2. Does `primitive = wrapper` compile?
Explain the set-theoretic and mechanical reason for the compiler's behavior.

**Logical Answer & Proof:**
1. **`wrapper = primitive` COMPILES CLEANLY:**
   In TypeScript's structural hierarchy, the wrapper interface `String` defines all properties and methods that exist on a string object (`length`, `charAt`, `concat`, etc.). Because JavaScript automatically autoboxes primitives when accessed, a primitive `string` provides every single property demanded by the `String` interface. Therefore, `string` is a structural subtype of `String` (`string ⊆ String`).
2. **`primitive = wrapper` FAILS COMPILATION (TS2322):**
   A primitive `string` requires an actual primitive scalar value (a raw string sequence). An instance of `new String("hello")` is a full JavaScript `object` allocated on the heap (`typeof wrapper === "object"`).
   Because an object reference is not a primitive value, assigning `wrapper` to `primitive` violates primitive type safety.
3. **Conclusion:** The relationship is asymmetric: `string ⊆ String`, but `String ⊈ string`. Never use `String` as a type annotation.
:::

:::solution{title="Question 2: The PostgreSQL BIGINT Serialization Hazard"}
**Scenario:**
A Spring Boot microservice sends a JSON payload to a React frontend:
```json
{
  "transactionId": 9007199254740999,
  "amount": 250.00
}
```
When the React frontend executes `fetch('/api/transaction')` and inspects `response.transactionId`, it discovers the ID displayed on screen is `9007199254741000`.
Explain why this data corruption occurred in the browser, and describe the two production solutions used to resolve it.

**Logical Answer & Proof:**
1. **The Root Cause:**
   The transaction ID `9007199254740999` exceeds JavaScript's `Number.MAX_SAFE_INTEGER` ($2^{53} - 1 = 9007199254740991$).
   When `JSON.parse()` executes in standard browser runtimes, it parses all numbers as 64-bit IEEE 754 floats. Because the mantissa runs out of bits at $2^{53}$, the least significant digits are rounded to the nearest representable floating-point number (`...1000`).
2. **Solution 1 (Standard Industry Solution): Serialize 64-bit IDs as Strings:**
   Configure Jackson in Spring Boot (`@JsonSerialize(using = ToStringSerializer.class)`) so that 64-bit integers are transmitted over HTTP as strings:
   `{ "transactionId": "9007199254740999" }`
   The frontend types it as `string` or parses it with `BigInt(response.transactionId)` without data corruption.
3. **Solution 2: Custom JSON Parser:**
   Use a specialized streaming JSON parser (such as `json-bigint`) that deserializes large integers directly into JavaScript `bigint` primitives instead of standard `number`.
:::

:::solution{title="Question 3: Migrating Java Integer Division to TypeScript"}
**Scenario:**
A Java developer migrates pagination logic to a TypeScript utility function:
```typescript
function calculateTotalPages(totalItems: number, pageSize: number): number {
  return (totalItems + pageSize - 1) / pageSize;
}
```
In Java, for `totalItems = 21` and `pageSize = 10`, `(21 + 10 - 1) / 10` evaluates to `30 / 10 = 3`.
What does this function evaluate to in TypeScript when `totalItems = 25` and `pageSize = 10`, and how should it be correctly written?

**Logical Answer & Proof:**
1. **The Arithmetic Failure:**
   In Java, `(25 + 10 - 1) / 10` is integer division `34 / 10`, which truncates to `3`.
   In TypeScript, all numbers are 64-bit floating point. The division evaluates to `34 / 10 = 3.4`.
   If a React component tries to create `3.4` page buttons, the loop will behave unpredictably or fail rendering.
2. **The Correct Implementation:**
   To perform integer truncation or ceiling division in TypeScript, you must explicitly invoke the `Math` library:
   ```typescript
   export function calculateTotalPages(totalItems: number, pageSize: number): number {
     return Math.ceil(totalItems / pageSize);
   }
   ```
   Or for floor truncation: `Math.floor(value)`. Never assume `/` truncates to an integer in TypeScript.
:::

---

## 10. Summary & What's Next

You have now established total mastery over TypeScript's core primitive types:
1. **Three Core Primitives:** `string` (text), `number` (IEEE 754 64-bit float), and `boolean` (`true | false`).
2. **Never Use Uppercase Wrappers:** Always use lowercase `string`, `number`, `boolean`. Uppercase `String`, `Number`, `Boolean` are object constructors.
3. **Autoboxing:** Primitives appear to have methods because JavaScript engines transparently wrap them in transient prototype objects.
4. **Number Limits:** Be vigilant with floating-point math (`0.1 + 0.2`) and use `bigint` for integers exceeding $2^{53} - 1$.
5. **Template String Literals:** Use backticks `` `...` `` for multiline formatting and runtime expression interpolation.

In the next lesson ([Lesson 1.3: Arrays and Tuples: Typed Collections & Fixed-Length Structures](/notes/arrays-and-tuples-typed-collections)), we will explore how TypeScript types collections: standard typed arrays (`T[]` vs `Array<T>`), multidimensional matrices, immutable `readonly` arrays, and fixed-length, typed heterogenous structures called **Tuples** (the foundation of React's `useState`).
