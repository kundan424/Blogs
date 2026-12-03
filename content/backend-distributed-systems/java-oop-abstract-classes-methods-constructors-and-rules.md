---
title: "Abstract Classes & Abstract Methods: Contracts, Constructors & Rules"
slug: java-oop-abstract-classes-methods-constructors-and-rules
subject: backend-distributed-systems
abstract: Understand why abstract methods define what children must do without saying how, explore abstract class constructors and static/final rules, and see why abstract classes still allow single inheritance only.
tags: [java, oop, abstract-classes, abstraction, super, java-core]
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
  lesson: "1.14"
---

In Lesson 1.10, we built a `Shapes` parent class with `void area() { System.out.println("I am in Shapes"); }` so `Circle`, `Square`, and `Triangle` could override `area()`. Look closely at that parent method: `"I am in Shapes"` didn't actually compute *any* area—it was just a dummy placeholder!

Think about that in real software: if a `Parent` class defines `career()` and `partner()`, every child (`Son`, `Daughter`) is going to pick a totally different career and partner. Writing a fake body inside `Parent` makes no sense—yet you still want Java to **force** every subclass to implement `career()` and `partner()`!

That is why Java gives us **`abstract` methods** and **`abstract` classes**—our first concrete tool for **Abstraction** (Lesson 1.11).

---

## 01. Defining Contracts Without Implementation (`abstract`)

An **`abstract` method** has a method signature followed directly by a semicolon `;`—**zero `{ ... }` body**. You are telling every subclass: *"Here is **what** you must be able to do; I leave **how** you do it completely up to you."*

One strict rule follows right away: **if a class contains even one `abstract` method, the class itself must also be declared `abstract`.**

```java
public abstract class Parent {
    int age;
    final int VALUE;

    public Parent(int age) {
        this.age = age;
        this.VALUE = 32456789;
    }

    static void hello() {
        System.out.println("Hey, hello from Parent!");
    }

    void normal() {
        System.out.println("This is a normal concrete method.");
    }

    // Abstract methods: NO body — subclasses MUST override these
    abstract void career();
    abstract void partner();
}
```

Now look at how `Son` and `Daughter` extend `Parent` cleanly:

```java
public class Son extends Parent {
    public Son(int age) {
        super(age); // Calls Parent(int age) constructor!
    }

    @Override
    void career() {
        System.out.println("I am going to be a doctor");
    }

    @Override
    void partner() {
        System.out.println("I love Pepper Potts");
    }
}

public class Daughter extends Parent {
    public Daughter(int age) {
        super(age);
    }

    @Override
    void career() {
        System.out.println("I am going to be a coder");
    }

    @Override
    void partner() {
        System.out.println("I love Iron Man");
    }
}
```

Notice what happens if `Son` forgets to override *either* `career()` or `partner()`: Java stops compiling immediately unless you mark `Son` itself `abstract` too! That guarantee prevents half-finished subclasses from sneaking into your project.

---

## 02. Rules, Restrictions & Capabilities of Abstract Classes

Even though `abstract class Parent` looks special, most Java rules you learned earlier still apply cleanly—plus a few critical restrictions interviewers ask all the time:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│               What an Abstract Class CAN and CANNOT Do                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ✅ ALLOWED in abstract class Parent                                   │
│      • Constructors (Parent(int age))  ──▶ called via super(age)        │
│      • Static methods (static hello()) ──▶ called via Parent.hello()    │
│      • Final fields & concrete methods ──▶ inherited by Son/Daughter    │
│      • Parent reference to child obj   ──▶ Parent d = new Daughter(28); │
│                                                                         │
│   ❌ FORBIDDEN                                                          │
│      • new Parent(45)                  ──▶ cannot instantiate directly  │
│      • abstract Parent()               ──▶ no abstract constructors     │
│      • abstract static void foo()      ──▶ static cannot be overridden  │
│      • final abstract class Parent     ──▶ final blocks extending!      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Let's understand the **why** behind each rule so you never have to memorize a list blindly:

### 1. Why Is `new Parent(45)` Forbidden, While `Parent mom = new Daughter(28);` Works?

- If Java let you create `Parent p = new Parent(45);` and then call `p.career()`, what would run? **`career()` has no body!** Creating an incomplete object directly is impossible.
- However, writing **`Parent mom = new Daughter(28);`** works perfectly! Remember Lesson 1.10 (Dynamic Method Dispatch): `Parent` simply serves as the **reference type** telling the compiler `career()` exists, while the actual heap object is a complete **`Daughter`**, so `mom.career()` runs `Daughter`'s implementation at runtime.

### 2. Why Can Abstract Classes Have Constructors (Just Not `abstract` Constructors)?

Students often wonder: *"If I can't run `new Parent(45)`, why does `Parent` allow a constructor `Parent(int age)`?"*
Because **`Son` and `Daughter` call `super(age)`** when *their* constructors run! `Parent` still holds shared instance state (`age`, `final int VALUE`), so its constructor is needed to initialize those fields whenever a child object is built. Conversely, `abstract` constructors make zero sense because constructors cannot be inherited or overridden.

### 3. Why Are `abstract static` Methods and `final abstract` Classes Illegal?

- **`abstract static` fails:** An `abstract` method *must* be overridden in a child class, whereas `static` methods **cannot be overridden** (Lesson 1.10). Those two keywords directly contradict each other! Meanwhile, regular **concrete `static` methods** (`Parent.hello()`) *are* completely allowed because they belong to the class and already have a body.
- **`final abstract` fails:** `abstract` exists specifically so subclasses can extend it; `final` on a class exists specifically to stop any subclass from extending it!

### 4. The Single-Inheritance Catch

One limit stays unchanged from Lesson 1.9: **a child class can still `extends` only ONE abstract class** (`Son extends Parent`). If you need one class to adopt multiple independent contracts at the same time (like `Engine`, `Brake`, and `Media`), abstract classes alone cannot do it.

:::solution{title="Checkpoint: Can an abstract class exist with ZERO abstract methods inside it?"}
Yes! Marking a class `abstract` even when all of its methods already have concrete bodies is completely valid—developers occasionally do this when they want to allow subclassing (`extends`) while blocking callers from doing `new BaseClass()` directly.
:::

---

## 03. Quick Check

1. Why does `Parent p = new Parent(30);` fail, while `Parent d = new Daughter(28); d.career();` runs cleanly?
2. Why does Java allow concrete `static` methods inside an `abstract class`, yet forbid `abstract static` methods?

:::solution{title="Check Your Answers"}
1. `new Parent(30)` tries to instantiate a class with unimplemented `abstract` methods (impossible to execute). `Parent d = new Daughter(28)` instantiates a concrete `Daughter` object and uses `Parent` only as the reference type, dispatching `d.career()` to `Daughter` at runtime.
2. Concrete `static` methods already have a body and belong to `Parent` directly (`Parent.hello()`). An `abstract static` method would require overriding in subclasses, which Java forbids for `static` methods.
:::

---

## 04. What Comes Next?

Abstract classes work great when tightly related classes (`Parent`, `Son`, `Daughter`) share state like `age` and `VALUE`. But remember Lesson 1.9: Java refuses multiple inheritance with classes (`extends A, B`), and abstract classes still count as single-inheritance classes.

How do we let unrelated classes adopt **multiple contracts at once** and swap components cleanly at runtime? That is **Interfaces** (and modular composition), coming right up in **Lesson 1.15**.

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Abstract Methods and Classes](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)
- [Oracle Java Tutorials — Polymorphism & Subclasses](https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html)

---

## 06. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`abstract` method** | A method declared with a signature only and no body (`abstract void career();`), forcing concrete subclasses to implement it. |
| **`abstract` class** | A class declared `abstract` that cannot be instantiated directly with `new` and serves as a base blueprint/contract for subclasses. |
| **Concrete subclass** | A non-abstract child class (`Son`, `Daughter`) that implements every inherited `abstract` method and can be instantiated with `new`. |
