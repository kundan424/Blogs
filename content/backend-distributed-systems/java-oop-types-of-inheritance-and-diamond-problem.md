---
title: "Types of Inheritance in Java & Why Multiple Inheritance Uses Interfaces"
slug: java-oop-types-of-inheritance-and-diamond-problem
subject: backend-distributed-systems
abstract: Build Single, Multilevel (BoxPrice), and Hierarchical (BoxColor) inheritance chains, and see why Java forbids multiple class inheritance (the Diamond Problem) in favor of interfaces.
tags: [java, oop, inheritance, diamond-problem, interfaces, java-core]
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
  lesson: "1.9"
---

In Lesson 1.8, we connected `BoxWeight` directly to `Box` using `extends` and `super(...)`. In real software, hierarchies rarely stop at two classes—an e-commerce shipping system might price boxes based on dimensions *and* weight, or track colored boxes separately from heavy boxes.

Depending on how classes connect to each other, Java groups inheritance into **five classic patterns**. Three of them work directly with `extends`, while two are intentionally blocked for classes—for a very clever reason called the **Diamond Problem**.

---

## 01. The Three Inheritance Types Supported with Classes

Let's extend our `Box` family to see all three supported shapes in action:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│               Supported Class Inheritance Shapes in Java                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. Single              2. Multilevel              3. Hierarchical     │
│                                                                         │
│     ┌─────┐                 ┌─────┐                    ┌─────┐          │
│     │ Box │                 │ Box │                    │ Box │          │
│     └──┬──┘                 └──┬──┘                    └──┬──┘          │
│        │                       │                    ┌─────┴─────┐       │
│        ▼                       ▼                    ▼           ▼       │
│  ┌───────────┐           ┌───────────┐        ┌───────────┐ ┌────────┐  │
│  │ BoxWeight │           │ BoxWeight │        │ BoxWeight │ │BoxColor│  │
│  └───────────┘           └─────┬─────┘        └───────────┘ └────────┘  │
│                                │                                        │
│                                ▼                                        │
│                          ┌───────────┐                                  │
│                          │ BoxPrice  │                                  │
│                          └───────────┘                                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1. Single Inheritance

One child class extends one parent class. We already built this in Lesson 1.8: **`BoxWeight extends Box`**.

### 2. Multilevel Inheritance

A child class becomes the parent of another child class, forming a chain: **`Box` → `BoxWeight` → `BoxPrice`**.

Look at how `super(...)` chains all the way up the ladder—every constructor calls its **immediate** parent, not its grandparent:

```java
public class BoxPrice extends BoxWeight {
    double cost;

    BoxPrice() {
        super();          // Calls BoxWeight() -> which calls Box()
        this.cost = -1;
    }

    BoxPrice(BoxPrice other) {
        super(other);     // Passes BoxPrice to BoxWeight(BoxWeight other) -> Box(Box old)
        this.cost = other.cost;
    }

    public BoxPrice(double l, double h, double w, double weight, double cost) {
        super(l, h, w, weight); // Calls BoxWeight(l, h, w, weight) -> Box(l, h, w)
        this.cost = cost;
    }

    public BoxPrice(double side, double weight, double cost) {
        super(side, weight);    // Reuses BoxWeight(side, weight) -> Box(side)
        this.cost = cost;
    }
}
```

Notice the elegance here: `BoxPrice` knows nothing about `Box`'s internal setup; it simply passes dimensions and `weight` one step up to `BoxWeight` via `super(...)`, and `BoxWeight` passes `l, h, w` one step further up to `Box`.

### 3. Hierarchical Inheritance

Multiple sibling classes share the **same** parent class. For example, suppose our warehouse now tracks painted boxes (`BoxColor`) alongside weighted boxes (`BoxWeight`):

```java
public class BoxColor extends Box {
    String color;
    // Inherits l, h, w directly from Box, completely independent of BoxWeight
}
```

Both `BoxWeight` and `BoxColor` inherit from `Box`, yet neither knows anything about the other—changes in `BoxWeight` stay isolated from `BoxColor`.

---

## 02. Multiple & Hybrid Inheritance: Why Java Forbids `class C extends A, B`

Now ask yourself: what if a class tried to inherit from **two parent classes at the same time**?

- **Multiple Inheritance:** One class has two or more direct superclasses (`class C extends A, B`).
- **Hybrid Inheritance:** Combining single/hierarchical and multiple inheritance in the same diagram.

In languages like C++, you can inherit from two classes directly. **In Java, `class C extends A, B` is a compile-time error.** Why did Java's creators say no?

Imagine `Class A` and `Class B` both define a variable `int n` (say `n = 5` in `A`, `n = 10` in `B`) or a method `void show()`. Now `Class C` tries to extend both `A` and `B`, and someone calls `c.show()`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Why Multiple Class Inheritance Fails (Ambiguity)            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│         Class A (n = 5, show())         Class B (n = 10, show())        │
│                    \                             /                      │
│                     \                           /                       │
│                      ▼                         ▼                        │
│                      Class C extends A, B   ❌ COMPILE ERROR             │
│                                                                         │
│         Which n? Which show()? A's version or B's version?              │
│         If both A and B inherit from a common grandparent (making a     │
│         diamond shape), constructors and fields clash even worse        │
│         (the "Diamond Problem").                                        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Java prioritizes simplicity and zero ambiguity over allowing two conflicting parent implementations on a single class.

### How Does Java Solve This? Interfaces!

Wait—what if you genuinely *need* one class to behave like two different things (for example, a `SmartPhone` that is both a `Camera` and a `MusicPlayer`)?

Java handles **Multiple** and **Hybrid** inheritance cleanly using **Interfaces** (`implements Camera, MusicPlayer`) instead of extending multiple classes (`extends`). Why don't interfaces cause the same conflict? Because interfaces define *contracts* (what methods a class must support) rather than inheriting colliding instance state and parent fields!

We will dive deeply into interfaces and abstract classes right after we cover polymorphism and encapsulation.

:::solution{title="Checkpoint: Can a class be BOTH Multilevel and Hierarchical at the same time?"}
Yes! For instance, `BoxWeight extends Box` and `BoxColor extends Box` (Hierarchical), while `BoxPrice extends BoxWeight` continues downward from `BoxWeight` (Multilevel). As long as **no class extends more than one direct parent class**, Java compiles the tree cleanly.
:::

---

## 03. Quick Check

1. In `BoxPrice` → `BoxWeight` → `Box`, which constructor does `BoxPrice`'s `super(...)` call directly?
2. Why does Java disallow `class Child extends ParentA, ParentB`, and what feature does Java provide instead?

:::solution{title="Check Your Answers"}
1. Its immediate parent's constructor (`BoxWeight`), which in turn calls `Box`'s constructor via its own `super(...)`.
2. To prevent **ambiguity** (the **Diamond Problem**) when two parent classes define conflicting fields or method implementations. Java solves multiple type inheritance cleanly using **Interfaces**.
:::

---

## 04. What Comes Next?

We have seen how subclasses inherit and extend parent classes cleanly. Now suppose a parent class (`Shapes`) and its child classes (`Circle`, `Square`, `Triangle`) all define a method with the exact same name—say `area()`. How does Java decide which `area()` runs, and when?

That is **Polymorphism** (Compile-Time Overloading vs. Runtime Dynamic Dispatch), covered next in **Lesson 1.10**.

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Inheritance (`extends` & Class Hierarchies)](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html)
- [Oracle Java Tutorials — Multiple Inheritance of State, Implementation, and Type](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html)

---

## 06. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Single inheritance** | A 1-to-1 chain where one subclass extends one superclass (`BoxWeight extends Box`). |
| **Multilevel inheritance** | A chain of 3+ levels where a child class serves as parent to another child (`Box → BoxWeight → BoxPrice`). |
| **Hierarchical inheritance** | Two or more sibling classes extending the same parent class (`BoxWeight` and `BoxColor` both extend `Box`). |
| **Multiple inheritance** | One class inheriting directly from two or more classes; forbidden via `extends` in Java, supported via interfaces. |
| **Hybrid inheritance** | A mix of single/hierarchical and multiple inheritance; disallowed via classes, achieved via interfaces. |
| **Diamond problem** | The ambiguity that arises when a class inherits from two parents that share a common ancestor or conflicting methods/fields. |
