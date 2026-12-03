---
title: "Custom ArrayList, Java Generics, Type Erasure & Wildcards"
slug: java-oop-custom-arraylist-generics-type-erasure-and-wildcards
subject: backend-distributed-systems
abstract: Build a resizable CustomArrayList from scratch, generalize it to CustomGenArrayList<T>, understand why type erasure prevents new T[] and primitives, and restrict types with bounded wildcards.
tags: [java, oop, generics, wildcards, type-erasure, java-core]
published: true
publishDate: Dec 02, 2026
updatedDate: Dec 02, 2026
readTime: 11m read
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
  lesson: "1.17"
---

A normal Java array has one annoying catch: once you write `new int[10]`, its size is frozen forever. Yet `ArrayList` lets you keep calling `.add(...)` thousands of times without ever worrying about capacity.

How does `ArrayList` grow behind the scenes? And how does `ArrayList<Integer>` stay flexible enough to work for *any* class while still catching mistakes like `list.add("hello")` at compile time?

In this lesson, we build our own `CustomArrayList` from scratch to see dynamic resizing firsthand, upgrade it with **Generics (`<T>`)**, uncover what **type erasure** does in bytecode, and finish with **bounded wildcards (`? extends Number`)**.

---

## 01. Building `CustomArrayList` & Dynamic Resizing

How do you fake a growable array on top of fixed-size arrays? Simple: start with a default array (`DEFAULT_SIZE = 10`). Whenever it fills up, allocate a brand-new array **twice the current size** (`data.length * 2`), copy the existing items over, and swap `data` to point to the new array:

```java
import java.util.Arrays;

public class CustomArrayList {
    private int[] data;
    private static int DEFAULT_SIZE = 10;
    private int size = 0; // Tracks actual items added (and next free index)

    public CustomArrayList() {
        this.data = new int[DEFAULT_SIZE];
    }

    public void add(int num) {
        if (isFull()) {
            resize();
        }
        data[size++] = num;
    }

    private void resize() {
        int[] temp = new int[data.length * 2];
        for (int i = 0; i < data.length; i++) {
            temp[i] = data[i];
        }
        data = temp;
    }

    private boolean isFull() {
        return size == data.length;
    }

    public int remove() {
        return data[--size]; // Next add() will overwrite that slot
    }

    public int get(int index) {
        return data[index];
    }

    public void set(int index, int value) {
        data[index] = value;
    }

    public int size() {
        return size;
    }

    @Override
    public String toString() {
        return "CustomArrayList{data=" + Arrays.toString(data) + ", size=" + size + "}";
    }
}
```

Wait—isn't copying every element on resize slow?
Because we **double** the capacity each time (`10 → 20 → 40 → 80...`), resizes happen exponentially less often as the list grows. Spreading the rare copy cost across all the cheap single-step inserts gives **amortized O(1)** insertion time! Notice also how `remove()` simply decrements `size--` instead of creating a smaller array—the next `add()` cleanly overwrites the unused tail slot.

---

## 02. Why Generics Exist & How Type Erasure Works

Our `CustomArrayList` works nicely for `int`, **until** you need a list of `String`s, `Float`s, or `Student`s. Look at the two ugly workarounds without generics:
1. **Copy-paste a new class per type** (`CustomStringArrayList`, `CustomStudentArrayList`) — huge code duplication.
2. **Use a plain `Object[]` list everywhere** — zero **type safety**! Nothing stops a teammate from slipping a `"hello"` String into an integer list, crashing your program later at runtime with a `ClassCastException`.

**Generics (`<T>`)** give you both reusability *and* compile-time safety. You write **one** parameterized template `CustomGenArrayList<T>`:

```java
public class CustomGenArrayList<T> {
    private Object[] data;
    private static int DEFAULT_SIZE = 10;
    private int size = 0;

    public CustomGenArrayList() {
        // NOTE: "new T[DEFAULT_SIZE]" is NOT allowed in Java!
        this.data = new Object[DEFAULT_SIZE];
    }

    public void add(T num) {
        if (isFull()) {
            resize();
        }
        data[size++] = num;
    }

    private void resize() {
        Object[] temp = new Object[data.length * 2];
        for (int i = 0; i < data.length; i++) {
            temp[i] = data[i];
        }
        data = temp;
    }

    private boolean isFull() {
        return size == data.length;
    }

    @SuppressWarnings("unchecked")
    public T remove() {
        return (T) data[--size];
    }

    @SuppressWarnings("unchecked")
    public T get(int index) {
        return (T) data[index];
    }

    public int size() {
        return size;
    }

    public void set(int index, T value) {
        data[index] = value;
    }
}
```

### Why Couldn't We Write `new T[DEFAULT_SIZE]`, or Pass `<int>`?

Look closely at those two restrictions—they both trace back to **Type Erasure**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Compile-Time Type Safety vs. Bytecode Type Erasure          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Source Code (.java)                                                   │
│     CustomGenArrayList<Integer> list = new CustomGenArrayList<>();      │
│     list.add(45);       ✅                                              │
│     list.add("hello");  ❌ COMPILE ERROR! Caught before running!        │
│                                                                         │
│                         │  javac compiles & ERASES <T>                  │
│                         ▼                                               │
│                                                                         │
│   Compiled Bytecode (.class)                                            │
│     • Checks already passed at compile time, so <T> is erased to        │
│       Object (or its bound, e.g. Number).                               │
│     • At runtime, JVM has NO idea what T originally was!                │
│       ──▶ "new T[10]" or "new T()" is impossible at runtime!            │
│       ──▶ Primitives (<int>) cannot work because they don't extend      │
│           Object — use wrapper classes like <Integer> instead!          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Read that again because it explains three classic Java mysteries in one shot:
1. **Why `new T[10]` fails:** Because bytecode erases `T` to `Object`, at runtime Java wouldn't know what array type to construct for `new T[]`. Using `new Object[DEFAULT_SIZE]` internally and casting `(T) data[index]` on retrieval works safely because `javac` already stopped anyone from inserting a non-`T` value into `add(T)`!
2. **Why `CustomGenArrayList<int>` fails:** After type erasure, every `T` becomes `Object` (or an upper bound). Since primitive `int` does *not* inherit from `Object` (Lesson 1.4), you must pass the wrapper class **`<Integer>`** instead.
3. **Why real `ArrayList` in the JDK also stores `Object[] elementData`:** Now Lesson 1.12 makes even more sense—inside the JDK itself, `java.util.ArrayList<E>` uses the exact same `Object[]` trick under the hood!

---

## 03. Bounded Type Parameters & Wildcards (`? extends Number`)

What if you are writing a math or statistics container and want `T` to accept **`Integer`, `Float`, or `Double`**, while strictly **rejecting `<String>`**?

You can add an **upper bound (`extends Number`)**:

```java
// Accepts ONLY Number or subclasses of Number (Integer, Float, Double, Long)
public class NumberBox<T extends Number> {
    private Object[] data = new Object[10];
    // NumberBox<Integer> ✅   NumberBox<Float> ✅   NumberBox<String> ❌
}
```

And when writing a **method parameter** that accepts any list of numeric types (whether `List<Integer>`, `List<Double>`, or `List<Number>`), use a **bounded wildcard (`? extends Number`)**:

```java
public void getList(List<? extends Number> list) {
    // Accepts List<Integer>, List<Float>, List<Double>, List<Number>
    // Rejects List<String> at compile time!
}
```

Wait—why use `? extends Number` instead of plain `List<Number>`?
Because even though `Integer` extends `Number`, **`List<Integer>` is NOT a subtype of `List<Number>`**! Writing `List<Number> list` would reject a `List<Integer>`. Writing `List<? extends Number>` solves that cleanly, accepting any list whose element type is `Number` or a subclass of `Number`.

:::solution{title="Checkpoint: In List<? extends Number>, what is '?' called?"}
`?` is the **wildcard** symbol representing an unknown type. Adding `extends Number` makes it an **upper-bounded wildcard**, narrowing that unknown type to `Number` or any subclass below `Number` in the inheritance tree.
:::

---

## 04. Quick Check

1. Why does `CustomGenArrayList<int>` fail to compile while `CustomGenArrayList<Integer>` succeeds?
2. During type erasure, what does `<T>` turn into inside compiled bytecode (when unbounded vs. when bounded with `<T extends Number>`)?

:::solution{title="Check Your Answers"}
1. Because of **type erasure**, generic type arguments must be reference types compatible with `Object`. Primitives like `int` are not objects, so Java requires wrapper classes like `Integer`.
2. An unbounded `<T>` erases to **`Object`**, while `<T extends Number>` erases to **`Number`**.
:::

---

## 05. What Comes Next?

Suppose you create a `Student` class with `rollno` and `marks`, or fill an `ArrayList<Student>` with students. What happens if you try `if (kunal > rahul)` or call `Arrays.sort(students)`? How does Java know *how* to compare two custom objects?

That brings us to the **`Comparable<T>` interface, `Comparator` sorting, and Lambda Expressions** in **Lesson 1.18**.

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Generic Types](https://docs.oracle.com/javase/tutorial/java/generics/types.html)
- [Oracle Java Tutorials — Type Erasure](https://docs.oracle.com/javase/tutorial/java/generics/erasure.html)
- [Oracle Java Tutorials — Upper Bounded Wildcards](https://docs.oracle.com/javase/tutorial/java/generics/upperBounded.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Generics** | Parameterized types (`<T>`) that let one class or method work across multiple object types with compile-time type checking. |
| **Type erasure** | The compiler step that verifies generic types at compile time and replaces `<T>` with `Object` (or its upper bound) in bytecode. |
| **Amortized O(1)** | Average constant time per operation over many calls, even though occasional array doubling takes O(n) to copy. |
| **Bounded type / Wildcard** | Constraining a type parameter or `?` wildcard (e.g., `? extends Number`) so only subtypes of `Number` are allowed. |
