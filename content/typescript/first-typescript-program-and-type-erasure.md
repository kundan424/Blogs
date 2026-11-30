---
title: "Your First TypeScript Program: No Main Method, Top-Level Code & Type Erasure"
slug: first-typescript-program-and-type-erasure
subject: typescript
abstract: Contrast Java's mandatory class-and-main setup with TypeScript's top-level files, run your first TypeScript program using tsc and tsx, and look inside the generated JavaScript to see type erasure firsthand.
tags:
  - typescript
  - type-erasure
  - tsc
  - java-comparison
  - react
published: true
publishDate: Nov 30, 2026
updatedDate: Nov 30, 2026
readTime: 09m read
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
  lesson: "1.2"
---

# Your First TypeScript Program: No Main Method, Top-Level Code & Type Erasure

In [Lesson 1.1](/notes/why-typescript-for-java-developers), we met our `User` example and saw how TypeScript catches typos, missing arguments, and forgotten `()` before your code ever runs.

Now let us actually write a complete TypeScript file, run it on your machine, and inspect the JavaScript that comes out the other side.

---

## 01. No Class Wrapper, No `main()` Method

If you want to format and print a greeting for `Aarav` in Java, you first have to wrap everything inside a `class` whose name matches the file name, and write `public static void main(String[] args)`:

```java title="GreetingApp.java"
public class GreetingApp {
    public static String formatUser(String name, String role) {
        return name + " [" + role.toUpperCase() + "]";
    }

    public static void main(String[] args) {
        String label = formatUser("Aarav", "member");
        System.out.println(label);
    }
}
```

Now look at the exact same program in TypeScript:

```typescript title="greeting.ts"
function formatUser(name: string, role: string): string {
  return `${name} [${role.toUpperCase()}]`;
}

const label = formatUser("Aarav", "member");
console.log(label);
```

Notice three big differences right away:

1. **No `class` needed:** Functions like `formatUser` can sit right at the top of the file.
2. **No `main()` method needed:** Any lines outside a function simply run from top to bottom when the file executes.
3. **Any file name works:** Unlike Java (where `public class GreetingApp` forces the file name `GreetingApp.java`), you can name this file `greeting.ts`, `user-helper.ts`, or `hello.ts`.

On the flip side, `{}` curly braces for blocks and `;` semicolons at the end of lines will feel very familiar from Java. (Semicolons are actually optional in JavaScript/TypeScript, though most teams keep them for clarity.)

:::callout{type="tip" title="How This Connects to React"}
In Java, you might be used to putting every helper inside a class like `UserFormatter`. In TypeScript and React, standalone functions are normal. Almost every React component you write will be a plain function like `formatUser` above—taking inputs and returning UI—with no `class` around it.
:::

---

## 02. Why `node greeting.ts` Fails (and How to Run It)

Suppose you save `greeting.ts` and try running it with standard Node.js (such as Node 18 or 20):

```bash
node greeting.ts
```

Node stops right away with:

```text
SyntaxError: Unexpected token ':'
```

Why? Because `: string` in `formatUser(name: string, role: string): string` is TypeScript syntax, not JavaScript syntax. Standard JavaScript engines (browsers and Node.js) do not understand `: string` or `interface User`.

So running TypeScript always involves two steps:
1. **Check the types** (make sure `formatUser` receives strings, not numbers).
2. **Strip the types away** so the runtime gets plain JavaScript.

### Option A: Compile with `tsc`, then run with `node`

Create a quick practice folder, install TypeScript locally, and run the TypeScript compiler (`tsc`):

```bash
mkdir ts-practice
cd ts-practice
npm init -y
npm install -D typescript
npx tsc greeting.ts
```

Look in your folder: `tsc` created a new file called `greeting.js`. Now run *that* file:

```bash
node greeting.js
# Output: Aarav [MEMBER]
```

### Option B: Run directly in development (`tsx` or Vite)

During daily coding, running `npx tsc` and then `node` every time feels slow. Tools like `tsx` (for Node scripts) and **Vite** (for React apps) strip out types on the fly in memory so you can run `.ts` files in one step:

```bash
npx tsx greeting.ts
```

**Watch out for one big trap here!** Fast runners like `tsx` and Vite **only strip types—they do NOT check them**. If you accidentally call `formatUser(42, "member")`, `npx tsx greeting.ts` will still run it without checking the types! That is why React + TypeScript projects still run `tsc --noEmit` in their build script (`tsc && vite build`) to catch every type error before shipping.

---

## 03. Behind the Scenes: Watching Type Erasure Happen

Let us bring back our `User` interface from [Lesson 1.1](/notes/why-typescript-for-java-developers) and compile it with `tsc` to see what actually happens to your types.

Here is our TypeScript source file:

```typescript title="user-badge.ts"
type UserRole = "admin" | "member";

interface User {
  name: string;
  role: UserRole;
}

function formatBadge(user: User): string {
  return `[${user.role.toUpperCase()}] ${user.name}`;
}

const currentUser: User = {
  name: "Aarav",
  role: "member",
};

console.log(formatBadge(currentUser));
```

Run `npx tsc user-badge.ts --target es2022` and open the generated `user-badge.js`:

```javascript title="user-badge.js (generated by tsc)"
function formatBadge(user) {
    return `[${user.role.toUpperCase()}] ${user.name}`;
}
const currentUser = {
    name: "Aarav",
    role: "member",
};
console.log(formatBadge(currentUser));
```

Look closely at what vanished:
- `type UserRole = ...` — **gone.**
- `interface User { ... }` — **gone.**
- `(user: User): string` — became `(user)`.
- `const currentUser: User = ...` — became `const currentUser = ...`.

In the [TypeScript Handbook ("The Basics")](https://www.typescriptlang.org/docs/handbook/2/the-basics.html#erased-types), this is called **type erasure**—all type syntax is completely removed when turning TypeScript into JavaScript.

In Java, *generic* types like `<String>` in `List<String>` are erased, but `class User` and interfaces still exist in `.class` bytecode at runtime (which is why Java reflection and `x instanceof User` work). In TypeScript, **every interface and type alias disappears 100%**.

### Two Practical Effects of Type Erasure

1. **Zero size or speed cost at runtime:** You can write 200 interfaces in a React app and they add **0 bytes** to the JavaScript sent to the browser.
2. **You cannot use `instanceof` on an `interface`:**
   In Java, `if (obj instanceof User)` works even if `User` is an interface. In TypeScript, try writing `if (obj instanceof User)` and `tsc` gives an error:
   `'User' only refers to a type, but is being used as a value here.`
   That makes total sense once you know types are erased—when JavaScript runs, there is no `User` left in memory to check against! (In Chapter 4, you will see how TypeScript checks real object properties instead.)

---

## 04. Type World vs. Value World

Because types vanish before your code runs, it helps to picture every TypeScript file as having two layers:

```text
  Type World (stripped out by tsc)       Value World (kept in .js and runs)
  ────────────────────────────────       ──────────────────────────────────
  type UserRole = "admin" | "member";    const roles = ["admin", "member"];
  interface User { name: string; }       function formatBadge(user) { ... }
  : User                                 const currentUser = { ... };
  : string                               class Account { ... }
```

Look at `class Account` on the bottom right: just like in Java, a `class` exists in **both** worlds!
- In the **Type World**, `Account` describes the shape of an account object.
- In the **Value World**, `class Account` stays in the generated `.js` file as real JavaScript, so `new Account()` and `x instanceof Account` work while running.

Meanwhile, `interface` and `type` exist **only** in the Type World.

Here is how that same split looks in the React component from Lesson 1.1:

```tsx title="UserGreeting.tsx"
// Type World: disappears completely in the browser
interface UserGreetingProps {
  name: string;
  role: UserRole;
}

// Value World: runs in the browser to render UI
export function UserGreeting({ name, role }: UserGreetingProps) {
  return (
    <p>
      Welcome, {name} ({role})
    </p>
  );
}
```

---

## 05. One `tsc` Habit That Surprises Java Developers

Before we finish, try one quick experiment. Change `currentUser` or call `formatBadge` with a broken value:

```typescript title="broken.ts"
function greet(name: string): string {
  return `Hello, ${name}!`;
}

console.log(greet(42)); // Error: 42 is a number, not a string
```

Run `npx tsc broken.ts`.

`tsc` prints an error:
`error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`

Now look at your folder. **Wait—`tsc` STILL generated `broken.js`!**

In Java, if `javac` sees even one type error, it refuses to build a `.class` file. Why did `tsc` still write `broken.js`?

Because TypeScript was built so teams with huge JavaScript codebases could rename `.js` files to `.ts` and fix type errors bit by bit without halting their app every day.

If you want `javac`-style strictness—where errors block output files—you turn on [`noEmitOnError: true`](https://www.typescriptlang.org/tsconfig/#noEmitOnError) in `tsconfig.json` (we will set up `tsconfig.json` together in Lesson 1.4).

---

## 06. Think About It: Check Your Understanding

Pause and think through these questions before clicking to reveal the answers.

:::solution{title="Question 1: Does top-level line order matter in TypeScript?"}
**Try predicting what happens in Snippet A vs. Snippet B:**
In Java, methods inside a class can call each other no matter which one is written higher in the file. What about these two TypeScript snippets?

```typescript
// Snippet A
console.log(greet("Aarav"));
function greet(name: string) {
  return `Hello, ${name}`;
}

// Snippet B
console.log(sayHi("Aarav"));
const sayHi = (name: string) => `Hi, ${name}`;
```

Why does Snippet A work, while Snippet B fails?

**Answer:**
Top-level JavaScript/TypeScript runs line by line from top to bottom—with one classic twist:
- **Snippet A works** because classic `function greet(...)` declarations are prepared by JavaScript before line 1 begins running (often called *hoisting*).
- **Snippet B fails** because `sayHi` is a `const` variable holding an arrow function. Until execution reaches line 2, `sayHi` has not been created yet, so TypeScript flags `Block-scoped variable 'sayHi' used before its declaration` and JavaScript throws a `ReferenceError` at runtime.
:::

:::solution{title="Question 2: Why can't you check an interface inside an if-statement?"}
**Scenario:**
A Java developer writes:

```typescript
interface User {
  name: string;
}

function check(val: unknown) {
  if (User) {
    console.log("User type exists!");
  }
}
```

What error will `tsc` give here, and why?

**Answer:**
`tsc` fails with:
`error TS2693: 'User' only refers to a type, but is being used as a value here.`

Because `interface User` only lives in the Type World and gets erased when JavaScript is generated, `if (User)` would ask JavaScript to check a variable that does not exist in memory! To test something inside `if (...)`, you need a real runtime value (a variable, a `class`, or a property check like `"name" in val`).
:::

:::solution{title="Question 3: Your teammate ran 'npx tsx' on broken code and it worked—why?"}
**Scenario:**
Your teammate writes `greet(99)` where `greet` expects `name: string`. They run `npx tsx greeting.ts`, see `Hello, 99!`, and say, *"See? No TypeScript errors!"*

What did they miss?

**Answer:**
They confused **stripping types** with **checking types**:
- `tsx` (and Vite during dev) only strips `: string` away so Node/browsers can run the file fast—it never checks whether `99` matches `string`.
- Only `tsc` (or your editor's TypeScript checker) verifies the types.
- `greet(99)` only "worked" by luck because `` `Hello, ${99}!` `` turned `99` into `"99"`. If `greet` had called `name.toUpperCase()`, it would have crashed at runtime. Always run `tsc --noEmit` to verify types.
:::

---

## 07. References & Official Docs

- [TypeScript Handbook — The Basics (Erased Types & `tsc`)](https://www.typescriptlang.org/docs/handbook/2/the-basics.html)
- [TSConfig Reference — `noEmitOnError`](https://www.typescriptlang.org/tsconfig/#noEmitOnError)
- [MDN Web Docs — JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

---

## 08. Summary & Next Step

- TypeScript files run top-level code directly—no `class` wrapper or `public static void main` required.
- `tsc` checks your types and then **erases** all `type`, `interface`, and `: type` annotations to produce clean `.js`.
- Interfaces exist only in the **Type World** (zero bytes at runtime, cannot be used with `instanceof`), while `class` exists in both the Type World and Value World.
- `tsc` emits `.js` even on errors by default unless you set `noEmitOnError: true`.

In **Lesson 1.3**, we keep working with our `User` type and tackle the biggest surprise waiting for Java developers: **Structural Typing**—why two unrelated TypeScript classes with identical fields can be assigned to each other without `implements`.
