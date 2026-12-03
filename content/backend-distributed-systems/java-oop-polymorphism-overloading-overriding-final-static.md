---
title: "Polymorphism: Overloading, Dynamic Method Dispatch, final & static"
slug: java-oop-polymorphism-overloading-overriding-final-static
subject: backend-distributed-systems
abstract: Master Java polymorphism using Shapes, Circle, and Square—comparing compile-time overloading and type promotion with runtime @Override dynamic dispatch, final, and static rules.
tags: [java, oop, polymorphism, overriding, overloading, dynamic-dispatch, java-core]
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
  lesson: "1.10"
---

In Lesson 1.8, we proved that the **reference type** decides which fields and methods you are allowed to call (`Box box5 = new BoxWeight(...)`). Now let's ask the natural follow-up question: what happens when **both** the parent class and child class define the **exact same method**—say `area()`?

Imagine modeling shapes: `Shapes` is the parent, and `Circle`, `Square`, and `Triangle` all inherit from `Shapes` and define their own `area()`. One method name—`area()`—behaving differently depending on the shape. That is **Polymorphism** (*poly* = "many", *morphism* = "ways to represent").

In Java, polymorphism shows up in two completely different ways—one decided **while compiling**, and the other decided **while running**.

---

## 01. Compile-Time vs. Runtime Polymorphism at a Glance

| Type | Also Known As | Mechanism | Resolved When? | Core Rules |
| --- | --- | --- | --- | --- |
| **Compile-Time** | Static Polymorphism / Early Binding | **Method / Constructor Overloading** | At **compile time** | Same method name with different parameter **count**, **types**, or **order** (includes automatic type promotion, e.g., `int` → `double`). |
| **Runtime** | Dynamic Polymorphism / Late Binding | **Method Overriding** (`@Override`) | At **runtime** via Dynamic Method Dispatch | Child redefines a parent method with the **exact same signature**; the **heap object type** decides which version runs. |

---

## 02. Compile-Time Polymorphism: Method & Constructor Overloading

Suppose you are writing a `Numbers` calculator class and want a `sum(...)` method that works whether someone passes two `int`s, three `int`s, or a `double` and an `int`.

Instead of inventing clunky names like `sumTwoInts()` and `sumThreeInts()`, Java lets you **overload** `sum` with different parameter lists:

```java
public class Numbers {
    double sum(double a, int b) {
        return a + b;
    }

    int sum(int a, int b) {
        return a + b;
    }

    int sum(int a, int b, int c) {
        return a + b + c;
    }

    public static void main(String[] args) {
        Numbers obj = new Numbers();

        System.out.println(obj.sum(2, 3));       // Calls sum(int, int)
        System.out.println(obj.sum(1, 3, 7));    // Calls sum(int, int, int)
        System.out.println(obj.sum(2.5, 3));     // Calls sum(double, int)
    }
}
```

Why is this called **compile-time** (early binding) polymorphism?
Because Java does **not** wait until the program runs to pick which `sum(...)` executes. The compiler checks the argument count, types, and order right when compiling and locks in the exact method call ahead of time!

Two important overloading rules to remember:
1. **Return type alone does NOT overload:** Changing only `int sum(int, int)` vs. `double sum(int, int)` won't compile—the parameter list itself must differ.
2. **Automatic type promotion applies:** If you delete `sum(int, int)` and keep only `sum(double, int)`, calling `obj.sum(2, 3)` still compiles cleanly because Java automatically widens `int` `2` into `double` `2.0`. (You already used overloading back in Lesson 1.3 with multiple constructors like `Box()`, `Box(double side)`, and `Box(double l, double h, double w)`!)

---

## 03. Runtime Polymorphism: Method Overriding & Dynamic Method Dispatch

Now let's build the `Shapes` family (`Circle`, `Square`, `Triangle`), where every class has `void area()`:

```java
public class Shapes {
    void area() {
        System.out.println("I am in Shapes");
    }
}

public class Circle extends Shapes {
    @Override
    void area() {
        System.out.println("Area is pi * r * r");
    }
}

public class Square extends Shapes {
    @Override
    void area() {
        System.out.println("Area is side * side");
    }
}

public class Triangle extends Shapes {
    @Override
    void area() {
        System.out.println("Area is 0.5 * base * height");
    }
}
```

Now combine this with Lesson 1.8's reference rule:

```java
public class Main {
    public static void main(String[] args) {
        Shapes shape = new Shapes();
        Circle circle = new Circle();
        Shapes square = new Square(); // Parent reference, Child object!

        shape.area();   // I am in Shapes
        circle.area();  // Area is pi * r * r
        square.area();  // Area is side * side  <-- Runs Square's version!
    }
}
```

Hold on—look closely at `Shapes square = new Square(); square.area();`!
In Lesson 1.8 we said the **reference type (`Shapes`)** determines what you can access. Yet `square.area()` printed **`Square`'s** message, not `Shapes`'s!

Why isn't that a contradiction? Because **reference type** and **actual method body** answer two *different* questions at two *different* times:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│        Compile-Time Access Check vs. Runtime Dynamic Method Dispatch    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Code:  Shapes square = new Square();                                   │
│         square.area();                                                  │
│                                                                         │
│  Step 1 — COMPILE TIME (Checks Reference Type: Shapes)                  │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ Does class Shapes have an area() method?                         │   │
│  │   • NO  ──▶ Compile Error ("cannot find symbol")                 │   │
│  │   • YES ──▶ Compiles! ("What CAN be called is decided here")     │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                          │                                              │
│                          ▼                                              │
│  Step 2 — RUNTIME (Dynamic Method Dispatch checks Heap Object: Square)  │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ What actual object is square pointing to right now in memory?    │   │
│  │   square ──▶ [ Square object ]                                   │   │
│  │   ──▶ Executes Square's @Override area() ("WHICH version runs")  │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

That Step 2 mechanism—resolving an overridden method call at runtime based on the actual object in the heap—is called **Dynamic Method Dispatch** (or *Late Binding*). Java skips the compiler locking in `Shapes.area()` because until the program actually runs, `square` could be reassigned to `new Circle()` or `new Triangle()`!

### Reaffirming `Object.toString()` Overriding

In Lesson 1.5, you saw `System.out.println(obj)` print `ObjectPrint@7a81197d` unless you overrode `toString()`. Look why that works cleanly now:

```java
public class ObjectPrint {
    int num;

    public ObjectPrint(int num) {
        this.num = num;
    }

    @Override
    public String toString() {
        return "ObjectPrint{num=" + num + "}";
    }

    public static void main(String[] args) {
        ObjectPrint obj = new ObjectPrint(54);
        System.out.println(obj); // ObjectPrint{num=54}
    }
}
```

Inside `String.valueOf(Object x)`, Java holds your object via a parent `Object x` reference—and thanks to **Dynamic Method Dispatch**, calling `x.toString()` at runtime runs *your* `@Override` version instead of `java.lang.Object.toString()`! Always add `@Override` so the compiler verifies you matched the parent signature character-for-character.

---

## 04. How `final` and `static` Affect Overriding

Two keywords break or block runtime overriding—and understanding *why* makes both rules easy to remember.

### 1. `final` Methods and `final` Classes (Cannot Override / Cannot Inherit)

- Putting `final` on a method (`final void area()`) **prevents subclasses from overriding it**. Because Java now guarantees no child class can ever replace that method, the compiler can perform **early binding** (even inlining the method for speed).
- Putting `final` on an entire class (`public final class Box`) **prevents any class from extending it** (`BoxWeight extends Box` fails to compile), which implicitly makes every method inside it effectively un-overridable too.

### 2. `static` Methods (Inherited, Never Overridden!)

Can a child class inherit a `static` method from its parent? **Yes!** `BoxWeight.greeting()` works even if `greeting()` is only written inside `Box`.

Now what happens if *both* `Box` and `BoxWeight` write a `static void greeting()` method, and we test overriding using a parent reference pointing to a child object?

```java
public class Box {
    static void greeting() {
        System.out.println("Hey, I am in Box class. Greetings!");
    }
}

public class BoxWeight extends Box {
    // NOT overriding — put @Override here and the compiler rejects it!
    static void greeting() {
        System.out.println("Hey, I am in BoxWeight class. Greetings!");
    }
}

public class Main {
    public static void main(String[] args) {
        Box box = new BoxWeight();
        box.greeting(); // Prints: "Hey, I am in Box class. Greetings!"
    }
}
```

**Why did `Box`'s greeting run instead of `BoxWeight`'s?**
Think back to Lesson 1.6: **`static` methods belong to the class itself, not to any object in the heap!**

Overriding depends on checking the runtime *object* in memory. Since a `static` method has nothing to do with the heap object `new BoxWeight()`, Java ignores the object completely and calls the method of the **reference's class (`Box`)**—a behavior Java calls **method hiding**, not overriding. Put simply: **`static` methods can be inherited, but cannot be overridden.**

:::solution{title="Quick Check: What happens if you write @Override above static void greeting()?"}
The compiler throws an error (`method does not override or implement a method from a supertype`). Using `@Override` saves you from mistakenly thinking a `static` method is participating in runtime polymorphism!
:::

---

## 05. Quick Check

1. What is the difference between **early binding** and **late binding**?
2. Given `Shapes s = new Triangle(); s.area();`, what role does `Shapes` play and what role does `Triangle` play?
3. If `BoxWeight` defines the same `static void greeting()` as `Box`, why does `Box b = new BoxWeight(); b.greeting();` still run `Box.greeting()`?

:::solution{title="Check Your Answers"}
1. **Early binding** (compile-time overloading) picks the exact method at compile time based on parameter count/type/order. **Late binding** (runtime overriding via dynamic method dispatch) waits until runtime and picks the overridden method matching the actual heap object.
2. `Shapes` (reference type) is checked at **compile time** to verify `area()` exists on `Shapes`; `Triangle` (heap object type) is checked at **runtime** to execute `Triangle`'s overridden `area()`.
3. Because `static` methods belong to the class, not an object instance. `static` methods cannot be overridden; calling `b.greeting()` resolves cleanly on the `Box` reference's class.
:::

---

## 06. What Comes Next?

We have covered **Inheritance** (`1.8`–`1.9`) and **Polymorphism** (`1.10`)—two of OOP's four pillars. Two closely related concepts remain, and interviewers ask about the difference between them constantly: **Encapsulation**, **Abstraction**, and **Data Hiding**.

We wrap up Module 01 by untangling those three concepts cleanly in **Lesson 1.11**.

---

## 07. References & Official Docs

- [Oracle Java Tutorials — Polymorphism](https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html)
- [Oracle Java Tutorials — Overriding and Hiding Methods (`static` vs. Instance)](https://docs.oracle.com/javase/tutorial/java/IandI/override.html)
- [Oracle Java Tutorials — Defining Methods (Method Overloading)](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)
- [Oracle Java Tutorials — Writing Final Classes and Methods](https://docs.oracle.com/javase/tutorial/java/IandI/final.html)

---

## 08. Glossary

| Term | Plain Meaning |
| --- | --- |
| **Polymorphism** | "Many forms"—allowing one method name or reference type to trigger different behavior depending on parameters or object type. |
| **Method overloading** | Defining multiple methods with the same name in one class using different parameter counts, types, or order (compile-time). |
| **Type promotion** | Automatic widening of an argument (e.g., `int` → `double`) when matching an overloaded method at compile time. |
| **Method overriding** | Redefining a parent class's instance method in a child class with the exact same signature (`@Override`). |
| **Dynamic method dispatch** | Runtime resolution where the JVM executes the overridden method belonging to the actual heap object, not the reference type. |
| **Method hiding** | Defining a `static` method in a subclass with the same signature as a parent's `static` method; resolved by reference/class type, not overridden. |
