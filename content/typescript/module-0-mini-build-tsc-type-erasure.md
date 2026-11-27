---
title: "Module 0 Mini-Build: Installing TSC & Observing Type Erasure"
slug: module-0-mini-build-tsc-type-erasure
subject: typescript
abstract: Move from mental models to the command line in this hands-on Module 0 capstone lab. Initialize an enterprise TypeScript project from scratch, master critical compiler flags in tsconfig.json, write a multi-featured typed script, run the TypeScript compiler (tsc), perform a side-by-side microscopic diff against emitted JavaScript, and observe how interfaces, type aliases, generics, and unions physically vanish.
tags:
  - typescript
  - hands-on
  - tsc
  - build-tools
  - compiler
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
  module: "ts-mod-00"
  moduleName: "Orientation: From Java to TypeScript"
  lesson: "0.7"
---

# Module 0 Mini-Build: Installing TSC & Observing Type Erasure

Over the previous six lessons, we deconstructed the fundamental theoretical differences between enterprise Java and modern TypeScript:
1. **Type Erasure ([Lesson 0.2](/notes/typescript-static-type-checker-erasure-runtime)):** Types exist solely at compile time; runtime JavaScript has zero type awareness.
2. **Structural Typing ([Lesson 0.3](/notes/structural-typing-vs-java-nominal-typing)):** Compatibility is governed by shape and property subsets, not nominal declarations.
3. **Set Theory Semantics ([Lesson 0.4](/notes/types-as-sets-unions-string-or-number)):** Types are mathematical sets of allowable runtime values; assignability is subset inclusion (A ⊆ B).
4. **The 4 Pillars ([Lesson 0.5](/notes/typescript-rapid-tour-inference-interfaces-generics)):** How inference, interfaces, unions, and generics interlock.
5. **Modular Free Functions ([Lesson 0.6](/notes/free-functions-and-data-first-class-functions)):** Why code does not live inside static classes.

Now, we move from theory to terminal execution.

In this hands-on mini-build, you will initialize a clean TypeScript project from scratch, configure the compiler (`tsconfig.json`), write a multi-featured typed script, compile it using the official TypeScript Compiler (`tsc`), and conduct a **microscopic line-by-line diff** between your source TypeScript and the emitted JavaScript to see type erasure happen with your own eyes.

---

## 01. Lab Objective & Visual Compilation Pipeline

Before entering terminal commands, study the physical transformation that occurs when `tsc` processes your code:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                               THE TYPESCRIPT COMPILATION PIPELINE (tsc)                                │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘

                 SOURCE INPUT                                    COMPILATION EMISSION
              ┌─────────────────┐                                 ┌─────────────────┐
              │   src/hello.ts  │                                 │  dist/hello.js  │
              │  (TypeScript)   │                                 │  (Plain JS ESM) │
              └────────┬────────┘                                 └────────▲────────┘
                       │                                                   │
                       ▼                                                   │
             ┌───────────────────┐                                         │
             │   SCANNER/PARSER  │                                         │
             │ Creates Syntax AST│                                         │
             └─────────┬─────────┘                                         │
                       │                                                   │
                       ▼                                                   │
             ┌───────────────────┐                                         │
             │   TYPE BINDER &   │                                         │
             │   TYPE CHECKER    │                                         │
             │  Evaluates types  │                                         │
             │  Checks contracts │                                         │
             └─────────┬─────────┘                                         │
                       │                                                   │
         ┌─────────────┴─────────────┐                                     │
         ▼                           ▼                                     │
  [ Any Errors? ]              [ Clean Run ]                               │
         │                           │                                     │
         ├─ YES ──▶ TS2322 / TS2345  │                                     │
         │          (Logged to CLI)  │                                     │
         │                           ▼                                     │
         │                 ┌───────────────────┐                           │
         │                 │     TRANSFORMER   │                           │
         │                 │  & CODE EMITTER   ├───────────────────────────┤
         │                 └─────────┬─────────┘                           │
         │                           │                                     │
         │                           ├─────────────────────────────────────┼──────────────────┐
         │                           │                                     │                  │
         │                           ▼                                     ▼                  ▼
         ▼                 ┌───────────────────┐                 ┌───────────────────┐ ┌──────────────┐
  [ noEmitOnError? ]       │   dist/hello.js   │                 │  dist/hello.d.ts  │ │dist/hello.map│
  If true, stops emit!     │   100% Clean JS   │                 │   Type Headers    │ │Source Maps   │
                           │ Types DISAPPEARED!│                 │  For Consumers    │ │For Debuggers │
                           └───────────────────┘                 └───────────────────┘ └──────────────┘
```

Notice what happens during the transformation phase:
1. **The Type Checker** verifies every contract, union, interface, and generic constraint.
2. **The Emitter** strips every type annotation, interface declaration, and type alias down to zero bytes.
3. If requested, it generates a **`.d.ts` declaration file** (the TypeScript equivalent of a C/C++ header file) so downstream consumers can inspect the types without seeing the source code.

---

## 02. Step 1: Initializing the Sandbox Environment

Open your terminal and create a dedicated scratch workspace for this lab:

```bash
# 1. Create a clean project directory and navigate into it
mkdir ts-mini-build
cd ts-mini-build

# 2. Initialize a standard Node.js package.json
npm init -y
```

### Why Project-Local TypeScript Beats Global Installation
Many beginner tutorials instruct you to run `npm install -g typescript`. In enterprise engineering, **global installation is an anti-pattern**:
- Different enterprise projects may require different TypeScript compiler versions (e.g., TS 4.9 vs TS 5.4).
- CI/CD servers (GitHub Actions, GitLab CI, Jenkins) do not have your personal workstation's globally installed packages.
- Installing TypeScript as a `devDependency` pins the exact version into `package.json` and `package-lock.json`, ensuring 100% reproducible builds across every developer and server.

Install TypeScript locally along with Node.js type definitions:

```bash
npm install -D typescript @types/node
```

Verify the local compiler binary using `npx`:

```bash
npx tsc --version
```

You should see output similar to: `Version 5.x.x`.

---

## 03. Step 2: Crafting the Compiler Blueprint (`tsconfig.json`)

In Java, your build configuration is managed by Maven's `pom.xml` or Gradle's `build.gradle`. In TypeScript, the compiler's behavior is governed by **`tsconfig.json`**.

Generate a fresh, fully commented configuration file:

```bash
npx tsc --init
```

This creates a `tsconfig.json` file in your project root containing dozens of commented-out flags. Replace its contents with this production-grade, highly optimized configuration tailored for modern Node.js and React development:

```json
{
  "compilerOptions": {
    /* Base Language & Runtime Targets */
    "target": "ES2022",                          /* Modern JS features (classes, top-level await) */
    "module": "NodeNext",                        /* Standard ECMAScript Modules (ESM) */
    "moduleResolution": "NodeNext",              /* Modern Node module resolution algorithm */
    "lib": ["ES2022"],                           /* Standard library definitions available */

    /* Project File Structure */
    "rootDir": "./src",                          /* Locate TypeScript source files here */
    "outDir": "./dist",                          /* Emit compiled JavaScript files here */

    /* Type Checking Rigor */
    "strict": true,                              /* Enable all 8 strict type-checking flags */
    "noImplicitAny": true,                       /* Error on expressions implying 'any' */
    "strictNullChecks": true,                    /* null and undefined are distinct types */
    "noUncheckedIndexedAccess": true,            /* Lookup on record/array returns T | undefined */

    /* Emission Rules */
    "noEmitOnError": true,                       /* Match Java: do NOT emit JS if compile errors exist */
    "declaration": true,                         /* Generate .d.ts type declaration files */
    "sourceMap": true,                           /* Generate .js.map files for interactive debugging */

    /* Interoperability & Cleanliness */
    "esModuleInterop": true,                     /* Compatibility with CommonJS default imports */
    "skipLibCheck": true,                        /* Skip type checking of external .d.ts files */
    "forceConsistentCasingInFileNames": true     /* Prevent cross-OS filename casing bugs */
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Critical Flags Explained for Java Developers
- **`target: "ES2022"`:** Controls **downleveling**. If you set this to `"ES5"`, `tsc` will transpile modern arrow functions and `const` into ES5 `function` and `var` statements. Targeting `"ES2022"` tells `tsc` that the modern V8 runtime natively understands modern JavaScript, so minimal syntax transformation is needed.
- **`strict: true`:** Enables the strictest compiler checks. In Java, a reference variable can always be `null` at runtime. In TypeScript under `strict: true`, a `string` can **never** be `null` or `undefined` unless explicitly declared as a union (`string | null`).
- **`noEmitOnError: true`:** By default, `tsc` behaves like a permissive transpiler—even if your code has 50 type errors, it will still emit `.js` files! Setting `noEmitOnError: true` restores the behavior Java developers expect from `javac`: **if there is a compiler error, zero output files are generated.**

---

## 04. Step 3: Writing the Multi-Paradigm Script (`src/hello.ts`)

Create a `src` directory and author `src/hello.ts`:

```bash
mkdir src
```

Paste the following code into `src/hello.ts`. Notice that this script exercises all core Module 0 concepts: an `interface`, a union type, a generic function, optional properties, and a module-level free function:

```typescript
// src/hello.ts

// 1. Shapes & Contracts (Module 0.3 & 0.4)
export type UserRole = "admin" | "member" | "guest";

export interface User {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
  readonly email?: string; // Optional property
}

// 2. Generic Envelope (Module 0.5)
export interface ApiResponse<T> {
  readonly timestamp: number;
  readonly payload: T;
  readonly status: "success" | "error";
}

// 3. Free Function operating on plain data (Module 0.6)
export function createResponse<T>(data: T): ApiResponse<T> {
  return {
    timestamp: Date.now(),
    payload: data,
    status: "success",
  };
}

// 4. Pure Business Logic Function with Union Narrowing
export function formatGreeting(user: User): string {
  // Discriminated control-flow narrowing
  if (user.role === "admin") {
    return `[SYSTEM ADMIN] Welcome, Commander ${user.name}.`;
  }

  if (user.role === "member") {
    const emailInfo = user.email ? ` (${user.email})` : "";
    return `Welcome back, valued member ${user.name}${emailInfo}!`;
  }

  return `Welcome, guest visitor ${user.name}. Please sign in.`;
}

// 5. Execution Pipeline
const devUser: User = {
  id: "usr_9981",
  name: "Kundan",
  role: "admin",
  email: "kundan@example.com",
};

const greeting = formatGreeting(devUser);
const apiPacket = createResponse(devUser);

console.log("--- COMPILED OUTPUT EXECUTION ---");
console.log(greeting);
console.log("Enveloped API Payload:", JSON.stringify(apiPacket, null, 2));
```

---

## 05. Step 4: Compiling with `tsc` & The Microscopic Side-by-Side Diff

Now, execute the compiler from your project root:

```bash
npx tsc
```

Because your code contains zero type errors, `tsc` completes silently in a few hundred milliseconds.

Check the newly generated `dist/` directory:

```bash
# List files in dist/
dir dist       # Windows PowerShell / CMD
# or: ls dist  # Linux / macOS
```

You will see three distinct artifacts:
1. **`dist/hello.js`:** The executable JavaScript code.
2. **`dist/hello.d.ts`:** The type declaration file.
3. **`dist/hello.js.map`:** The source map linking compiled JS lines back to `src/hello.ts`.

### The Microscopic Side-by-Side Diff: Witnessing Type Erasure

Now, open `dist/hello.js` and compare it side-by-side with `src/hello.ts`:

```typescript
// ==============================================================================
// BEFORE: src/hello.ts (TypeScript Source)
// ==============================================================================

export type UserRole = "admin" | "member" | "guest";

export interface User {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
  readonly email?: string;
}

export interface ApiResponse<T> {
  readonly timestamp: number;
  readonly payload: T;
  readonly status: "success" | "error";
}

export function createResponse<T>(data: T): ApiResponse<T> {
  return {
    timestamp: Date.now(),
    payload: data,
    status: "success",
  };
}

export function formatGreeting(user: User): string {
  if (user.role === "admin") {
    return `[SYSTEM ADMIN] Welcome, Commander ${user.name}.`;
  }
  if (user.role === "member") {
    const emailInfo = user.email ? ` (${user.email})` : "";
    return `Welcome back, valued member ${user.name}${emailInfo}!`;
  }
  return `Welcome, guest visitor ${user.name}. Please sign in.`;
}

const devUser: User = {
  id: "usr_9981",
  name: "Kundan",
  role: "admin",
  email: "kundan@example.com",
};

const greeting = formatGreeting(devUser);
const apiPacket = createResponse(devUser);
```

```javascript
// ==============================================================================
// AFTER: dist/hello.js (Emitted Production JavaScript)
// ==============================================================================

// [1] UserRole and User interface DISAPPEARED! (Zero bytes emitted)
// [2] ApiResponse<T> interface DISAPPEARED! (Zero bytes emitted)

// [3] createResponse generic parameters <T> and return type erased:
export function createResponse(data) {
    return {
        timestamp: Date.now(),
        payload: data,
        status: "success",
    };
}

// [4] Parameter annotation (user: User) and return annotation (: string) erased:
export function formatGreeting(user) {
    if (user.role === "admin") {
        return `[SYSTEM ADMIN] Welcome, Commander ${user.name}.`;
    }
    if (user.role === "member") {
        const emailInfo = user.email ? ` (${user.email})` : "";
        return `Welcome back, valued member ${user.name}${emailInfo}!`;
    }
    return `Welcome, guest visitor ${user.name}. Please sign in.`;
}

// [5] Variable annotation (: User) erased:
const devUser = {
    id: "usr_9981",
    name: "Kundan",
    role: "admin",
    email: "kundan@example.com",
};

const greeting = formatGreeting(devUser);
const apiPacket = createResponse(devUser);
console.log("--- COMPILED OUTPUT EXECUTION ---");
console.log(greeting);
console.log("Enveloped API Payload:", JSON.stringify(apiPacket, null, 2));
//# sourceMappingURL=hello.js.map
```

### Forensic Analysis of the Output
Look at what physically happened:
1. **Interfaces and Type Aliases:** `User`, `UserRole`, and `ApiResponse<T>` vanished into thin air. There is no `class User` object, no constructor function, and no prototype allocation.
2. **Generics:** `<T>` in `createResponse<T>(data: T)` was erased. The function became `function createResponse(data)`.
3. **Type Annotations:** `user: User`, `: string`, and `: User` were deleted.
4. **Keyword Modifiers:** `readonly` was stripped.
5. **Runtime Logic:** The `if` statements, template strings, object literals, and `console.log` statements remain **100% untouched**.

### Run the Emitted JavaScript
Execute the compiled file with the Node.js runtime:

```bash
node dist/hello.js
```

You will see:

```text
--- COMPILED OUTPUT EXECUTION ---
[SYSTEM ADMIN] Welcome, Commander Kundan.
Enveloped API Payload: {
  "timestamp": 1732338421000,
  "payload": {
    "id": "usr_9981",
    "name": "Kundan",
    "role": "admin",
    "email": "kundan@example.com"
  },
  "status": "success"
}
```

The runtime executes clean, high-performance, raw JavaScript.

---

## 06. Step 5: Deliberate Sabotage & Error Analysis (Break the Build!)

To truly appreciate the static type checker, you must deliberately break your code and observe how `tsc` enforces safety before runtime.

### Experiment 1: The Invalid Union Member (TS2322)
Open `src/hello.ts` and modify `devUser` to have an illegal role:

```typescript
const devUser: User = {
  id: "usr_9981",
  name: "Kundan",
  role: "super-user", // ❌ NOT a member of "admin" | "member" | "guest"!
};
```

Run `npx tsc`:

```bash
npx tsc
```

**The Compiler Output:**
```text
src/hello.ts:44:3 - error TS2322: Type '"super-user"' is not assignable to type 'UserRole'.

44   role: "super-user",
     ~~~~

Found 1 error in src/hello.ts:44
```

Because `noEmitOnError: true` is set in `tsconfig.json`, `tsc` refused to overwrite `dist/hello.js`. The broken code never reaches production.

### Experiment 2: Missing Required Properties (TS2741)
Now comment out the `name` property:

```typescript
const devUser: User = {
  id: "usr_9981",
  // name: "Kundan", // Missing!
  role: "admin",
};
```

Run `npx tsc`:

```text
src/hello.ts:42:7 - error TS2741: Property 'name' is missing in type '{ id: string; role: "admin"; }' but required in type 'User'.

42 const devUser: User = {
         ~~~~~~~
```

### Experiment 3: Fast Type-Checking with `--noEmit`
In production frontend development (such as Next.js or Vite React apps), code bundling and minification is handled by tools like esbuild or Rollup. 

Those bundlers strip types without checking them. To ensure type safety in your CI/CD pipeline or pre-commit git hooks, you run:

```bash
npx tsc --noEmit
```

The `--noEmit` flag instructs `tsc` to perform complete type analysis across your entire project **without generating a single file on disk**. It runs in a fraction of the time and exits with code 0 on success or code 1 on failure.

---

## 07. Step 6: Inspecting `.d.ts` (The TypeScript Header File)

Open `dist/hello.d.ts`. You will see:

```typescript
// dist/hello.d.ts
export type UserRole = "admin" | "member" | "guest";

export interface User {
    readonly id: string;
    readonly name: string;
    readonly role: UserRole;
    readonly email?: string;
}

export interface ApiResponse<T> {
    readonly timestamp: number;
    readonly payload: T;
    readonly status: "success" | "error";
}

export declare function createResponse<T>(data: T): ApiResponse<T>;

export declare function formatGreeting(user: User): string;
//# sourceMappingURL=hello.d.ts.map
```

### Why Do Declaration Files Exist?
Notice that in `hello.d.ts`:
- All function bodies have been removed.
- Functions are prefixed with the keyword `declare`.
- Interfaces and type aliases are preserved.

If you publish an npm library written in TypeScript, you do not publish your `.ts` source files. You publish:
1. `dist/hello.js` (for the JavaScript engine to run).
2. `dist/hello.d.ts` (for consumers' IDEs and TypeScript compilers to provide autocomplete and type safety).

This is directly analogous to distributing a C/C++ compiled binary (`.so` or `.dll`) alongside its `.h` header files!

---

## 08. Java `javac` vs. TypeScript `tsc`: Architectural Rosetta Stone

| Dimension | Java Compiler (`javac`) | TypeScript Compiler (`tsc`) |
| :--- | :--- | :--- |
| **Input Files** | `.java` source code | `.ts` / `.tsx` source code |
| **Output Target** | JVM Bytecode (`.class` files) | Standard ECMAScript (`.js` files) |
| **Runtime Representation** | Rich type metadata stored in Metaspace (`Class<T>`) | **Zero runtime presence** (100% erased) |
| **Reflection Capability** | `user.getClass().getDeclaredFields()` | Impossible natively (must use manual schemas like Zod) |
| **Emit on Error** | Hard stop; aborts bytecode emission | Permissive by default; requires `noEmitOnError: true` |
| **Downleveling** | Bytecode compatibility (`--release`) | AST transpilation (e.g. ES2022 syntax down to ES5) |
| **Type Checking Mode** | Mandatory during compilation | Can run purely in memory via `tsc --noEmit` |
| **Consumer Headers** | Bytecode constant pool inside `.class` | Standalone `.d.ts` declaration files |

---

## 09. Module Checkpoints: Interactive Logical Verification

Test your understanding of the compilation pipeline, compiler flags, and type erasure mechanics. Unfold each drawer to verify the logical proof and compiler deduction.

:::solution{title="Question 1: 'node hello.ts' vs 'tsc && node hello.js' vs Modern Runtimes"}
**Scenario:**
A developer attempts to run `node src/hello.ts` directly on standard Node.js (version 18 or 20) and receives a `SyntaxError: Unexpected token ':'`.
Another developer says: "In Node.js 22+ with `--experimental-strip-types`, or with tools like `tsx` or `bun`, I can execute `.ts` files directly without running `tsc`."
What is the architectural difference between running `tsc` versus using a runtime that strips types on the fly?

**Logical Answer & Proof:**
1. **Standard Node.js Engine (V8):**
   V8 is an ECMAScript engine. Type annotations like `: string` or `interface User` are not valid JavaScript syntax. Passing raw TypeScript to an engine that does not strip types causes an immediate parse-time `SyntaxError`.
2. **Type Stripping Runtimes (`tsx`, `ts-node`, Bun, Node 22):**
   Runtimes like `tsx` or Node 22 (`--experimental-strip-types`) use lightning-fast native parsers (like esbuild or SWC written in Go/Rust) to strip type annotations out of the AST in memory before feeding the byte buffer to V8.
3. **The Critical Distinction: Execution vs Type Checking:**
   Tools that strip types on the fly **DO NOT check your types!** If you pass a number to a string parameter in `tsx`, the code will still run and possibly crash at runtime. `tsc` is the **only tool that performs deep semantic type analysis**.
4. **Production Standard:** Developers use `tsx` or Vite for instant local development feedback, but **always run `tsc --noEmit` in CI/CD** to guarantee static type correctness before merging.
:::

:::solution{title="Question 2: Why Does 'tsc' Emit JavaScript with Errors by Default?"}
**Scenario:**
In Java, if you have a single syntax or type error, `javac` unconditionally halts and emits zero `.class` files.
Why did the TypeScript designers make `tsc` emit `.js` files even when type errors exist (unless `noEmitOnError: true` is explicitly configured)?

**Logical Answer & Proof:**
1. **The JavaScript Migration Philosophy:**
   TypeScript was designed to facilitate the migration of massive, legacy, multi-million-line JavaScript codebases.
2. **Incremental Adoption:**
   If a team converts an existing 100,000-line JavaScript project to TypeScript, turning on `tsc` might surface 2,000 type errors on Day 1. If `tsc` refused to emit code on errors, the team would be completely blocked from running or testing their application until all 2,000 errors were fixed.
3. **Valid JavaScript Semantics:**
   Because TypeScript is a syntactic superset of JavaScript, code with type errors may still run perfectly fine at runtime (e.g. JavaScript's dynamic coercion). Emitting code despite type errors allows developers to run their app while progressively fixing types over sprints.
4. **The Enterprise Remedy:** For greenfield projects and backend developers accustomed to strict compiler guarantees, setting `"noEmitOnError": true` enforces standard Java-like compilation hygiene.
:::

:::solution{title="Question 3: Runtime Polymorphism vs. Compile-Time Erasure"}
**Scenario:**
In Java, you can implement polymorphic behavior at runtime using `instanceof`:
```java
if (obj instanceof Customer) {
    Customer c = (Customer) obj;
}
```
Why does `if (obj instanceof User)` fail to compile in TypeScript when `User` is an interface or type alias?

**Logical Answer & Proof:**
1. **The 'instanceof' Runtime Mechanism:**
   In JavaScript, `a instanceof B` is a runtime operator that walks the prototype chain of object `a` to check if `B.prototype` exists anywhere in that chain:
   `Object.getPrototypeOf(a) === B.prototype`
2. **Physical Erasure of Interfaces:**
   As demonstrated in our diff, `interface User` exists solely in the compiler's memory. It emits **zero bytes of JavaScript**. There is no `User` constructor function, and no `User.prototype` object in browser memory.
3. **Compiler Error TS2693:**
   Executing `instanceof User` at runtime would cause a fatal `ReferenceError: User is not defined`. The compiler catches this and reports:
   `error TS2693: 'User' only refers to a type, but is being used as a value here.`
4. **The TypeScript Solution:**
   To check types at runtime, you must check actual runtime values:
   - Check property existence: `if ("role" in obj)`
   - Check primitive types: `if (typeof obj === "string")`
   - Use a **Discriminated Union** with a shared literal tag: `if (obj.kind === "customer")`
:::

---

## 10. Module 0 Conclusion & Transition to Module 1

**Congratulations! You have completed Module 0: Orientation (From Java to TypeScript).**

In this foundational module, you mastered:
- **Lesson 0.1:** How to navigate and absorb this first-principles curriculum.
- **Lesson 0.2:** The mechanics of static type checking and runtime type erasure.
- **Lesson 0.3:** Structural shape typing vs Java's nominal class hierarchy.
- **Lesson 0.4:** Types as mathematical sets of allowable runtime values and union semantics.
- **Lesson 0.5:** Rapid synthesis of type inference, interfaces, and generic call-site deduction.
- **Lesson 0.6:** Modular free functions, closure state, and why React abandoned classes.
- **Lesson 0.7 (This Lab):** Initializing `tsc`, configuring `tsconfig.json`, and witnessing physical type erasure in the terminal.

### What Lies Ahead in Module 1: Core Types & Everyday Types
Now that you understand the rules of the game and how the compiler operates, we dive into the day-to-day vocabulary used in every production TypeScript and React file:
- Primitives (`string`, `number`, `boolean`) and specialized types (`any`, `unknown`, `never`, `void`).
- Typed arrays, immutable tuples, and readonly modifier mechanics.
- Type annotations vs inference engines: why writing fewer annotations makes your code cleaner.
- The `strictNullChecks` invariant: handling `null` and `undefined` safely without `NullPointerException`.

