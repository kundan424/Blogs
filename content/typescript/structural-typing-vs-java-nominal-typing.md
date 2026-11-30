---
title: "Structural Typing vs. Java’s Nominal Typing"
slug: structural-typing-vs-java-nominal-typing
subject: typescript
abstract: Learn why TypeScript checks the shape of an object instead of its class name, why extra properties work in variables but fail in inline literals, and how to use branded types when you want Java-like ID safety.
tags:
  - typescript
  - structural-typing
  - type-system
  - java-comparison
  - react
published: true
publishDate: Nov 30, 2026
updatedDate: Nov 30, 2026
readTime: 11m read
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
  lesson: "1.3"
---

# Structural Typing vs. Java’s Nominal Typing

In [Lesson 1.2](/notes/first-typescript-program-and-type-erasure), we saw something surprising: TypeScript erases all `interface` and `type` names before your code ever runs.

Now pause and think about what that means. If `interface User` does not even exist at runtime, **how does TypeScript decide when one type is allowed in place of another?**

In Java, compatibility is all about **names** and **family trees**. In TypeScript, compatibility is all about **shape**.

This single difference confuses Java developers more than almost anything else in TypeScript. Once it clicks, though, everything from React props to mocking tests becomes much simpler.

---

## 01. Birth Certificates vs. Luggage Sizers

To feel the difference right away, use this simple mental picture:

- **Java uses Nominal Typing ("Check the birth certificate"):**
  Compatibility depends on explicit names (`nominal` comes from the Latin word for "name"). Even if two Java classes have the exact same fields and methods, Java treats them as strangers unless one explicitly says `extends` or `implements`.
- **TypeScript uses Structural Typing ("Check the luggage sizer"):**
  At an airport gate, the airline does not care what brand your suitcase is. If it fits inside the metal frame, it gets on the plane. In TypeScript, if an object has all the fields and methods a type asks for, it fits—no `implements` keyword needed.

Look at this famous example from the [TypeScript Handbook (TypeScript in 5 Minutes)](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) and [Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html):

```java title="JavaNominal.java"
class Car {
    public void drive() {
        System.out.println("Driving down the road.");
    }
}

class Golfer {
    public void drive() {
        System.out.println("Hitting the golf ball!");
    }
}

// In Java:
// Car myRide = new Golfer(); // Compile error: Golfer cannot be converted to Car!
```

Now look at the exact same classes in TypeScript:

```typescript title="car-golfer.ts"
class Car {
  drive(): void {
    console.log("Driving down the road.");
  }
}

class Golfer {
  drive(): void {
    console.log("Hitting the golf ball!");
  }
}

// Wait—does this compile in TypeScript?
const myRide: Car = new Golfer();
myRide.drive(); // Output: "Hitting the golf ball!"
```

In Java, that line makes zero sense. A golfer is not a car!

In TypeScript, **it compiles with zero errors.** Why? Because TypeScript asks:
1. What does `Car` need? A `drive()` method taking zero arguments and returning `void`.
2. What does `Golfer` have? A `drive()` method taking zero arguments and returning `void`.
3. Does `Golfer` fit inside `Car`'s shape? **Yes!**

The same rule works with our `User` interface from Lessons 1.1 and 1.2:

```typescript title="user-shape.ts"
interface User {
  name: string;
  role: string;
}

interface TeamMember {
  name: string;
  role: string;
}

function formatBadge(user: User): string {
  return `[${user.role.toUpperCase()}] ${user.name}`;
}

const member: TeamMember = { name: "Aarav", role: "member" };

// Totally valid! Even though member is typed as TeamMember, not User.
console.log(formatBadge(member));
```

Even though `User` and `TeamMember` have different names and never mention each other, TypeScript sees `{ name: string; role: string }` in both places and treats them as interchangeable.

---

## 02. Why TypeScript Was Built This Way (Especially for React)

You might wonder: *isn't Java's name-based system cleaner?*

Java's approach works great when every object comes from a `new ClassName(...)` call. Inside the JVM, fixed class names also let Java build fast method lookup tables (vtables).

JavaScript works completely differently:
- Plain objects are created inline everywhere as `{ name: "Aarav", role: "member" }` without any `new` or `class`.
- JSON from a REST API arrives as raw plain objects, not instances of a Java class.
- In React, every component call passes a fresh object of props: `<UserGreeting name="Aarav" role="member" />`.

If TypeScript had forced Java's name-based typing onto JavaScript, you could not pass a plain `{ name: "Aarav", role: "member" }` object or decoded JSON into a function expecting `User` without wrapping it in a class constructor first. Structural typing lets TypeScript stay lightweight and natural on top of real JavaScript.

---

## 03. Going Deeper: Extra Properties and Nested Shapes

Structural typing does not just check *exact* matches. It follows a clear rule:

> **An object with MORE properties can always fill in for a type asking for FEWER properties.**

In type theory, this is called **width subtyping**. Look at why it is completely safe:

```typescript title="extra-fields.ts"
interface BasicUser {
  name: string;
  role: string;
}

interface AdminAccount {
  id: number;
  name: string;
  role: string;
  permissions: string[];
}

function showWelcome(user: BasicUser) {
  console.log(`Welcome, ${user.name} (${user.role})`);
}

const admin: AdminAccount = {
  id: 101,
  name: "Meera",
  role: "admin",
  permissions: ["read", "write", "delete"],
};

// Works! AdminAccount has everything BasicUser needs, plus extra fields.
showWelcome(admin);
```

Think about what `showWelcome` can do with `user`. Its parameter type is `BasicUser`, so inside `showWelcome` you are only allowed to read `user.name` and `user.role`. Having extra fields (`id`, `permissions`) sitting on the object in memory cannot break anything inside `showWelcome`.

On the other hand, **missing** a required field fails right away:

```typescript title="missing-field.ts"
const guest = { name: "Kabir" };

// Error: Property 'role' is missing in type '{ name: string; }'
// but required in type 'BasicUser'.
showWelcome(guest);
```

### Nested Objects Are Checked All the Way Down

What if `User` holds another object inside it, like `address`? TypeScript checks inner objects by shape too, recursively down every level:

```typescript title="nested-shape.ts"
interface UserProfile {
  name: string;
  address: {
    city: string;
  };
}

const fullRecord = {
  name: "Aarav",
  age: 26, // extra outer field
  address: {
    city: "Bengaluru",
    pinCode: "560001", // extra inner field
  },
};

// Valid! Both outer and inner shapes have everything UserProfile requires.
const profile: UserProfile = fullRecord;
```

---

## 04. The Trap That Surprises Everyone: Inline Object Literals

Hold on—if extra properties are allowed, why does TypeScript reject **Case A** below while happily accepting **Case B**?

Look closely at both snippets:

```typescript title="excess-property-check.ts"
interface UserOptions {
  name: string;
  isActive?: boolean; // Optional property (covered in Chapter 2 & 3)
}

function updateUser(options: UserOptions) {
  console.log("Updating:", options.name);
}

// CASE A: Inline object literal passed directly
updateUser({
  name: "Aarav",
  isActiv: true, // Typo! Notice missing 'e'
});
// Error: Object literal may only specify known properties,
// and 'isActiv' does not exist in type 'UserOptions'. Did you mean to write 'isActive'?

// CASE B: Saved in a variable first, then passed
const draftOptions = {
  name: "Aarav",
  isActiv: true,
};

updateUser(draftOptions); // Compiles with ZERO errors!
```

Wait a second! `draftOptions` has the exact same fields as the inline object in Case A. Why did Case A fail while Case B passed?

**Here is the reason:**
TypeScript turns on an extra guard called **Excess Property Checking** whenever you write a **brand-new object literal `{ ... }` directly** into a typed variable or function call.

Think about why that guard exists:
1. In Case A, nobody writes `{ name: "Aarav", isActiv: true }` inline and expects `isActiv` to be silently ignored—99% of the time, it is a spelling mistake! Without this check, TypeScript's "extra properties are fine" rule would silently ignore `isActiv`, and your user would never become active.
2. In Case B, `draftOptions` already exists as its own variable that might also be used by other functions expecting other fields. So TypeScript falls back to normal structural checking: does `draftOptions` have `name: string`? Yes. Done!

:::callout{type="tip" title="How This Saves You in React JSX"}
Every time you write JSX like `<Button label="Save" onClik={handleSave} />`, React turns those props into a **fresh inline object literal** `{ label: "Save", onClik: handleSave }`.

Because of excess property checking, TypeScript catches `onClik` (missing `c`) immediately—even if `onClick` was an optional prop!
:::

---

## 05. Two Subtle Edge Cases to Know

Structural typing creates two quirky behaviors that rarely exist in Java. Knowing them now will save you head-scratching later.

### 1. The Empty Type `{}` Accepts Almost Everything

In Java, an empty marker interface (`interface Tag {}`) only matches classes that explicitly write `implements Tag`.

In TypeScript, what matches `interface Empty {}` (or `{}`)?

```typescript title="empty-type.ts"
function inspect(item: {}) {
  console.log(item);
}

inspect({ name: "Aarav" }); // OK
inspect("hello");           // OK!
inspect(42);                // OK!
inspect(true);              // OK!

inspect(null);              // Error!
inspect(undefined);         // Error!
```

Wait—why did `"hello"` and `42` pass for `{}`?!
Because structurally, `{}` means *"a value that has at least 0 required properties."* In JavaScript, strings, numbers, and booleans all have wrapper methods (like `"hello".length`), and **every value except `null` and `undefined`** satisfies having zero required properties!

**Rule of thumb:** Never use `{}` when you mean "any object with keys." Use `Record<string, unknown>` (or a specific interface) instead.

### 2. Private Class Fields Break Structural Matching

Remember our `Car` vs. `Golfer` example from Section 01? Try adding one `private` field to `Car`:

```typescript title="private-breaks-structural.ts"
class Car {
  private vin = "VIN-001";
  drive() {
    console.log("Driving", this.vin);
  }
}

class Golfer {
  private vin = "GOLF-001";
  drive() {
    console.log("Swinging", this.vin);
  }
}

// Error: Type 'Golfer' is not assignable to type 'Car'.
// Types have separate declarations of a private property 'vin'.
const myRide: Car = new Golfer();
```

As soon as a class has a `private` or `protected` member, TypeScript checks that both values come from the **exact same class declaration**—just like Java! We will dig much deeper into classes and `private` vs `#private` in **Chapter 6**.

---

## 06. Getting Java's Name Safety When You Need It: Branded Types

Sometimes structural typing is *too* permissive. Look at a real bug from backend and React apps:

```typescript title="swapped-ids.ts"
function assignTask(userId: string, taskId: string) {
  console.log(`Assigning task ${taskId} to user ${userId}`);
}

const currentUserId = "usr_101";
const selectedTaskId = "tsk_999";

// Oops! The arguments are backwards, but both are strings!
assignTask(selectedTaskId, currentUserId); // Compiles with zero warnings!
```

In Java, you might wrap these in `record UserId(String value) {}` and `record TaskId(String value) {}` so the compiler blocks mixing them up.

In TypeScript, you do not have to allocate wrapper objects at runtime. You can keep them as plain strings at runtime while giving them distinct "name tags" at compile time using **Branded Types**:

```typescript title="branded-ids.ts"
type UserId = string & { readonly __brand: "UserId" };
type TaskId = string & { readonly __brand: "TaskId" };

// Small helper functions to turn raw strings into branded IDs
function asUserId(id: string): UserId {
  return id as UserId;
}

function asTaskId(id: string): TaskId {
  return id as TaskId;
}

function assignTask(userId: UserId, taskId: TaskId) {
  console.log(`Assigning task ${taskId} to user ${userId}`);
}

const userId = asUserId("usr_101");
const taskId = asTaskId("tsk_999");

assignTask(userId, taskId); // OK!

// Error: Argument of type 'TaskId' is not assignable to parameter of type 'UserId'.
assignTask(taskId, userId);
```

Look at why this is so neat:
- At runtime (after type erasure), `userId` is still just `"usr_101"`—a lightweight string with zero wrapper object overhead and easy JSON serialization.
- At compile time, `"UserId"` and `"TaskId"` cannot accidentally swap places.

---

## 07. Think About It: Check Your Understanding

Work through each puzzle before opening the explanation.

:::solution{title="Question 1: Why can't you assign a BasicUser to an AdminAccount?"}
**The Snippet:**
Earlier we saw `showWelcome(admin)` worked when `admin` had `{ id, name, role, permissions }` and `showWelcome` expected `{ name, role }`. Now flip it around:

```typescript
interface BasicUser {
  name: string;
  role: string;
}

interface AdminAccount {
  id: number;
  name: string;
  role: string;
  permissions: string[];
}

const basic: BasicUser = { name: "Aarav", role: "member" };
const admin: AdminAccount = basic;
```

Why does `const admin: AdminAccount = basic;` fail, and which direction do subsets actually flow?

**Answer:**
It fails with: `Type 'BasicUser' is missing the following properties from type 'AdminAccount': id, permissions`.

- **Direction rule:** A type with **more** information (`AdminAccount`) is a *subtype* of a type with **fewer** requirements (`BasicUser`), because it satisfies every requirement of `BasicUser`.
- Going the other way (`AdminAccount = basic`) would break any code that reads `admin.permissions.length`, because `basic` does not have `permissions`!
:::

:::solution{title="Question 2: Why did spreading an object hide a typo in this React/TS snippet?"}
**Scenario:**
Look at the difference between passing an inline object vs. a spread or variable:

```typescript
interface ButtonConfig {
  label: string;
  disabled?: boolean;
}

function renderButton(cfg: ButtonConfig) { /* ... */ }

const extra = { label: "Save", disabld: true };
renderButton(extra);                  // Line A: Compiles!
renderButton({ ...extra });           // Line B: Compiles!
renderButton({ label: "Save", disabld: true }); // Line C: Error!
```

Why did Line C fail while Lines A and B both compiled?

**Answer:**
- **Line C** is a brand-new inline object literal written directly at the call site, so TypeScript's **Excess Property Checking** inspects every key and immediately flags `disabld` as unknown.
- **Line A** passes a variable reference (`extra`), which uses regular structural typing (only checking that `label: string` exists).
- **Line B** spreads an existing variable (`{ ...extra }`), so TypeScript sees those keys came from `extra` rather than being typed fresh at the call site (it would still catch `disabld` if you wrote `{ ...extra, disabld: true }` inline). Giving `extra` an explicit type like `const extra: ButtonConfig = ...` catches the typo right where `extra` is created!
:::

:::solution{title="Question 3: In a unit test, how does structural typing help you mock a Java-style service?"}
**Scenario:**
Suppose you have a function `loadDashboard(api: UserApi)` where `UserApi` is a class with 10 methods (`fetchUser`, `deleteUser`, `listAuditLogs`, etc.). Your `loadDashboard` function actually expects:

```typescript
interface UserFetcher {
  fetchUser(id: string): Promise<{ name: string }>;
}

function loadDashboard(api: UserFetcher) { /* ... */ }
```

In Java, if `UserApi` is a third-party class that does not implement `UserFetcher`, how would you pass `UserApi` into `loadDashboard`? And how does TypeScript make it effortless?

**Answer:**
- **In Java:** Since `UserApi` does not say `implements UserFetcher`, you would have to write an Adapter/Wrapper class that wraps `UserApi` and forwards `fetchUser(id)`.
- **In TypeScript:** Because `UserApi` already has a `fetchUser(id: string)` method matching `UserFetcher`, you can pass `new UserApi()` directly into `loadDashboard(new UserApi())`—and in unit tests, you can pass a tiny fake object `{ fetchUser: async () => ({ name: "Test" }) }` with zero boilerplate!
:::

:::solution{title="Question 4: Does a Branded Type stop someone from passing a raw string at runtime?"}
**Look back at Section 06:**
We defined `type UserId = string & { readonly __brand: "UserId" };` and `function asUserId(id: string): UserId { return id as UserId; }`.

Suppose an API sends `{ "userId": "not-an-id" }` and someone casts it with `asUserId(payload.userId)`. Does the `__brand` tag validate the string format at runtime?

**Answer:**
**No!** Remember Lesson 1.2 (Type Erasure): `{ readonly __brand: "UserId" }` disappears completely when `tsc` emits JavaScript.

Branded types stop *developers* from accidentally swapping `userId` and `taskId` inside TypeScript code. If you also want to verify the string format (e.g., making sure it actually starts with `"usr_"`), you put that `if (!id.startsWith("usr_")) throw ...` runtime check inside `asUserId(id)`!
:::

---

## 08. References & Official Docs

- [TypeScript Handbook — Type Compatibility (Structural Typing)](https://www.typescriptlang.org/docs/handbook/type-compatibility.html)
- [TypeScript in 5 Minutes — Structural Type System](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html#structural-type-system)
- [TypeScript Handbook — Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)

---

## 09. Summary & Next Step

- **Java checks names** (`implements`, `extends`); **TypeScript checks shapes** (fields and method signatures).
- Objects with **more** properties are valid wherever **fewer** properties are required—including nested objects.
- Inline object literals (`{ ... }` and React JSX props) trigger **Excess Property Checking** to catch misspelled keys immediately.
- Empty `{}` matches almost every non-null value; `private` class fields force same-class matching; **branded types** give you Java-style ID safety with zero runtime cost.

Now that you understand how TypeScript checks code and erases types, let us finish Chapter 1 in [Lesson 1.4: Setting Up the Compiler (`tsconfig.json` & Strict Mode)](/notes/configuring-tsconfig-and-strict-mode)—where we turn on the compiler rules that give you Java-level confidence in both Node scripts and React projects.
