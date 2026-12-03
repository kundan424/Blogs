---
title: "Advanced Interfaces: Inheritance, default/static Methods & Nested Interfaces"
slug: java-oop-advanced-interfaces-default-static-and-nested-interfaces
subject: backend-distributed-systems
abstract: Explore interface-to-interface extends, why Java 8 added default and static methods inside interfaces, the overriding access-modifier rule, and nested interfaces inside classes.
tags: [java, oop, interfaces, default-methods, nested-interfaces, java-core]
published: true
publishDate: Dec 02, 2026
updatedDate: Dec 02, 2026
readTime: 09m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: guide
learningPath:
  slug: java-core-oop-deep-dives
  name: "Java Core"
  module: "java-mod-01"
  moduleName: "Object Oriented Programming"
  lesson: "1.16"
---

In Lesson 1.15, we built interfaces with abstract method contracts (`Engine`, `Brake`, `Media`) and plugged them cleanly into `NiceCar`. Now imagine Java's standard library authors in 2014 trying to add `.stream()` or `.sort()` to `Collection` and `List`.

If adding a new method to an interface forces *every existing class* implementing that interface to add an override, Java 8 would have broken millions of codebases overnight!

To solve backward compatibility—and organize related contracts cleanly—Java gives interfaces **interface inheritance (`extends`)**, **`default` and `static` methods**, strict **overriding visibility rules**, and **nested interfaces**. Let's see how each one works.

---

## 01. Interface-to-Interface Inheritance (`extends`)

Notice the keyword twist here:
- Class → Class uses **`extends`**
- Class → Interface uses **`implements`**
- Interface → Interface uses **`extends`** (never `implements`!)

Suppose interface `B` extends interface `A`:

```java
public interface A {
    void fun();
}

public interface B extends A {
    void greet();
}
```

Whenever a concrete class implements `B` (`public class Main implements B`), it is required to implement **both** `greet()` (from `B`) **and** `fun()` (inherited from `A`):

```java
public class Main implements B {
    @Override
    public void fun() {
        System.out.println("Implementing A.fun()");
    }

    @Override
    public void greet() {
        System.out.println("Implementing B.greet()");
    }
}
```

### Overriding Access Rule: Never Restrict Parent Visibility!

Look at `public void fun()` above. What happens if you write `void fun()` (forgetting `public`) inside `class Main`?

**Compile Error!** Remember Lesson 1.15: every interface method (`void fun();`) is implicitly **`public`**. When you omit `public` inside a class, Java defaults it to **package-private**—which is *stricter* than `public` (Lesson 1.12).

Java's universal overriding visibility rule applies to both inheritance and interfaces: **an overridden method in a child/implementing class must have the same visibility as—or wider visibility than—the parent method, never stricter.** Since interface methods are `public`, the implementing class *must* mark them `public`!

---

## 02. `default` & `static` Interface Methods (Java 8+)

Prior to Java 8, interfaces could only hold abstract methods with zero implementation bodies. Java 8 introduced **`default`** and **`static`** methods inside interfaces for two very practical reasons:

### 1. `default` Methods (Backward-Compatible Expansion)

Think of `default void fun() { ... }` as a fallback body provided by the interface itself:

```java
public interface A {
    default void fun() {
        System.out.println("I am in A (default method)");
    }

    // Static methods in interfaces ALWAYS need a body!
    static void greeting() {
        System.out.println("Hey, I am static method in interface A");
    }
}

public interface B {
    void greet();
}

public class Main implements A, B {
    @Override
    public void greet() {
        System.out.println("Hello from Main!");
    }
}
```

Look closely at `Main` above:
- `Main` did **not** have to override `fun()`, yet `new Main().fun()` compiles and runs cleanly! If `Main` *wants* custom behavior, it can still `@Override public void fun()` anytime.
- That is how Java 8 added `stream()`, `forEach()`, and `sort()` onto core interfaces without breaking old Java 7 libraries.
- **What if two interfaces give `Main` two conflicting `default` methods?** If both `A` and `B` define `default void fun()`, Java brings back a safe check and refuses to guess—`Main` **must explicitly override `fun()`** itself to break the tie (and can call `A.super.fun()` if it wants `A`'s default version).

### 2. `static` Interface Methods (Call via Interface Name Only!)

Notice `static void greeting()` inside `interface A`:
- Unlike `default` methods, **`static` methods in interfaces are NEVER inherited by implementing classes** (remember Lesson 1.10: `static` methods belong strictly to the defining type, never instances!).
- Therefore, calling `Main.greeting()` or `obj.greeting()` **fails to compile**. You must call it directly through the interface itself: **`A.greeting()`**.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│            default vs. static Methods Inside an Interface               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   interface A                                                           │
│   ├── default void fun()      ──▶ Inherited by Main!                    │
│   │                               Call via: obj.fun() ✅                │
│   │                               (Can be @Overridden by Main)          │
│   │                                                                     │
│   └── static void greeting()  ──▶ NOT inherited by Main!                │
│                                   Call via: A.greeting() ✅             │
│                                   Main.greeting() / obj.greeting() ❌   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 03. Nested Interfaces Inside Classes

Just as Lesson 1.7 showed classes nested inside classes, Java also lets you declare an **interface inside a class** (or inside another interface).

Look at one handy visibility advantage nested interfaces have: while a top-level interface can only be `public` or package-private, a **nested interface inside a class can be declared `public`, `private`, or `protected`**!

```java
// File: A.java
public class A {
    // Nested interface inside class A
    public interface NestedInterface {
        boolean isOdd(int num);
    }
}

// Implementing using dot notation: A.NestedInterface
class B implements A.NestedInterface {
    @Override
    public boolean isOdd(int num) {
        return (num & 1) == 1;
    }
}

public class Main {
    public static void main(String[] args) {
        B obj = new B();
        System.out.println(obj.isOdd(5)); // true
        System.out.println(obj.isOdd(6)); // false
    }
}
```

Why nest an interface inside `class A`?
Because in real APIs (like Java's own `Map.Entry` inside `java.util.Map`!), the contract `NestedInterface` belongs tightly to `A` conceptually—so keeping it nested avoids cluttering your package folder with dozens of tiny single-purpose files.

:::solution{title="Checkpoint: Why did Main.greeting() fail even though Main implements A?"}
`static` methods in an interface belong solely to that interface (`A`), not to any class implementing `A`. You must call static interface methods exclusively using **`A.greeting()`**.
:::

---

## 04. Quick Check

1. Why must an implementing class write **`public`** when overriding an interface's abstract method?
2. Which Java 8 interface feature solved adding `.stream()` to `Collection` without breaking existing libraries, and how do you invoke a `static` method inside an interface?

:::solution{title="Check Your Answers"}
1. Because interface methods are implicitly `public`, and Java forbids narrowing visibility when overriding—leaving out `public` drops the method to package-private, causing a compile error.
2. **`default` methods** allowed adding concrete fallback bodies directly inside existing interfaces. **`static` methods** inside an interface must be called directly using the **interface name** (e.g., `A.greeting()`), never via an implementing object or class name.
:::

---

## 05. What Comes Next?

With **Lesson 1.16**, you now understand how interfaces extend one another, support backward-compatible `default` and `static` methods, and keep contracts clean.

Notice in Lesson 1.12 we peaked inside `ArrayList` and saw `private Object[] elementData;`—yet when you create `ArrayList<Integer> list = new ArrayList<>();`, Java somehow prevents you from accidentally adding a `"Hello"` String into it! How does `ArrayList` resize its internal array, and how do **Generics (`<T>`)** give you compile-time type safety?

We build our own `CustomArrayList`, rewrite it with **Generics, Type Erasure, and Wildcards**, next in **Lesson 1.17**.

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Default Methods in Interfaces](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)
- [Oracle Java Tutorials — Using an Interface as a Type & Extending Interfaces](https://docs.oracle.com/javase/tutorial/java/IandI/usinginterface.html)
- [Oracle Java Tutorials — Controlling Access to Members (Overriding Visibility)](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Interface inheritance** | One interface extending another (`interface B extends A`), combining all abstract method requirements. |
| **`default` method** | A Java 8+ interface method with a concrete body inherited by implementing classes, preventing breaking changes. |
| **`static` interface method** | A utility method belonging directly to an interface (`A.greeting()`); not inherited by implementing classes. |
| **Nested interface** | An interface declared inside a class or another interface (e.g., `A.NestedInterface`, `Map.Entry`), which can use `public`, `private`, or `protected`. |
