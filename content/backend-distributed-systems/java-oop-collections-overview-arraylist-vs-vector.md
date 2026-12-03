---
title: "Java Collections Framework Overview & ArrayList vs. Vector"
slug: java-oop-collections-overview-arraylist-vs-vector
subject: backend-distributed-systems
abstract: See why the Java Collections Framework unified legacy classes under Iterable, Collection, and List inside java.util, and compare ArrayList vs. thread-safe Vector.
tags: [java, oop, collections, arraylist, vector, java-core]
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
  lesson: "1.21"
---

Back in Lesson 1.17, we spent dozens of lines writing `CustomArrayList<T>` just to hold a resizable list with `.add()`, `.get()`, and `.remove()`. Now imagine having to write your own linked list, stack, queue, and hash map from scratch for every project!

Before Java added the **Collections Framework**, early Java already had standalone classes like `Vector`, `Hashtable`, and raw arrays—but every one of them invented different method names (`addElement()`, `put()`, `.length`) and shared no common parent contract. If you switched from one container to another, you had to rewrite your entire code!

The **Java Collections Framework** inside `java.util` fixed that chaos cleanly using the exact **Interfaces** and **Polymorphism** rules you learned in Module 01.

---

## 01. The Core Collections Hierarchy (`Iterable` → `Collection` → `List`)

Instead of letting every container class go its own way, Java organized data structures under a shared tree of **interfaces** (`Collection`, `List`, `Set`, `Queue`) backed by concrete **implementations** (`ArrayList`, `LinkedList`, `Vector`, `Stack`, `PriorityQueue`):

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Java Collections Hierarchy (Core Interfaces)                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                              Iterable<T>                                │
│                                   │ (for-each support)                  │
│                                   ▼                                     │
│                             Collection<E>                               │
│                  add(), remove(), size(), isEmpty(),                    │
│                  contains(), clear()                                    │
│             ┌─────────────────────┼─────────────────────┐               │
│             ▼                     ▼                     ▼               │
│          List<E>               Set<E>               Queue<E>            │
│   ┌─────────┼─────────┐           │                     │               │
│   ▼         ▼         ▼           ▼                     ▼               │
│ ArrayList LinkedList Vector    HashSet            PriorityQueue         │
│                        │       TreeSet            ArrayDeque            │
│                        ▼                                                │
│                      Stack                                              │
│                                                                         │
│   (Note: Map<K, V> — HashMap, TreeMap — is part of the framework        │
│    for key-value pairs, sitting alongside Collection cleanly.)          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Look how smart that OOP architecture is:
1. **`Iterable` → `Collection`:** Because `Collection` extends `Iterable`, every `List`, `Set`, and `Queue` supports enhanced `for (var item : list)` loops automatically—and shares universal methods like `add()`, `remove()`, `size()`, `isEmpty()`, `contains()`, and `clear()`.
2. **Polymorphic Instantiation (`List<Integer>`):** Watch what happens when we declare variables using the **`List`** interface type instead of the concrete class:

```java
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        List<Integer> list2 = new LinkedList<>();

        list2.add(34);
        list2.add(78);
        list2.add(55);
        list2.add(89);

        System.out.println(list2); // [34, 78, 55, 89]
    }
}
```

Why write **`List<Integer> list2 = new LinkedList<>();`** instead of `LinkedList<Integer> list2 = new LinkedList<>();`?
Remember Lesson 1.10 and Lesson 1.15! Typing `list2` against the **`List`** interface decouples the rest of your code from `LinkedList`—if later you decide `new ArrayList<>()` gives better performance, you change **one constructor call** on the right side (`new ArrayList<>()`), and every `.add()`, `.get()`, and `.size()` call keeps compiling unchanged!

---

## 02. `Vector` vs. `ArrayList` & Synchronization

Right alongside `ArrayList` and `LinkedList` sits **`Vector`**, which also implements `List<E>`:

```java
List<Integer> vector = new Vector<>();
vector.add(45);
vector.add(5);
vector.add(15);
vector.add(56);

System.out.println(vector); // [45, 5, 15, 56]
```

Both `ArrayList` and `Vector` use resizable arrays internally and share the same `List` methods—so what makes them different? **Thread synchronization!**

| Feature | `ArrayList` | `Vector` |
| --- | --- | --- |
| **Thread Safety** | **Not synchronized** (non-thread-safe) | **Synchronized** (thread-safe) |
| **Concurrent Access** | Multiple threads can read/modify the list simultaneously | Only **one thread** can access it at a time (other threads wait for the lock) |
| **Performance** | **Faster** in single-threaded code (zero locking overhead) | **Slower** due to thread-synchronization overhead on every call |

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             ArrayList vs. Vector Under Multiple Threads                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ArrayList (Unsynchronized)          Vector (Synchronized Lock)        │
│   Thread 1 ──▶ ┌───────────┐          Thread 1 ──▶ [LOCK] ┌──────────┐  │
│                │ ArrayList │                              │  Vector  │  │
│   Thread 2 ──▶ └───────────┘          Thread 2 ──(waits)  └──────────┘  │
│   (Both run together -> fast!)        (Only 1 thread enters -> slower)  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Practical rule:** Always default to **`ArrayList`** unless multiple threads actually mutate the same list concurrently—why pay synchronization locking cost when only one thread runs your method? (And even when you *do* need multi-threaded lists in modern production Java, `CopyOnWriteArrayList` or `Collections.synchronizedList` is usually preferred over legacy `Vector`.)

:::solution{title="Checkpoint: Why doesn't Map<K, V> extend the Collection interface?"}
`Collection<E>` stores single elements (`add(E)`). `Map<K, V>` stores **key-value pairs** (`put(K, V)`), so an `add(E)` signature would make no sense on a map. Instead, `Map` sits cleanly alongside `Collection` inside `java.util` and exposes views like `.keySet()`, `.values()`, and `.entrySet()` (which *do* implement `Set` and `Collection`!).
:::

---

## 03. Quick Check

1. What are two benefits of writing `List<Integer> items = new ArrayList<>();` instead of `ArrayList<Integer> items = new ArrayList<>();`?
2. Why is `ArrayList` normally faster than `Vector`?

:::solution{title="Check Your Answers"}
1. You program against the `List` contract (abstraction) and decouple callers from `ArrayList`—making it easy to swap `new LinkedList<>()` later in one place without touching code that uses `items`.
2. `ArrayList` is **not synchronized**, avoiding the lock acquisition/release overhead that `Vector` pays on every method call.
:::

---

## 04. What Comes Next?

So far we have used classes to model unbounded entities (`Student`, `Box`, `Human`). What if you need a variable that can **only** hold one of a small fixed set of constants—like the seven days of the week, HTTP methods, or order statuses (`PENDING`, `SHIPPED`, `DELIVERED`)?

In the final lesson of Module 01, we examine **Java Enums (`enum`)—how they act like fixed constant objects, why they can't extend classes, and how their constructors run** in **Lesson 1.22**.

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Introduction to Collections](https://docs.oracle.com/javase/tutorial/collections/intro/index.html)
- [Oracle Java 21 API — `java.util.Collection`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html)
- [Oracle Java 21 API — `java.util.List`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)
- [Oracle Java 21 API — `java.util.Vector`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Vector.html)

---

## 06. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Collections Framework** | Unified hierarchy of interfaces (`Collection`, `List`, `Set`, `Queue`, `Map`) and implementations in `java.util`. |
| **Polymorphic instantiation** | Storing a concrete object (`new ArrayList<>()`) inside a parent interface reference (`List<Integer>`). |
| **Synchronized (`Vector`)** | Thread-safe access where only one thread can enter a method at a time using a lock, trading speed for safety. |
