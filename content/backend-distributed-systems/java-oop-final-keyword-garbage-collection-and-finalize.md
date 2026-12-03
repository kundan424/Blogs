---
title: "The final Keyword, Garbage Collection & finalize()"
slug: java-oop-final-keyword-garbage-collection-and-finalize
subject: backend-distributed-systems
abstract: Learn the crucial difference between final on primitives vs. final on object references, how Java's Garbage Collector automatically reclaims unreferenced Heap objects, and what finalize() did before being deprecated in modern Java.
tags:
  - java
  - oop
  - final-keyword
  - garbage-collection
published: true
publishDate: Dec 02, 2026
updatedDate: Dec 02, 2026
readTime: 08m read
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
  lesson: "1.4"
---

# The `final` Keyword, Garbage Collection & `finalize()`

In [Lesson 1.3](/notes/java-oop-primitives-wrapper-classes-and-pass-by-value), we saw that `Integer` is declared `final`, and that objects created with `new` live in **Heap memory**.

That brings up two very practical questions to close out Module 01:
1. What does **`final`** actually prevent when you put it on a primitive vs. on an object reference like `final A kunal`?
2. Unlike C++, Java does not ask you to write `delete` for objects you created with `new`. So **how and when do unused Heap objects get cleaned up?**

![The final Keyword and Automatic Garbage Collection](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-01_lesson-1.4_final-keyword-and-garbage-collection.svg)

---

## 01. `final` on Primitives: True Constants

When you put **`final`** in front of a primitive variable, Java locks its value so it can **never be modified**.

Two simple rules apply:
- You **must initialize** a `final` variable when declaring it (or inside a constructor if it is an instance field).
- By Java naming convention, true constants are written in **`ALL_CAPS`** (for example, `INCREASE` or `MAX_RETRIES`).

```java title="FinalPrimitiveDemo.java"
public class FinalPrimitiveDemo {
    public static void main(String[] args) {
        final int INCREASE = 2;

        // INCREASE = 3; // Compile error: cannot assign a value to final variable INCREASE
        System.out.println("Bonus increase: " + INCREASE);
    }
}
```

---

## 02. The `final` Trap on Objects: Reference Locked, Fields Mutable!

Now watch closely what happens when you put `final` in front of an **object reference** instead of a primitive:

```java title="FinalObjectDemo.java"
class A {
    String name;

    A(String name) {
        this.name = name;
    }
}

public class FinalObjectDemo {
    public static void main(String[] args) {
        final A kunal = new A("Kunal Kushwaha");

        // 1. Mutating an internal field inside the object: ALLOWED!
        kunal.name = "Other Name";
        System.out.println(kunal.name); // Prints: Other Name

        // 2. Reassigning the reference variable to a NEW object: COMPILE ERROR!
        // kunal = new A("New Object"); // Error: cannot assign a value to final variable kunal
    }
}
```

**Why does `kunal.name = "Other Name"` still work?!**
Remember Stack vs. Heap from Lesson 1.1:
- `final` locks the **variable `kunal` on the Stack**—so `kunal` can never point to a different Heap address (`kunal = new A(...)` is blocked).
- It does **not** automatically freeze the fields inside the Heap object! Unless the class itself locks its own fields (like `Integer` or `String` does), `kunal.name` can still change.

*(Bonus note from Lesson 1.3: putting `final` on a **class** like `public final class Integer` prevents anyone from inheriting/subclassing it!)*

---

## 03. Garbage Collection: Automatic Heap Cleanup

In C++, when you allocate memory manually, you are also responsible for calling a destructor/`delete` to free it—forget once, and your app leaks memory until it crashes.

In Java, **you never manually destroy Heap objects**. Instead, Java runs a background **Garbage Collector (GC)**.

### When Does an Object Become Eligible for Cleanup?

Whenever **no active variable** in your program points to a Heap object anymore, it becomes unreachable garbage:

```java title="GarbageEligibility.java"
A obj = new A("First Object");
obj = new A("Second Object"); // "First Object" now has ZERO references pointing to it!
```

When memory pressure increases in the Heap, the Garbage Collector wakes up automatically and frees those unreferenced objects—**and developers cannot force the exact moment it runs.**

---

## 04. Seeing GC in Action with `finalize()` (And Why It's Deprecated)

In older Java versions, `java.lang.Object` included a method called `finalize()` that the Garbage Collector would call right before destroying an object—almost like a last-chance cleanup hook.

You can actually watch Java's Garbage Collector kick in by creating a million temporary `A` objects in a loop and overriding `finalize()`:

```java title="FinalizeDemo.java"
class A {
    String name;

    A(String name) {
        this.name = name;
    }

    @Override
    protected void finalize() throws Throwable {
        System.out.println("Object is destroyed!");
    }
}

public class FinalizeDemo {
    public static void main(String[] args) {
        A obj;
        for (int i = 0; i < 1_000_000; i++) {
            // Reassigning obj leaves each previous object unreferenced in the Heap
            obj = new A("Random name");
        }
    }
}
```

If you run that with a small loop (say `10` objects), you will likely see **zero** `"Object is destroyed!"` lines—because memory isn't tight yet, so GC doesn't bother running. Crank the loop up to `1_000_000` objects, and as the Heap fills up, the Garbage Collector runs automatically and prints `"Object is destroyed!"` thousands of times!

:::callout{type="warning" title="Important Modern Java Note: finalize() Is Deprecated"}
Since **Java 9** (and marked for removal in **Java 18+**), `finalize()` is **deprecated**. Why? Because you never know *when* (or even *if*) GC will run before your program exits, making `finalize()` unreliable for closing files or database connections.

In modern Java, **never rely on `finalize()` for real resource cleanup**—always use **`try-with-resources`** (`AutoCloseable`) like we saw in Module 03!
:::

---

## 05. Check Your Understanding

Test yourself on these three scenarios before checking the answers.

:::solution{title="Question 1: If final A kunal = new A('Kunal') lets you change kunal.name, how do you make A truly immutable?"}
**Think Practically:**
How did Java's `Integer` and `String` classes stop anyone from mutating their internal fields?

**Answer:**
1. Mark the fields inside `class A` as **`private final`** (`private final String name;`) so they can only be set once inside the constructor and have no setter methods.
2. Mark the class itself **`final`** (or use a Java 17/21 `record A(String name) {}`) so no subclass can override behavior!
:::

:::solution{title="Question 2: If you write System.gc(); in main(), does Java guarantee immediate destruction?"}
**Check Your Intuition:**
Suppose you write `obj = null; System.gc();`. Does the JVM guarantee `finalize()` and memory cleanup happen right on the next line?

**Answer:**
**No!** `System.gc()` is only a polite *suggestion* to the JVM. The Garbage Collector runs on its own schedule based on JVM memory heuristics—you cannot manually force object destruction in Java.
:::

:::solution{title="Question 3: In for (int i = 0; i < 1000000; i++) { obj = new A(...); }, how many A objects are in memory if GC hasn't run yet vs. after GC finishes?"}
**Trace the References:**
At the end of the loop, how many `A` objects are still reachable and kept alive by `obj`?

**Answer:**
Only **1** `A` object (the very last one from `i = 999_999`) is still pointed to by `obj`! The other `999,999` objects are unreferenced garbage and will be freed whenever the Garbage Collector sweeps the Heap.
:::

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Writing Final Classes and Methods (`final` keyword)](https://docs.oracle.com/javase/tutorial/java/IandI/final.html)
- [Java 21 API — `Object.finalize()` (Deprecated)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#finalize())
- [Oracle HotSpot JVM Garbage Collection Tuning Guide (Java 21)](https://docs.oracle.com/en/java/javase/21/gctuning/introduction-to-garbage-collection-tuning.html)

---

## 07. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **`final` (Primitive)** | Locks a primitive variable so its value cannot be reassigned after initialization (a constant). |
| **`final` (Reference)** | Locks a Stack reference variable so it cannot point to a different Heap object, though the object's mutable fields can still change. |
| **Garbage Collector (GC)** | Java's automatic background process that frees Heap memory from objects with zero remaining references. |
| **Unreachable Object** | A Heap object that no active variable in your program points to anymore, making it eligible for GC. |
| **`finalize()`** | A legacy `Object` method formerly run by GC before destroying an object; deprecated in modern Java in favor of `try-with-resources`. |

---

## 08. Module 01 Wrap-Up

Across Lessons **1.1 → 1.4**, you built a complete, practical mental model of **Object-Oriented Programming** in Java:
1. **Classes, Objects & Memory (1.1):** Custom types (`Student`), Stack references vs. Heap objects, default values, the `.` operator, and shared reference assignment.
2. **Constructors & `this` (1.2):** Initializing objects automatically, overloading & copy constructors, resolving shadowing, and `this(...)` chaining.
3. **Primitives & Wrappers (1.3):** Why primitives stay fast on the Stack, turning them into `Integer` objects, and why `swap(Integer, Integer)` cannot swap caller variables.
4. **`final` & Garbage Collection (1.4):** Reference immutability vs. field mutability, automatic Heap cleanup, and why `finalize()` gave way to `try-with-resources`.
