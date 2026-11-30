---
title: "Setting Up the Compiler: tsconfig.json & Strict Mode"
slug: configuring-tsconfig-and-strict-mode
subject: typescript
abstract: Map Java build settings from pom.xml and javac to tsconfig.json, learn what strict mode, noImplicitAny, strictNullChecks, and noUncheckedIndexedAccess catch, and compare Node vs. React Vite configurations.
tags:
  - typescript
  - tsconfig
  - strict-mode
  - tooling
  - react
published: true
publishDate: Nov 30, 2026
updatedDate: Nov 30, 2026
readTime: 10m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: typescript
  name: "TypeScript for Java Programmers"
  module: "ts-mod-01"
  moduleName: "Introduction & Mental Model (Java vs. TypeScript)"
  lesson: "1.4"
---

# Setting Up the Compiler: `tsconfig.json` & Strict Mode

In [Lesson 1.2](/notes/first-typescript-program-and-type-erasure), we ran `npx tsc user-badge.ts` on a single file and noticed a surprise: `tsc` still generated a `.js` file even when our code had a type error. And in [Lesson 1.3](/notes/structural-typing-vs-java-nominal-typing), we saw how TypeScript checks object shapes across your code.

In real projects, you do not pass file names and flags on the command line every time. Just like Java uses `pom.xml` or `build.gradle` to configure `javac`, TypeScript uses a single file in your project root: **`tsconfig.json`**.

Let us open `tsconfig.json`, understand the flags that actually matter, and see how a React project's config differs from a standalone Node project.

---

## 01. Creating `tsconfig.json` (and One CLI Gotcha)

When `tsconfig.json` sits in a folder, running `npx tsc` with **no file arguments** tells TypeScript: *"Read `tsconfig.json` and check the whole project."*

You can generate a starter config anytime with:

```bash
npx tsc --init
```

That generates a heavily commented `tsconfig.json` with dozens of options. Most of them you will never touch. Let us focus on the ~12 options that control 95% of real-world behavior.

:::callout{type="warning" title="Watch Out: Passing a File Name Ignores tsconfig.json"}
If you run `npx tsc src/hello.ts` (naming a specific file), `tsc` **completely ignores `tsconfig.json`** and falls back to loose default settings!

To use your project rules, always run `npx tsc` (or `npx tsc --noEmit`) without listing individual files.
:::

---

## 02. Turning On the Safety Armor: `strict` and Friends

By default—when `tsconfig.json` is missing or empty—TypeScript is intentionally forgiving so old JavaScript codebases can migrate slowly. As a Java developer, that default looseness feels unsettling because bugs slip right past.

You fix this with one master switch: **`"strict": true`**.

Setting `"strict": true` turns on a whole family of strict checks at once (see the [TSConfig Reference for `strict`](https://www.typescriptlang.org/tsconfig/#strict)). Here are the two biggest ones inside `"strict": true`, plus one extra flag every serious project adds alongside it.

### 1. `noImplicitAny` (Stop Silent Holes)

Suppose you write a function in TypeScript and forget to write the parameter type:

```typescript title="implicit-any.ts"
function printUpperName(user) {
  console.log(user.name.toUpperCase());
}
```

If `noImplicitAny` is `false`, TypeScript quietly guesses `user: any`—which turns **off** type checking for `user`, its properties, and whatever `printUpperName` returns. Calling `printUpperName(42)` compiles cleanly and crashes in the browser!

With `noImplicitAny: true` (included in `strict: true`), `tsc` stops you immediately:

```text
error TS7006: Parameter 'user' implicitly has an 'any' type.
```

Think of it like Java refusing to let you leave out parameter types on a method: if you want a variable's type to be `any`, you have to say so explicitly (and usually you should use `unknown` instead, as we will see in Chapter 2).

### 2. `strictNullChecks` (Taming `NullPointerException`)

In Java, Tony Hoare called `null` references his *"billion-dollar mistake."* Every `String` variable in Java could secretly be `null` at runtime, causing `NullPointerException` if you forget `if (name != null)`.

When `strictNullChecks` is `false`, TypeScript acts just like old Java: `null` and `undefined` fit inside `string`, `number`, or `User` without warning!

With `strictNullChecks: true` (also included in `strict: true`), **`null` and `undefined` are separate types**:

```typescript title="strict-nulls.ts"
let userName: string = "Aarav";

// Error: Type 'null' is not assignable to type 'string'.
userName = null;

// If a value CAN be missing, you must say so in the type:
let nickName: string | null = null;

// Error: 'nickName' is possibly 'null'.
console.log(nickName.toUpperCase());

// Safe! Once you check it, TypeScript lets you use .toUpperCase():
if (nickName !== null) {
  console.log(nickName.toUpperCase());
}
```

Notice how `strictNullChecks` forces you to handle missing values *before* the code runs—solving Java's `NullPointerException` problem at compile time!

### 3. `noUncheckedIndexedAccess` (The Hidden Gem Not in `strict`)

Even with `"strict": true`, TypeScript has one sneaky blind spot with arrays and dictionaries:

```typescript title="index-trap.ts"
const names = ["Aarav", "Meera"];
const third = names[2]; // Index 2 does NOT exist!

// With only strict: true, TypeScript thinks `third` is `string`!
console.log(third.toUpperCase()); // Compiles fine -> CRASHES at runtime: Cannot read properties of undefined!
```

Why? Because by default, TypeScript assumes `names[anyNumber]` always gives a `string`.

Adding **`"noUncheckedIndexedAccess": true`** fixes that. Now `names[2]` has type `string | undefined`, forcing you to check `if (third)` or use `third?.toUpperCase()` before reading methods on it! (Just like Java's `Map.get(key)` returning `null`, except TypeScript makes you check it!)

---

## 03. Controlling What JavaScript Comes Out

Once your types pass checking, the next group of settings controls **what JS syntax** `tsc` emits and **which global APIs** TypeScript knows about.

### `target` (How Modern Should Output JS Be?)

JavaScript adds new features every year (ES2020, ES2022, ES2024). The `"target"` setting tells `tsc` which version of JavaScript your target browser or Node runtime understands.

For example, look at template strings and optional chaining:

```typescript title="modern.ts"
const city = user?.address?.city ?? "Unknown";
```

- With `"target": "ES2022"`, modern Chrome, Safari, and Node run `?.` and `??` natively, so `tsc` keeps that line clean and short.
- With `"target": "ES5"` (for ancient browsers), `tsc` rewrites `?.` and `??` into older `if/else` checks—a process called **downleveling**.

Today, `"target": "ES2022"` (or `"ES2020"`) is a great default for modern apps.

### `lib` (Which Built-in APIs Exist?)

If you write `document.getElementById("root")` in a React app, where does TypeScript learn that `document` exists and returns `HTMLElement | null`?

From **`"lib"`**!
- A **Node backend** config uses `"lib": ["ES2022"]` — no `document` or `window`, because servers do not have a browser DOM! If someone tries to use `window.alert()` on the backend, `tsc` catches the mistake.
- A **React frontend** config uses `"lib": ["ES2022", "DOM", "DOM.Iterable"]` — unlocking browser types like `window`, `document`, `fetch`, and `HTMLElement`.

### `module` and `moduleResolution`

Java organizes files with `package` and `import com.app.User;`. JavaScript uses **ES Modules** (`import { User } from "./user"`).
- In **Node.js** projects, `"module": "NodeNext"` and `"moduleResolution": "NodeNext"` match Node's real module rules.
- In **React + Vite** projects, Vite bundles your files for the browser, so `"module": "ESNext"` and `"moduleResolution": "bundler"` tell TypeScript to match Vite's behavior.

---

## 04. Checking vs. Building: `noEmitOnError` vs. `noEmit`

This distinction clears up a ton of confusion when moving from backend Java to React:

| Flag | What It Does | Best For |
| :--- | :--- | :--- |
| `"noEmitOnError": true` | Stops `tsc` from writing `.js` files if there is **any** type error (just like `javac`). | Node scripts or libraries compiled directly by `tsc`. |
| `"noEmit": true` | Tells `tsc` to **never** write `.js` files—use `tsc` strictly as a type checker! | **React + Vite / Next.js**, where Vite/esbuild handles building and bundling. |
| `"skipLibCheck": true` | Skips re-checking `.d.ts` files inside `node_modules` for faster builds. | Almost every project (avoids third-party library conflicts). |
| `"jsx": "react-jsx"` | Allows `.tsx` files and uses React's modern JSX transform (no `import React` needed in every file). | All modern React 17+ / 18+ / 19 apps. |

Remember from Lesson 1.2: in a Vite + React project, `package.json` runs `"build": "tsc && vite build"` (or `tsc -b && vite build`). Because `tsconfig.json` has `"noEmit": true`, `tsc` checks every `.ts` and `.tsx` file in memory first; if there are zero errors, `vite build` bundles the fast browser JavaScript.

---

## 05. Two Real-World `tsconfig.json` Blueprints

Compare these two complete configs side by side. Notice how small and clear they really are:

### Blueprint A: Standalone Node / TypeScript Project (`tsc` emits `dist/`)

```json title="tsconfig.json (Node / Library)"
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "rootDir": "./src",
    "outDir": "./dist",

    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmitOnError": true,

    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}
```

### Blueprint B: React + Vite App (`tsc` checks types; Vite builds)

```json title="tsconfig.json (React + Vite)"
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "isolatedModules": true,

    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}
```

*(Note: Newer Vite templates sometimes split this into `tsconfig.app.json` for your `src/` React code and `tsconfig.node.json` for `vite.config.ts`—keeping browser `DOM` types separate from Node config types. When that happens, `"build": "tsc -b && vite build"` builds/checks both together.)*

---

## 06. Think About It: Check Your Understanding

Test yourself on these four compiler scenarios before revealing each answer.

:::solution{title="Question 1: Why did 'npx tsc app.ts' allow null even though strict: true is in tsconfig.json?"}
**Scenario:**
You carefully set `"strict": true` inside `tsconfig.json`. Then you test one file by running:

```bash
npx tsc src/app.ts
```

Inside `src/app.ts`, `let name: string = null;` compiles without complaint! Why?

**Answer:**
Because passing a file name (`src/app.ts`) on the command line tells `tsc` to **ignore `tsconfig.json`**!

Without `tsconfig.json`, `tsc` runs with `"strict": false` and `"strictNullChecks": false`, allowing `null` inside `string`. Always run `npx tsc` (or `npx tsc --noEmit`) with **no file paths** so it reads your `tsconfig.json`.
:::

:::solution{title="Question 2: Why did document.getElementById('root') fail to compile in a fresh project?"}
**Scenario:**
You copy Blueprint A (the Node config) into a browser script and write:

```typescript
const root = document.getElementById("root");
```

`tsc` reports: `Cannot find name 'document'.` What single line in `tsconfig.json` fixes this, and why?

**Answer:**
Blueprint A sets `"lib": ["ES2022"]`, which only includes core JavaScript features (`Array`, `Map`, `Promise`), **not** browser APIs.

Changing it to `"lib": ["ES2022", "DOM", "DOM.Iterable"]` loads TypeScript's built-in browser type declarations (`document`, `window`, `HTMLElement`, `fetch`), and the error disappears immediately.
:::

:::solution{title="Question 3: You turned on strict: true—why did arr[10].toUpperCase() still crash at runtime?"}
**The Code:**
```typescript
const roles = ["admin", "member"];
const selected = roles[10];
console.log(selected.toUpperCase());
```

Why did `"strict": true` allow this to compile, and what flag stops it?

**Answer:**
Even with `"strict": true`, TypeScript's default array/dictionary indexing assumes `roles[10]` returns `string` rather than `string | undefined` (for historical convenience in loops).

At runtime, `roles[10]` is `undefined`, so `undefined.toUpperCase()` throws a `TypeError`! Turning on **`"noUncheckedIndexedAccess": true`** changes the inferred type of `roles[10]` to `string | undefined`, forcing you to check `if (selected)` or use `selected?.toUpperCase()` first.
:::

:::solution{title="Question 4: Why do React + Vite projects use noEmit: true instead of noEmitOnError: true?"}
**Think about the build pipeline:**
Look at `"build": "tsc && vite build"` in a React app's `package.json`. Why does Vite's `tsconfig.json` set `"noEmit": true`?

**Answer:**
In a React + Vite project, **Vite** (using `esbuild` / Rollup) is responsible for stripping types, bundling CSS/images, and creating optimized browser files in `dist/`.

If `tsc` also wrote `.js` files next to your `.ts` files, you would clutter `src/` with duplicate JavaScript files. Setting `"noEmit": true` makes `tsc` act purely as a type verifier: if `tsc` fails, `&&` stops the command before `vite build` even starts; if `tsc` passes, `vite build` outputs the final production bundle cleanly.
:::

---

## 07. References & Official Docs

- [TypeScript Handbook — What is a `tsconfig.json`](https://www.typescriptlang.org/docs/handbook/tsconfig-json.html)
- [TSConfig Reference — Complete Compiler Options](https://www.typescriptlang.org/tsconfig)
- [React Official Docs — Using TypeScript (Setup & Config)](https://react.dev/learn/typescript)

---

## 08. Chapter 1 Wrap-Up & What Comes Next

You have completed **Chapter 1: Introduction & Mental Model**! Look at what you already have under your belt:
1. **Why TypeScript exists:** catching silent JavaScript mistakes before your code runs.
2. **How TypeScript runs:** top-level files without `main()`, type erasure into plain `.js`, and Type World vs. Value World.
3. **How types match:** structural shape checking vs. Java's nominal names, inline excess property checks, and branded IDs.
4. **How `tsconfig.json` works:** `strict`, `noUncheckedIndexedAccess`, `lib`, `noEmitOnError`, and `noEmit` for React + Vite.

In **Chapter 2 (Variables, Basic Types & Null Safety)**, we start writing everyday TypeScript code—starting in **Lesson 2.1** with `const`, `let`, why `var` is gone, and why Java developers often write *too many* type annotations when TypeScript can infer them cleanly.
