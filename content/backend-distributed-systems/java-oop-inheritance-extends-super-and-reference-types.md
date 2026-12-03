---
title: "Inheritance Fundamentals, super & Reference vs. Object Type"
slug: java-oop-inheritance-extends-super-and-reference-types
subject: backend-distributed-systems
abstract: Learn why inheritance exists using Box and BoxWeight, how super() chains parent constructors, why private parent fields stay hidden, and why the reference type controls member access.
tags: [java, oop, inheritance, super, extends, java-core]
published: true
publishDate: Dec 02, 2026
updatedDate: Dec 02, 2026
readTime: 10m read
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
  lesson: "1.8"
---

Up to Lesson 1.7, every class we built lived in its own bubble—`Student`, `Human`, `Singleton`. Now imagine you already wrote and tested a `Box` class with length (`l`), height (`h`), and width (`w`). Next week, your shipping team asks for a **`BoxWeight`** class that needs all three dimensions *plus* a `weight` field.

Would you copy-paste every field and constructor from `Box` into `BoxWeight`? If you did, fixing one bug later would mean editing ten copied files!

That is why **Inheritance**—the first of OOP's four core pillars—exists. Let's build `BoxWeight` on top of `Box`, trace how `super` wires parent constructors together, and uncover one rule about reference types vs. object types that clears up most Java inheritance errors.

---

## 01. Base vs. Derived Classes (`extends`)

Think of inheritance like passing traits from parent to child: the child already gets everything the parent owns, and then adds specialized features of its own.

In Java:
- The **parent class** (superclass / base class) holds the shared fields and methods (`Box`).
- The **child class** (subclass / derived class) uses **`extends`** to inherit those members and add extra ones (`BoxWeight`).

```java
public class Box {
    double l;
    double h;
    double w;

    Box() {
        this.l = -1;
        this.h = -1;
        this.w = -1;
    }

    Box(double side) {
        this.l = side;
        this.h = side;
        this.w = side;
    }

    Box(double l, double h, double w) {
        this.l = l;
        this.h = h;
        this.w = w;
    }

    Box(Box old) {
        this.l = old.l;
        this.h = old.h;
        this.w = old.w;
    }
}
```

Now look at how clean `BoxWeight` becomes when it `extends Box`:

```java
public class BoxWeight extends Box {
    double weight;

    public BoxWeight() {
        this.weight = -1;
    }

    public BoxWeight(double l, double h, double w, double weight) {
        super(l, h, w); // Calls Box(double l, double h, double w) FIRST!
        this.weight = weight;
    }
}
```

Notice what happens when you create `BoxWeight box3 = new BoxWeight(2, 3, 4, 8);`:
Even though `BoxWeight` only declared `double weight;`, you can access `box3.l`, `box3.h`, `box3.w`, **and** `box3.weight`!

### Why `super(l, h, w)` Runs First (Constructor Chaining)

Why can't you skip calling `super(...)`, or put `super(l, h, w)` at the bottom of the child constructor?
Think of building a two-story house: you cannot hang curtains on the second floor before the ground floor foundation exists. Because `BoxWeight` depends on `Box`'s state (`l`, `h`, `w`), **the parent class constructor must finish initializing its parts before the child constructor sets its own fields.**

If you forget to write `super(...)` explicitly (like in `BoxWeight()` above), Java silently inserts `super();` (calling the parent's no-arg constructor) on the very first line for you.

### What About `private` Fields in the Parent Class?

Suppose someone marks `private double l;` inside `Box`. Does `BoxWeight` still contain `l` inside its heap object?

**Yes!** When `super(l, h, w)` runs `Box`'s constructor, `this.l = l` initializes `l` inside that object in memory. However, inside `BoxWeight.java`, trying to write `this.l` or `box3.l` will **fail to compile**.

Why? **`private` restricts access to the exact class file where the field was declared (`Box.java`), not even its subclasses can touch it directly.** Only `Box`'s own constructors or methods can read or set `l`.

---

## 02. Reference Type vs. Object Type (The Rule That Explains Everything)

Look carefully at these two lines. One compiles cleanly, and the other fails with a compile error. Before reading the explanation, guess which is which:

```java
Box box5 = new BoxWeight(2, 3, 4, 8);      // Line A
// BoxWeight box6 = new Box(2, 3, 4);      // Line B
```

Here is the most important rule in Java inheritance:

> **The type of the REFERENCE variable (`Box`), NOT the type of the object in heap memory (`BoxWeight`), decides which fields and methods you are allowed to access.**

Let's draw what happens on both lines:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Reference Variable Type Controls Accessible Members         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Line A: Box box5 = new BoxWeight(2, 3, 4, 8);                          │
│                                                                         │
│  Stack Reference (Type: Box)        Heap Object (Type: BoxWeight)       │
│  ┌─────────────────────────┐        ┌──────────────────────────────┐    │
│  │ box5 (knows ONLY Box    │ ─────▶ │ Box part:   l=2, h=3, w=4    │    │
│  │       members: l, h, w) │        │ Child part: weight=8         │    │
│  └─────────────────────────┘        └──────────────────────────────┘    │
│    • box5.l        -> OK! (defined on Box)                              │
│    • box5.weight   -> COMPILE ERROR! (Box reference doesn't see weight) │
│                                                                         │
│  Line B: BoxWeight box6 = new Box(2, 3, 4);   ❌ COMPILE ERROR          │
│                                                                         │
│  Stack Reference (Type: BoxWeight)  Heap Object (Type: Box)             │
│  ┌─────────────────────────┐        ┌──────────────────────────────┐    │
│  │ box6 (promises weight!) │ ──X──▶ │ Box only: l=2, h=3, w=4      │    │
│  └─────────────────────────┘        │ (NO weight exists in heap!)  │    │
│                                     └──────────────────────────────┘    │
│    Why illegal? Box's constructor knows NOTHING about weight, so        │
│    box6.weight would point to nonexistent memory!                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Look how logical both errors are:
- **Line A (`Box box5 = new BoxWeight(...)`) is valid**, because every `BoxWeight` *is* a `Box`. However, because `box5`'s type is `Box`, writing `box5.weight` causes a compile error—the `Box` view only guarantees `l`, `h`, and `w`.
- **Line B (`BoxWeight box6 = new Box(...)`) is forbidden**, because a `BoxWeight` reference promises callers that `box6.weight` exists. Since you called `new Box(...)`, the parent constructor has zero idea `weight` even exists and never initialized it! You cannot assign a parent object to a child reference.

---

## 03. Two Jobs of `super`, Copy Constructors & The `Object` Root

Beyond calling a parent constructor, `super` actually has **two** practical uses in Java:

### Use 1: Calling the Immediate Parent Constructor (`super(...)`)

Every class in Java—even `Box`, which has no visible `extends` clause—secretly extends **`java.lang.Object`** at the top of the tree. So when `Box` calls its implicit `super()`, it is invoking `Object()`'s constructor!

And when you write `super(other)` inside a **copy constructor**:

```java
// Inside BoxWeight.java
BoxWeight(BoxWeight other) {
    super(other); // Passes BoxWeight 'other' to Box(Box old)!
    this.weight = other.weight;
}
```

Wait—why does `super(other)` work when `other` is type `BoxWeight`, while `Box`'s constructor parameter is `Box(Box old)`?
Because of the **exact rule you just learned on Line A**! Inside `Box(Box old)`, Java effectively runs `Box old = other;`—a superclass reference (`Box old`) pointing to a subclass object (`BoxWeight other`). `Box(Box old)` only needs `old.l`, `old.h`, and `old.w`, which `Box` completely knows about.

### Use 2: Disambiguating Parent Fields (`super.fieldName`)

Suppose *both* `Box` and `BoxWeight` happen to declare a variable with the exact same name—say `double weight;`—and inside `BoxWeight` you want to read the parent's `weight` specifically:

```java
System.out.println(this.weight);  // Reads BoxWeight's weight
System.out.println(super.weight); // Reads Box's (immediate parent's) weight
```

If there is no naming clash, `this.l` and `super.l` refer to the same inherited field. When names collide, `super.` explicitly points one level up to the parent class.

:::solution{title="Checkpoint: Can super(l, h, w) sit on line 2 after this.weight = weight;?"}
No. Java enforces that `super(...)` (or `this(...)` for constructor chaining within the same class) **must be the very first statement** inside a constructor. The parent object state must be constructed before the subclass adds its own state.
:::

---

## 04. Quick Check

1. Given `Box box = new BoxWeight(2, 3, 4, 8);`, why does `System.out.println(box.weight);` fail to compile?
2. Why does `BoxWeight box = new Box(2, 3, 4);` fail to compile?
3. When both parent and child declare a field named `weight`, how do you read the parent's copy from inside the child class?

:::solution{title="Check Your Answers"}
1. Because the **reference variable type** (`Box`) decides what members are visible at compile time, and `Box` does not declare `weight`.
2. Because `BoxWeight` promises access to `weight`, which `new Box(...)` does not allocate or initialize.
3. By writing **`super.weight`**, which explicitly skips the child's shadowed field and reads the immediate parent's field.
:::

---

## 05. What Comes Next?

So far we have linked two classes: `Box` → `BoxWeight`. What happens when we add a third tier like `BoxPrice`, or multiple children like `BoxColor`? And why does Java famously **refuse** to let one class extend two parent classes at the same time?

We cover **all types of inheritance in Java and the Diamond Problem** next in **Lesson 1.9**.

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Inheritance (`extends` & Subclasses)](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html)
- [Oracle Java Tutorials — Using the Keyword `super`](https://docs.oracle.com/javase/tutorial/java/IandI/super.html)
- [Oracle Java 21 API — `java.lang.Object`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Inheritance** | An OOP mechanism where a subclass acquires fields and methods from a superclass using `extends`. |
| **Superclass (Parent)** | The base class whose properties and behaviors are inherited by another class (`Box`). |
| **Subclass (Child)** | The derived class that inherits from a parent and adds specialized fields or methods (`BoxWeight`). |
| **`super` keyword** | Used as `super(...)` to invoke the parent class constructor, or `super.member` to access a parent member. |
| **Constructor chaining** | Calling constructors up the inheritance hierarchy via `super(...)` so every layer initializes in order from `Object` down. |
| **`java.lang.Object`** | The universal root superclass in Java; every class implicitly extends `Object` if no other `extends` is written. |
