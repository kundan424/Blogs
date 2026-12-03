---
title: "The static Keyword: Variables, Methods, main() & Static Blocks"
slug: java-oop-static-variables-methods-main-and-static-blocks
subject: backend-distributed-systems
abstract: Understand why static members belong to the class instead of individual objects, why main() must be static, static vs. non-static rules, and when static blocks run.
tags: [java, oop, static, main-method, static-block, java-core]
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
  lesson: "1.6"
---

In Lesson 1.5, you saw `System.out` and `Message.message()` work without calling `new System()` or `new Message()` first. Whenever something works through the **class name** alone instead of an object, the `static` keyword is behind it.

Why would you ever want a variable or method that *doesn't* belong to an individual object? And why does Java force you to write `public static void main(String[] args)` at the start of every program?

Let's unpack the real intuition behind `static` using a practical example, see why `static` and non-static methods treat each other differently, and watch how `static` initialization blocks run before `main()` even constructs an object.

---

## 01. `static` Variables: Properties That Belong to Everyone, Not One Object

Think about modeling people in a `Human` class. Every human has their own `age`, `name`, `salary`, and `married` status. Those values change from person to person—Kunal's salary is not Rahul's salary.

Now, what about **world population**?

Does Kunal own a private copy of Earth's population? No! Population is a shared fact about *all* humans together. Even if two different humans check `population`, they should see the exact same total.

**The logic:** Putting a normal (instance) variable `long population` on each `Human` object would give every human their own isolated `population = 1` counter—completely useless for tracking the group. Marking `static long population;` tells Java: *"Keep **one single copy** of `population` attached to the `Human` class blueprint itself, shared by every `Human` object."*

```java
public class Human {
    int age;
    String name;
    int salary;
    boolean married;
    static long population;

    public Human(int age, String name, int salary, boolean married) {
        this.age = age;
        this.name = name;
        this.salary = salary;
        this.married = married;

        // Every time a Human is created, update the single shared counter
        Human.population += 1;
    }
}
```

Now look at how `kunal`, `rahul`, and `arpit` live in memory when we construct three `Human` objects:

```text
┌────────────────────────────────────────────────────────────────────────┐
│              Instance Fields vs. static Variable in Memory             │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   Shared Class Area (belongs to Human class, NOT individual objects)   │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │  Human.population  ──▶  3                                      │   │
│   └────────────────────────────────────────────────────────────────┘   │
│                  ▲                    ▲                    ▲           │
│                  │ (shared)           │ (shared)           │ (shared)  │
│   Heap Objects:  │                    │                    │           │
│   ┌──────────────┴───┐ ┌──────────────┴───┐ ┌──────────────┴───┐       │
│   │ Human (kunal)    │ │ Human (rahul)    │ │ Human (arpit)    │       │
│   │ age = 22         │ │ age = 34         │ │ age = 34         │       │
│   │ name = "Kunal"   │ │ name = "Rahul"   │ │ name = "Arpit"   │       │
│   │ salary = 10000   │ │ salary = 15000   │ │ salary = 22000   │       │
│   │ married = false  │ │ married = true   │ │ married = true   │       │
│   └──────────────────┘ └──────────────────┘ └──────────────────┘       │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

```java
public class Main {
    public static void main(String[] args) {
        // Static variables exist BEFORE any Human object is created
        System.out.println(Human.population); // 0

        Human kunal = new Human(22, "Kunal", 10000, false);
        Human rahul = new Human(34, "Rahul", 15000, true);
        Human arpit = new Human(34, "Arpit", 22000, true);

        System.out.println(Human.population); // 3
        System.out.println(kunal.population); // 3 (works, but discouraged!)
    }
}
```

Notice why **`Human.population`** is the right convention instead of `kunal.population`:
- `static` members belong to the class, not any specific object, so `Human.population` works **even when zero `Human` objects exist yet**.
- Writing `kunal.population` misleads someone reading your code into thinking Kunal owns his own population field (most IDEs warn you about this).
- Inside the `Human` constructor itself, notice we wrote `Human.population += 1` instead of `this.population += 1` for the exact same reason—`this` means "this specific object," while `Human.population` clearly communicates "the shared class variable."

---

## 02. Why `main()` Has to Be `static` (And Static vs. Non-Static Rules)

When you hit Run on a Java program, **zero objects exist in memory yet**. Nothing has called `new Main()`.

Think about the chicken-and-egg problem that creates:
- Normally, to run a method inside `class Main`, you have to create a `Main` object first (`Main m = new Main();`).
- But `main()` is the **starting point** of your whole program—who could possibly create a `Main` object *before* the program even begins running? Nobody!

That is why the JVM demands `public static void main(String[] args)`:
- Because `main` is **`static`**, the JVM can launch it directly through the class (`Main.main(...)`) without creating an object of `Main` first.
- Once `main()` starts running, *then* your code uses `new` to create whatever objects your program needs.

### The Core Rule: Static Cannot Directly Depend on Non-Static

Keep one simple mental model in mind and `static` errors will never confuse you again:

> **A `static` method runs without an object (`this`). A non-static method belongs to an object (`this`).**

Look at what happens if you try to call a non-static `greeting()` directly from inside `main()`:

```java
public class Main {
    public static void main(String[] args) {
        // greeting();  // COMPILE ERROR: non-static method cannot be referenced from a static context
        fun();          // Works! fun() is static, so it needs no object
    }

    static void fun() {
        // greeting();  // Still illegal directly: fun() has no object!

        // Fix: explicitly create (or pass in) an object so greeting() knows WHICH object to run on
        Main obj = new Main();
        obj.greeting();
    }

    void greeting() {
        System.out.println("Hello world");
    }
}
```

Why did Java stop us from calling `greeting()` directly inside `fun()` or `main()`?
Because `greeting()` is an **instance** method—it is tied to a specific object, and inside `greeting()` you are allowed to touch instance fields like `this.name`. If `static fun()` has no object at all, what would `greeting()` attach to? Once you write `Main obj = new Main(); obj.greeting();`, you gave `greeting()` an actual instance (`obj`), so Java compiles happily!

And what about the reverse direction—calling a **`static` method** or touching a `static` variable from inside a **non-static** method?

```java
void greeting() {
    fun2(); // Totally fine! Every object automatically shares access to class-level static members.
}
```

Also, for the exact same reason, **you cannot use the `this` keyword inside a `static` method**: `this` represents the *current object*, and a `static` method has no current object.

:::callout{type="tip" title="Summary of Static vs. Non-Static Access"}
- `static` → `static`: **Allowed directly** (neither needs an object).
- `non-static` → `static`: **Allowed directly** (objects always have access to their class's static members).
- `non-static` → `non-static`: **Allowed directly** (they share the same current `this` object, e.g., `greeting()` calling another instance method `fun2()`).
- `static` → `non-static`: **Requires an object reference** (`Main obj = new Main(); obj.greeting();`), never directly and never via `this`.
:::

---

## 03. Static Initialization Blocks: Running Setup Exactly Once

Sometimes a `static` variable cannot be initialized cleanly on a single line—maybe computing its initial value takes an expression, a loop, or reading config data.

Enter the **static initialization block**:

```java
public class StaticBlock {
    static int a = 4;
    static int b;

    // Runs ONCE when the StaticBlock class is first loaded into memory
    static {
        System.out.println("I am in static block");
        b = a * 5;
    }

    public static void main(String[] args) {
        StaticBlock obj = new StaticBlock();
        System.out.println(StaticBlock.a + " " + StaticBlock.b);

        StaticBlock.b += 3;

        StaticBlock obj2 = new StaticBlock();
        System.out.println(StaticBlock.a + " " + StaticBlock.b);
    }
}
```

Output:

```text
I am in static block
4 20
4 23
```

Look closely at what happened in that output:
1. `"I am in static block"` printed **before** `obj` finished printing, right when Java loaded `StaticBlock` for the first time.
2. When we created `StaticBlock obj2 = new StaticBlock();`, `"I am in static block"` did **not** print a second time! That proves a `static { ... }` block executes **only once per class load**, not every time you create a new object (unlike a constructor or instance initializer block).
3. Because `b` is `static`, changing `StaticBlock.b += 3` updated that shared class value to `23` permanently across the class.

:::solution{title="Checkpoint: What happens if a class has two static blocks?"}
Java runs them strictly in the order they appear from top to bottom in the class file, right before the class is first used (for instance, before `main()` starts or before the first object/static field is accessed).
:::

---

## 04. Quick Check

1. Why is `Human.population` preferred over `kunal.population`?
2. Why does Java forbid `this.age` inside `public static void main(String[] args)`?
3. If you create 5 objects of `StaticBlock`, how many times does its `static { ... }` block run?

:::solution{title="Check Your Answers"}
1. Because `population` is a `static` class variable, not owned by `kunal`. Using `Human.population` works even before any `Human` object exists and avoids confusing readers.
2. `this` points to the current object instance, whereas `static` methods run at the class level without any object attached.
3. Exactly **once**—when the JVM first loads the `StaticBlock` class into memory.
:::

---

## 05. What Comes Next?

So far we have used `static` on variables, methods, and initializer blocks. Can you also put `static` on a **class** itself? And if `static` keeps a single shared piece of state for an entire class, can we use that idea to restrict a class so **only one object can ever exist** in the entire application?

That brings us to **static nested classes** and the classic **Singleton design pattern** in **Lesson 1.7**.

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Understanding Class Members (`static`)](https://docs.oracle.com/javase/tutorial/java/javaOO/classvars.html)
- [Oracle Java Tutorials — Initializing Fields & Static Initialization Blocks](https://docs.oracle.com/javase/tutorial/java/javaOO/initial.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`static` variable** | A class-level variable stored once in memory and shared by all instances of that class. |
| **`static` method** | A method attached to the class rather than an object; can run without `new` and cannot use `this` or call instance members directly. |
| **Instance member** | A non-static field or method that belongs to an individual object created in the heap. |
| **`main()` method** | The JVM entry point (`public static void main(String[] args)`), marked `static` so it can start before any objects exist. |
| **Static block** | A `static { ... }` block that runs automatically once when the class is first loaded, used to initialize `static` variables. |
