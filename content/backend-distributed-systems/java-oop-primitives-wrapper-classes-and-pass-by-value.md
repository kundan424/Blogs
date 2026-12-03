---
title: "Primitives, Wrapper Classes & The swap() Pass-by-Value Nuance"
slug: java-oop-primitives-wrapper-classes-and-pass-by-value
subject: backend-distributed-systems
abstract: Understand why Java primitives live directly in Stack memory without new, how Wrapper classes like Integer turn primitives into full objects with methods, and why swap(Integer a, Integer b) still fails to swap caller variables.
tags:
  - java
  - oop
  - wrappers
  - pass-by-value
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
  lesson: "1.3"
---

# Primitives, Wrapper Classes & The `swap()` Pass-by-Value Nuance

In [Lessons 1.1](/notes/java-oop-classes-objects-stack-heap-new-keyword) and [1.2](/notes/java-oop-constructors-overloading-and-this-keyword), we saw that objects like `Student` are created with **`new`** and live in **Heap memory**.

Now pause and notice something: when you write `int a = 10;` or `float marks = 88.5f;`, you do **not** use `new`. Why aren't numbers objects in Java? And when you *do* want an `int` to behave like an object, how do **Wrapper classes** work?

![Primitives vs. Wrapper Classes and why swap(Integer, Integer) fails](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-01_lesson-1.3_primitives-wrappers-and-pass-by-value.svg)

---

## 01. Why Primitives Don't Use `new`

In Python, even the number `10` is a full object in memory. Java chose a different trade-off for **speed and memory efficiency**:

- **Primitives** (`int`, `char`, `float`, `double`, `boolean`, `byte`, `short`, `long`) are **not** objects.
- Their values sit **directly in Stack memory** (for local variables) without allocating a Heap object or calling `new`.
- Because `int a = 10;` is just 4 raw bytes on the Stack, arithmetic runs fast and uses minimal RAM—though it also means `a.` has **zero methods** (you cannot call `a.toString()` or `a.compareTo(...)`).

---

## 02. Wrapper Classes: Turning Primitives into Full Objects

What if you need to store numbers inside an `ArrayList<...>` (which only accepts objects, never primitives!) or call helpful methods like `.compareTo()`, `.toString()`, or `.hashCode()`?

Java provides a **Wrapper class** for every primitive type:

| Primitive | Wrapper Class (`java.lang`) |
| :--- | :--- |
| `int` | `Integer` |
| `char` | `Character` |
| `float` | `Float` |
| `double` | `Double` |
| `boolean` | `Boolean` |
| `long` | `Long` |

```java title="WrapperDemo.java"
public class WrapperDemo {
    public static void main(String[] args) {
        int primitiveA = 10;
        // primitiveA.toString(); // Not allowed—primitives have no methods!

        // Autoboxing: Java automatically wraps 45 into an Integer object
        Integer num = 45;
        // (Note: new Integer(45) is deprecated in modern Java; use Integer.valueOf(45) or = 45)

        System.out.println(num.toString());     // "45"
        System.out.println(num.compareTo(50));  // -1 (45 < 50)
        System.out.println(num.hashCode());     // 45
    }
}
```

Once `45` is inside `Integer num`, `num` is a Stack **reference** pointing to a real `Integer` **object** in the Heap—complete with methods!

---

## 03. The Classic `swap()` Puzzle: Why `swap(Integer a, Integer b)` Still Fails!

Now try this classic interview & classroom experiment. First, everyone knows swapping two primitive `int`s inside a helper method fails because Java passes primitives **by value** (a copy of `10` and `20`):

```java title="SwapPrimitives.java"
static void swap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}
```

Someone then thinks: *"Wait! In Lesson 1.1 we saw object references point to the Heap. What if I switch `int` to `Integer` objects and call `swap(a, b)`?"*

Let us test it!

```java title="SwapWrappersTest.java"
public class SwapWrappersTest {
    public static void main(String[] args) {
        Integer a = 10;
        Integer b = 20;

        swap(a, b);
        System.out.println(a + " " + b); // Prints: 10 20 — STILL NOT SWAPPED!
    }

    static void swap(Integer a, Integer b) {
        Integer temp = a;
        a = b;
        b = temp;
    }
}
```

Why did `System.out.println(a + " " + b)` **still** print `10 20`?!

There are **two clear reasons**, and understanding both locks in how Java memory works:

1. **Java passes copies of references by value:**
   When `swap(a, b)` starts, Java creates **new local parameters** `a` and `b` inside `swap()`'s Stack frame and copies the addresses of `10` and `20` into them. Inside `swap()`, `a = b;` only swaps what `swap()`'s *local* variables point to! The original `a` and `b` in `main()` never moved.
2. **Wrapper classes (`Integer`, `String`, etc.) are declared `final` (immutable):**
   With a `Student` object, `swap` could at least mutate `s.name = "new"` via its copied reference. With `Integer`, you cannot even do that! Inside the JDK, `public final class Integer` stores its internal `value` as `private final int value`—there is no setter method, so an `Integer` object's value can never be changed after creation.

---

## 04. Check Your Understanding

Pause and predict each output before revealing the answer.

:::solution{title="Question 1: Why does ArrayList<int> fail to compile while ArrayList<Integer> works?"}
**The Error:**
```java
ArrayList<int> list = new ArrayList<>(); // Compile error!
ArrayList<Integer> nums = new ArrayList<>(); // Works!
```
Why won't Java generics accept `int`?

**Answer:**
Java Generics work only with **reference types (objects)**, not raw primitives. `Integer` wraps `int` into a real Heap object extending `Object`, so `ArrayList<Integer>` works cleanly—and Java's **autoboxing** automatically converts `nums.add(10)` into `Integer.valueOf(10)` behind the scenes.
:::

:::solution{title="Question 2: Look closely—why does Integer x = 100; Integer y = 100; give x == y as true, while 200 == 200 gives false?"}
**A Famous Java Wrapper Gotcha:**
```java
Integer a = 100, b = 100;
System.out.println(a == b); // true!

Integer x = 200, y = 200;
System.out.println(x == y); // false!
```
Why did `==` behave differently for `100` vs. `200`?

**Answer:**
Remember `==` on objects compares **memory references** (whether two Stack variables point to the same Heap object), NOT numbers!
- Java caches `Integer` objects for small values from **`-128` to `127`** inside `Integer.valueOf()`, so `a` and `b` both point to the exact same cached `100` object (`true`).
- `200` is outside `-128..127`, so `x` and `y` point to two *separate* Heap objects (`false`).

**Practical rule:** Always compare `Integer` (and `String`) values using **`.equals()`** (`x.equals(y)`), never `==`!
:::

:::solution{title="Question 3: If you REALLY wanted a method to swap values in Java, what works?"}
**Think Practically:**
Since `swap(Integer a, Integer b)` fails, how could a method actually swap two numbers for the caller?

**Answer:**
Pass a **mutable container object** whose *contents* can be mutated through the copied reference—for example, a 2-element `int[]` array (`swap(arr, 0, 1)`), or a custom mutable holder class (`class IntBox { int value; }`). Remember: you cannot reassign the caller's variable, only mutate the Heap object both references point to!
:::

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Primitive Data Types](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html)
- [Oracle Java Tutorials — Autoboxing and Unboxing](https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html)
- [Java 21 API — `java.lang.Integer`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html)

---

## 06. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **Primitive Type** | Raw value types (`int`, `char`, `float`, `boolean`, etc.) stored directly without `new` or methods. |
| **Wrapper Class** | Object classes (`Integer`, `Double`, `Character`, etc.) that wrap a primitive value inside an immutable Heap object. |
| **Autoboxing / Unboxing** | Java automatically converting between `int` ↔ `Integer` when needed. |
| **Pass-by-Value** | Java always passes a *copy* of the variable's value (for objects, a copy of the Heap reference) into methods. |
| **Immutable Object** | An object whose internal fields cannot be changed after it is created (like `Integer` and `String`). |

---

## 07. Summary & Next Step

- **Primitives** stay fast on the Stack without `new`; **Wrapper classes** turn them into full objects with methods when needed.
- `swap(Integer a, Integer b)` fails because Java passes reference copies **by value** AND `Integer` is **`final` (immutable)**.

Notice that word **`final`** on `class Integer`! What exactly does `final` lock—and what happens when you put `final` on a mutable object like `final Student kunal`? Plus, what cleans up unreferenced Heap objects when we are done with them? We wrap up Module 01 in [Lesson 1.4: The `final` Keyword, Garbage Collection & `finalize()`](/notes/java-oop-final-keyword-garbage-collection-and-finalize).
