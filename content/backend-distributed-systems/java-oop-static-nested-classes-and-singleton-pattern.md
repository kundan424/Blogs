---
title: "Static Nested Classes & The Singleton Design Pattern"
slug: java-oop-static-nested-classes-and-singleton-pattern
subject: backend-distributed-systems
abstract: Learn why outer classes cannot be static while inner classes can, why static inner instances still keep independent fields, and how to build a Singleton class step by step.
tags: [java, oop, static-class, nested-classes, singleton, design-patterns, java-core]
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
  lesson: "1.7"
---

In Lesson 1.6, we used `static` on variables, methods, and initializer blocks so they belong to the class instead of individual objects. That raises a natural follow-up question: **can a class itself be `static`?**

And once you understand how `static` keeps a single shared reference on a class, you unlock one of the most famous patterns in OOP: **making sure only ONE object of a class can ever be created**.

In this lesson, we wrap up Module 01 by clearing up the rules around `static` nested classes and building the **Singleton pattern** from scratch.

---

## 01. Why Outer Classes Cannot Be `static`, But Nested Classes Can

Try putting `static` on your top-level class (`public static class Main`), and Java immediately rejects it with a compiler error: `modifier static not allowed here`.

**The intuition:** Ask yourself *"static relative to what?"* Remember from Lesson 1.6 that `static` means *"does not depend on an enclosing class object."* A top-level class does not sit inside any outer class in the first place, so there is nothing for it to be independent of!

A **nested (inner) class**, however, *does* live inside an outer class (`InnerClasses`). Let's see the difference between a non-static inner class and a `static` nested class:

```java
public class InnerClasses {
    // Non-static inner class: tied to an InnerClasses object!
    class Test {
        String name;
        Test(String name) {
            this.name = name;
        }
    }

    public static void main(String[] args) {
        // COMPILE ERROR! main() is static and has no InnerClasses instance,
        // so Java doesn't know which outer object owns this Test object.
        // Test a = new Test("Kunal");
    }
}
```

Why did `new Test("Kunal")` fail inside `main()`?
Because `class Test` is non-static, it secretly expects an enclosing `InnerClasses` instance (just like a non-static method inside `InnerClasses` did in Lesson 1.6).

Adding `static` to `class Test` breaks that dependency on an outer `InnerClasses` object:

```java
public class InnerClasses {
    static class Test {
        String name;

        public Test(String name) {
            this.name = name;
        }
    }

    public static void main(String[] args) {
        Test a = new Test("Kunal");
        Test b = new Test("Rahul");

        System.out.println(a.name); // Kunal
        System.out.println(b.name); // Rahul
    }
}
```

### Wait—Why Did `a.name` and `b.name` Print Different Values?

This catches almost everyone at first! If `Test` is marked `static`, why didn't `b` overwrite `a.name` with `"Rahul"`?

Think carefully about **which level `static` applies to**:
- Writing `static class Test` means `Test` does **not** need an object of **`InnerClasses`**.
- Inside `Test`, `String name` is **still a non-static instance variable**! So `a` and `b` are two completely separate `Test` objects in the heap, each holding its own `name` (`"Kunal"` and `"Rahul"`).
- Now contrast that: if you put `static` *inside* `Test` (`static String name;`), *then* `a.name` and `b.name` would share one variable and both would print `"Rahul"`.

:::callout{type="tip" title="Mental Model for static class Test"}
- `static` on `InnerClasses.Test` removes dependency on an **`InnerClasses` instance**.
- `a` and `b` (`new Test(...)`) are still independent `Test` objects relative to each other—unless `Test`'s own fields are marked `static`.
:::

---

## 02. The Singleton Class Pattern: When You Only Want ONE Object

Suppose your application connects to a database, loads global configuration, or writes to an audit log. Every time different parts of your program ask for that manager, should they create a brand-new connection pool object with `new`?

No! Creating multiple independent instances wastes memory and can break shared state. You want **at most one single object** of that class in memory across the entire run of your program. That pattern is called a **Singleton**.

How do you enforce a single object in Java? Think through the two steps like a security guard:

1. **Stop outsiders from calling `new Singleton()`:** Make the constructor **`private`**. Once a constructor is `private`, no other class in your project is allowed to write `new Singleton()`.
2. **Hand out one shared instance safely:** Store a **`private static Singleton instance;`** inside the class itself (because `static` belongs to the class, not an object, and survives across calls), and expose a **`public static Singleton getInstance()`** method that creates it **only the first time** it is asked for.

```java
public class Singleton {
    // 1. Private constructor blocks "new Singleton()" outside this file
    private Singleton() {
    }

    // 2. One static reference owned by the Singleton class itself
    private static Singleton instance;

    // 3. Global access point: creates the object once, reuses it forever
    public static Singleton getInstance() {
        if (instance == null) {
            instance = new Singleton(); // Legal here because we are INSIDE Singleton!
        }
        return instance;
    }
}
```

Now watch what happens in memory when three parts of your code ask for `Singleton.getInstance()`:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   Singleton Pattern in Stack vs. Heap                  │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   Stack (main)                              Heap Memory                │
│   ┌──────────────────────┐                                             │
│   │ obj1  ───────────────┼───┐                                         │
│   └──────────────────────┘   │                                         │
│   ┌──────────────────────┐   │          ┌──────────────────────────┐   │
│   │ obj2  ───────────────┼───┼────────▶ │  Single Singleton Object │   │
│   └──────────────────────┘   │          │  (created only once!)    │   │
│   ┌──────────────────────┐   │          └──────────────────────────┘   │
│   │ obj3  ───────────────┼───┘                        ▲                │
│   └──────────────────────┘                            │                │
│                                                       │                │
│   Class Static Field: Singleton.instance ─────────────┘                │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

```java
public class Main {
    public static void main(String[] args) {
        // Singleton obj = new Singleton(); // COMPILE ERROR: constructor is private!

        Singleton obj1 = Singleton.getInstance(); // instance was null -> creates object #1
        Singleton obj2 = Singleton.getInstance(); // instance != null -> returns same object
        Singleton obj3 = Singleton.getInstance(); // returns same object again

        System.out.println(obj1 == obj2); // true
        System.out.println(obj2 == obj3); // true
    }
}
```

Why is `obj1 == obj2` `true`? Remember from Lesson 1.2 that `==` on reference variables checks whether both stack references point to the **exact same object in heap memory**. All three variables (`obj1`, `obj2`, and `obj3`) hold the exact same heap reference!

:::solution{title="Checkpoint: Why must instance and getInstance() BOTH be static?"}
1. Callers cannot run `new Singleton()` because the constructor is `private`. So they **must** ask the class itself for an object via `Singleton.getInstance()`, which means `getInstance()` has to be `static`.
2. Inside `static getInstance()`, Java only lets you read `static` class variables directly—you cannot touch a non-static `instance` field without an object already existing. Marking `private static Singleton instance;` stores that single reference on the class itself.
:::

---

## 03. Quick Check

1. Why does `a.name` print `"Kunal"` and `b.name` print `"Rahul"` even though `class Test` is `static` inside `InnerClasses`?
2. Which three ingredients make up a basic Singleton class in Java?

:::solution{title="Check Your Answers"}
1. `static` on `class Test` only removes dependency on an enclosing `InnerClasses` object. Each `new Test(...)` call still creates its own separate `Test` object with its own non-static `name` field.
2. A **`private` constructor** (blocks external `new`), a **`private static` instance field** (stores the one shared object), and a **`public static getInstance()` method** (lazily initializes once when `null` and returns it every time after).
:::

---

## 04. What Comes Next?

You now have the core foundation of Java Object-Oriented Programming under Module 01: classes vs. objects, stack vs. heap, constructors, `this` and `final`, garbage collection, `toString()`, packages, `static`, nested classes, and the Singleton pattern.

With that toolkit ready, we are set to explore the **Four Pillars of OOP**—**Inheritance, Polymorphism, Encapsulation, and Abstraction**—starting with **Inheritance, `super`, and Reference vs. Object Types** in **Lesson 1.8**.

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Nested Classes (`static` Nested vs. Inner Classes)](https://docs.oracle.com/javase/tutorial/java/javaOO/nested.html)
- [Oracle Java Tutorials — Understanding Class Members (`static`)](https://docs.oracle.com/javase/tutorial/java/javaOO/classvars.html)

---

## 06. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Nested class** | Any class declared inside the body of another class. |
| **Inner class** | A non-static nested class; each instance is tied to a specific instance of its enclosing outer class. |
| **`static` nested class** | A `static` class declared inside another class that can be instantiated without creating an outer class object first. |
| **Singleton pattern** | A design pattern that restricts a class to at most one instance and provides a global `static` method to access it. |
| **Lazy initialization** | Delaying object creation (`if (instance == null)`) until the moment someone actually calls `getInstance()`. |
