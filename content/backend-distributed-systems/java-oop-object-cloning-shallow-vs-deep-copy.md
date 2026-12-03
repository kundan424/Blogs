---
title: "Object Cloning: Cloneable Marker Interface, Shallow Copy vs. Deep Copy"
slug: java-oop-object-cloning-shallow-vs-deep-copy
subject: backend-distributed-systems
abstract: Duplicate objects without copy-constructor boilerplate using Cloneable and Object.clone(), see why super.clone() shares nested array references (shallow copy), and write a safe deep copy.
tags: [java, oop, cloning, shallow-copy, deep-copy, java-core]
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
  lesson: "1.20"
---

Remember back in Lesson 1.3 when we wrote a **copy constructor** (`Student(Student other)`) to duplicate an object? Writing `this.rno = other.rno; this.name = other.name; ...` was fine for 3 fields—but imagine copying an entity with 25 fields, or doing it inside a performance-critical loop!

Java's root `Object` class already gives every object a built-in `.clone()` method (`protected native Object clone() throws CloneNotSupportedException`). Yet using it comes with two surprises: an **empty interface** called `Cloneable`, and a sneaky memory bug between **Shallow Copy** and **Deep Copy**.

---

## 01. The `Cloneable` Marker Interface & `Object.clone()`

Try overriding `clone()` and calling `super.clone()` without adding `implements Cloneable` to your class. The moment your program runs, Java throws **`CloneNotSupportedException`** (one of the Checked Exceptions from Lesson 1.19!).

Wait—open `java.lang.Cloneable` in the JDK source, and look at what is inside it:

```java
public interface Cloneable {
    // Completely EMPTY — zero methods!
}
```

Why does Java have an interface with **zero methods**?
`Cloneable` is a **marker interface**—it acts like a permission badge or flag read directly by the JVM. Adding `implements Cloneable` signals to `Object.clone()`: *"Yes, I intentionally allow this class to be cloned field-by-field!"*

```java
public class Human implements Cloneable {
    int age;
    String name;
    int[] arr;

    public Human(int age, String name) {
        this.age = age;
        this.name = name;
        this.arr = new int[]{3, 4, 5, 6, 9, 1};
    }

    @Override
    public Object clone() throws CloneNotSupportedException {
        // Shallow copy: copies fields bit-by-bit
        return super.clone();
    }
}
```

---

## 02. Shallow Copy (`super.clone()`) — And Why Arrays Collide

Watch carefully what happens when we clone `kunal` into `twin` and modify `twin.arr[0]`:

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws CloneNotSupportedException {
        Human kunal = new Human(34, "Kunal");
        Human twin = (Human) kunal.clone();

        System.out.println(twin.age + " " + twin.name); // 34 Kunal
        System.out.println(Arrays.toString(twin.arr));  // [3, 4, 5, 6, 9, 1]

        // Mutate twin's array...
        twin.arr[0] = 100;
        twin.age = 50;

        System.out.println(kunal.age);                  // Still 34 ✅
        System.out.println(Arrays.toString(kunal.arr)); // [100, 4, 5, 6, 9, 1] ❌ OOPS!
    }
}
```

Wait—changing `twin.age = 50` left `kunal.age` safely at `34`, yet changing `twin.arr[0] = 100` silently mutated **`kunal.arr[0]`** too!

Why did `super.clone()` behave like that?
Remember Lesson 1.2 (Primitives vs. Reference Variables in Heap Memory): `super.clone()` performs a **Shallow Copy**—it creates a new `Human` shell and copies every field inside it directly:
- For **primitives (`int age`)**, copying the value gives `twin` its own independent `34`.
- For **non-primitives (`int[] arr`)**, the field stored inside `Human` is just a **memory reference** pointing to an `int[]` array on the heap! Copying that reference hands `twin` a pointer to the **exact same array object** that `kunal` uses! (Even `name` shares the same `String` reference, though `String` happens to be immutable so you can't mutate its characters anyway.)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                  Shallow Copy vs. Deep Copy in Heap Memory              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   SHALLOW COPY (super.clone())                                          │
│   ┌──────────────┐                      ┌──────────────┐                │
│   │ Human kunal  │                      │ Human twin   │                │
│   │  age = 34    │                      │  age = 50    │ (independent)  │
│   │  arr ────────┼──────────┐   ┌───────┼─ arr         │                │
│   └──────────────┘          ▼   ▼       └──────────────┘                │
│                      ┌─────────────────┐                                │
│                      │ [100, 4, 5, ...]│  ◀── SHARED array! Changing    │
│                      └─────────────────┘      one changes BOTH!         │
│                                                                         │
│   DEEP COPY (custom clone() allocates new array)                        │
│   ┌──────────────┐                      ┌──────────────┐                │
│   │ Human kunal  │                      │ Human twin   │                │
│   │  age = 34    │                      │  age = 34    │                │
│   │  arr ────────┼───┐              ┌───┼─ arr         │                │
│   └──────────────┘   ▼              ▼   └──────────────┘                │
│               ┌─────────────┐ ┌─────────────────┐                       │
│               │ [3, 4, ...] │ │ [100, 4, 5, ...]│ ◀── SEPARATE arrays!  │
│               └─────────────┘ └─────────────────┘                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 03. Fixing It with a Deep Copy

How do we make `twin.arr` completely independent of `kunal.arr`?
Inside our overridden `clone()`, start with `super.clone()` to copy primitives cheaply, then **allocate a brand-new `int[]` array** for `twin.arr` and copy every element across:

```java
@Override
public Object clone() throws CloneNotSupportedException {
    // 1. Shallow copy primitives & simple references first
    Human twin = (Human) super.clone();

    // 2. Deep copy mutable object fields (int[] arr)
    twin.arr = new int[twin.arr.length];
    for (int i = 0; i < twin.arr.length; i++) {
        twin.arr[i] = this.arr[i];
    }

    return twin;
}
```

Now re-run the exact same test:

```java
twin.arr[0] = 100;
System.out.println(Arrays.toString(kunal.arr)); // [3, 4, 5, 6, 9, 1] ✅ Untouched!
System.out.println(Arrays.toString(twin.arr));  // [100, 4, 5, 6, 9, 1] ✅
```

Problem solved! `kunal` and `twin` no longer share any mutable heap array.

:::solution{title="Checkpoint: If Human holds a String name field, do we also need to deep-copy name inside clone()?"}
No need! Remember from Lesson 1.4 that `String` objects in Java are **immutable**—neither `kunal` nor `twin` can change the characters inside a shared `String` object, and reassigning `twin.name = "Rahul"` simply points `twin.name` to a different `String` without touching `kunal.name`. Deep copying is required specifically for **mutable** reference fields like arrays (`int[]`), lists, or nested custom objects.
:::

---

## 04. Quick Check

1. What happens if a class overrides `clone()` and calls `super.clone()` **without** `implements Cloneable`?
2. Why does `super.clone()` leave `twin.age` independent while `twin.arr` stays linked to `kunal.arr`?

:::solution{title="Check Your Answers"}
1. Calling `super.clone()` throws **`CloneNotSupportedException`** at runtime because the JVM checks for the `Cloneable` marker interface first.
2. `super.clone()` performs a **shallow copy**—for primitive `age`, it copies the value directly, whereas for reference field `arr`, it copies the memory reference pointing to the *same* heap array.
:::

---

## 05. What Comes Next?

With **Lesson 1.20**, you now know how `Cloneable` and `Object.clone()` duplicate objects—and how to avoid shallow-copy traps on mutable arrays.

Now look at how every OOP tool you have learned so far (`interfaces`, `generics`, `polymorphism`, and `synchronized` behavior) comes together inside Java's built-in **Collections Framework**. Why did Java replace old standalone classes like `Vector` and `Hashtable` with a unified hierarchy in `java.util`, and how does `Vector` differ from `ArrayList`?

Let's explore the **Java Collections Framework & `ArrayList` vs. `Vector`** next in **Lesson 1.21**.

---

## 06. References & Official Docs

- [Oracle Java 21 API — `java.lang.Cloneable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Cloneable.html)
- [Oracle Java 21 API — `Object.clone()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#clone())

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`Cloneable`** | An empty marker interface signaling JVM permission for `Object.clone()` to clone instances of a class. |
| **Marker interface** | An interface with zero methods used purely to attach metadata/permission to a class at runtime. |
| **Shallow copy** | Copying primitives by value and non-primitives by **reference**, leaving mutable nested objects shared between original and clone. |
| **Deep copy** | Allocating brand-new copies of nested mutable objects/arrays so mutations in the clone never affect the original. |
