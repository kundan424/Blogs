---
title: "Interfaces, Modular Composition (NiceCar) & Abstract Class vs. Interface"
slug: java-oop-interfaces-multiple-inheritance-composition-vs-abstract
subject: backend-distributed-systems
abstract: Solve Java's multiple-inheritance limitation using Engine, Brake, and Media interfaces, fix colliding methods with NiceCar composition, and compare Abstract Classes vs. Interfaces.
tags: [java, oop, interfaces, composition, multiple-inheritance, java-core]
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
  lesson: "1.15"
---

In Lesson 1.14, we saw that an `abstract` class still leaves you locked into single inheritance—a `Car` cannot `extends Engine, Brake, Media`. Wait: what does a real car actually need? It needs to behave like an **Engine** (`start()`, `stop()`, `acc()`), a **Brake** (`brake()`), *and* a **Media** player (`start()`, `stop()`) all at the same time!

Notice also that `Car`, `AudioPlayer`, and `Airplane` are unrelated classes that can still share capabilities like `start()` or `brake()`.

That is why Java provides **Interfaces**—pure behavioral contracts that solve multiple inheritance without the Diamond Problem and unlock clean modular design.

---

## 01. Interface Fundamentals (`Engine`, `Brake`, `Media`)

Think of an `interface` as a contract listing **what** a class must do, leaving out instance state completely. By default inside an interface:
- Every variable is implicitly **`public static final`** (a class-level constant—no mutable object fields!).
- Every method (without `default` or `static`) is implicitly **`public` and `abstract`**.

```java
public interface Engine {
    static final int PRICE = 78000; // Always public static final!

    void start();
    void stop();
    void acc();
}

public interface Brake {
    void brake();
}

public interface Media {
    void start();
    void stop();
}
```

Now look at how `Car` implements all three interfaces at once using **`implements`**:

```java
public class Car implements Engine, Brake, Media {
    @Override
    public void brake() {
        System.out.println("I brake like a normal Car");
    }

    @Override
    public void start() {
        System.out.println("I start engine like a normal Car");
    }

    @Override
    public void stop() {
        System.out.println("I stop engine like a normal Car");
    }

    @Override
    public void acc() {
        System.out.println("I accelerate like a normal Car");
    }
}
```

Wait—why does **`class Car implements Engine, Media`** avoid the Diamond Problem (Lesson 1.9), even though *both* `Engine` and `Media` declare `start()` and `stop()`?!
Because neither interface carries conflicting method bodies or conflicting instance variables! `Car` itself provides **the single implementation** of `start()` and `stop()`, so there is zero ambiguity when Java calls `car.start()` at runtime.

---

## 02. The Collision Problem & Modular Composition (`NiceCar`)

Hold on—look closely at what just happened in `Car` above!

Because `Car` merged `Engine` and `Media` directly into one class, `car.stop()` prints `"I stop engine like a normal Car"`. Now suppose inside `Main` you try:

```java
Media carMedia = new Car();
carMedia.stop(); // Prints: "I stop engine like a normal Car" — oops!
```

Imagine pressing Pause on your car's music player and accidentally **shutting off your car engine on the highway**! Trying to satisfy two colliding methods (`Engine.stop()` vs. `Media.stop()`) inside one single `Car` class breaks separation of concerns.

**The clean fix: Separate Implementation Classes + Composition (`NiceCar`)!**
Instead of forcing one `Car` class to *be* an `Engine` and a `Media` player directly, give each interface its **own dedicated class**, and plug those objects inside `NiceCar` as fields:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Composition in NiceCar: Swappable Components                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                          NiceCar                                │   │
│   │                                                                 │   │
│   │   private Engine engine;   ──────▶ [ PowerEngine ]              │   │
│   │                                    (or upgradeEngine() swaps    │   │
│   │                                     to [ ElectricEngine ]!)     │   │
│   │                                                                 │   │
│   │   private Media player;    ──────▶ [ CDPlayer ]                 │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│   • niceCar.start()       ──▶ delegates to engine.start()               │
│   • niceCar.startMusic()  ──▶ delegates to player.start()               │
│   • niceCar.stopMusic()   ──▶ stops ONLY CDPlayer, NOT the engine!      │
│   • niceCar.upgradeEngine() ─▶ replaces engine at runtime, same car!    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Let's write out those separate classes and `NiceCar`:

```java
public class PowerEngine implements Engine {
    @Override
    public void start() { System.out.println("Power engine start"); }

    @Override
    public void stop() { System.out.println("Power engine stop"); }

    @Override
    public void acc() { System.out.println("Power engine accelerate"); }
}

public class ElectricEngine implements Engine {
    @Override
    public void start() { System.out.println("Electric engine start"); }

    @Override
    public void stop() { System.out.println("Electric engine stop"); }

    @Override
    public void acc() { System.out.println("Electric engine accelerate"); }
}

public class CDPlayer implements Media {
    @Override
    public void start() { System.out.println("Music start"); }

    @Override
    public void stop() { System.out.println("Music stop"); }
}
```

Now look how modular `NiceCar` becomes:

```java
public class NiceCar {
    private Engine engine;
    private Media player = new CDPlayer();

    public NiceCar() {
        this.engine = new PowerEngine();
    }

    public NiceCar(Engine engine) {
        this.engine = engine;
    }

    public void start() {
        engine.start();
    }

    public void stop() {
        engine.stop();
    }

    public void startMusic() {
        player.start();
    }

    public void stopMusic() {
        player.stop();
    }

    // Swap engine at runtime without creating a new NiceCar object!
    public void upgradeEngine() {
        this.engine = new ElectricEngine();
    }
}
```

Test it in `Main`:

```java
NiceCar car = new NiceCar();
car.start();          // Power engine start
car.startMusic();     // Music start
car.upgradeEngine();  // Swaps in ElectricEngine without replacing car!
car.start();          // Electric engine start
```

Look at that payoff: because `NiceCar` holds an **`Engine` interface reference** rather than hardcoding `PowerEngine` everywhere, upgrading from gas to electric takes one method call (`upgradeEngine()`), and `stopMusic()` stops only `CDPlayer` without ever touching the engine!

---

## 03. Abstract Class vs. Interface Comparison

Now that you have built both `abstract class Parent` (Lesson 1.14) and `interface Engine` / `NiceCar`, compare them side by side:

| Feature | Abstract Class | Interface |
| --- | --- | --- |
| **Inheritance Keyword** | `extends` (single class only) | `implements` (multiple interfaces allowed) |
| **State / Variables** | Can hold non-final, mutable instance variables | Implicitly `public static final` constants only |
| **Constructors** | Allowed (called via `super()`) | Not allowed |
| **Method Access Modifiers** | `public`, `protected`, default, or `private` | Implicitly `public` *(prior to Java 9 private helpers)* |
| **Typical Relationship** | Tightly related classes sharing state (`Parent` → `Son`) | Unrelated classes sharing capabilities (`Car`, `CDPlayer`) |

:::callout{type="tip" title="Rule of Thumb: When to Pick Which?"}
- Use an **`abstract class`** when classes share an **IS-A** family relationship *plus* shared state/fields (like `age` or `VALUE` in `Parent` → `Son`).
- Use an **`interface`** when unrelated classes share a **CAN-DO** capability (`Engine`, `Brake`, `Media`, `Comparable`), when you need **multiple inheritance**, or when you want swappable modular components like `NiceCar`.
:::

---

## 04. Quick Check

1. Why do interface variables automatically become `public static final` constants?
2. Why was `NiceCar` holding `private Engine engine;` better than `class Car implements Engine, Media`?

:::solution{title="Check Your Answers"}
1. Because interfaces cannot be instantiated (they have no constructors or object instances on the heap), so they cannot store per-object instance fields—only class-level `static final` constants.
2. In `Car`, colliding methods (`Engine.stop()` and `Media.stop()`) collapsed into one implementation. Using separate `PowerEngine` and `CDPlayer` classes composed inside `NiceCar` keeps engine control separate from media control and lets you swap `PowerEngine` for `ElectricEngine` at runtime.
:::

---

## 05. What Comes Next?

What happens if one interface wants to inherit from another interface (`B extends A`), or if Java library authors want to add a new method to `List` or `Engine` in Java 8+ **without breaking millions of classes** already implementing that interface?

We wrap up Lecture 5 and Module 01 with **interface inheritance, `default`/`static` interface methods, access rules, and nested interfaces** in **Lesson 1.16**.

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Interfaces](https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html)
- [Oracle Java Tutorials — Abstract Methods and Classes (Abstract Classes vs. Interfaces)](https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`interface`** | A contract of capabilities whose methods default to `public abstract` and fields default to `public static final`. |
| **`implements`** | Keyword used by a class to adopt one or more interfaces and provide concrete bodies for their methods. |
| **Composition** | Building a class (`NiceCar`) out of component objects (`Engine`, `Media`) held as fields rather than inheriting everything directly. |
| **Multiple inheritance (via interfaces)** | Implementing multiple independent interfaces in one class (`implements Engine, Brake, Media`) without Diamond Problem ambiguity. |
