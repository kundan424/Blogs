---
title: "Java Enums: Constants, java.lang.Enum, Constructors & Methods"
slug: java-oop-enums-constructors-inheritance-and-methods
subject: backend-distributed-systems
abstract: Master Java enumerations using enum Week—seeing why constants are public static final, why enums extend java.lang.Enum (blocking extends but allowing implements), constructor rules, and values()/ordinal()/valueOf().
tags: [java, oop, enums, constants, java-core]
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
  lesson: "1.22"
---

Suppose you are writing a calendar or scheduling app. If you represent days of the week as `String day = "Monday"` or `int day = 1`, nothing stops someone from passing `"Funday"` or `99`—forcing defensive `if` checks everywhere in your codebase.

Whenever a variable should **only ever hold one value from a fixed, known list** (days of the week, months, directions, order statuses), Java gives you **`enum`**—a specialized type where Java locks down the exact set of objects at compile time.

---

## 01. Defining `enum Week` & Internal Rules (`java.lang.Enum`)

Declare an `enum` just like a class or interface, listing your fixed constants separated by commas:

```java
public class Basic {
    enum Week implements A {
        Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday;

        // Implicit rules for every constant above:
        //   public static final Week Monday = new Week();
        // Because it is static & final, you CANNOT create child classes or alter it!

        Week() {
            System.out.println("Constructor called for " + this);
        }

        @Override
        public void hello() {
            System.out.println("Hey, how are you");
        }
    }
}
```

Look closely at the **OOP rules** happening behind the scenes inside `enum Week`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             What Java Generates Behind `enum Week`                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   public final class Week extends java.lang.Enum<Week> implements A     │
│   │                                                                     │
│   ├── Each constant is implicitly:  public static final Week Monday;    │
│   │   ──▶ Access via Week.Monday (no "new" allowed outside!)            │
│   │                                                                     │
│   ├── Implicitly extends java.lang.Enum                                 │
│   │   ├── CANNOT extend any other class (no multiple class inheritance) │
│   │   └── CAN implement interfaces (enum Week implements A) ✅          │
│   │                                                                     │
│   └── Constructor is ONLY private or package-private (default)          │
│       └── Runs ONCE for every constant when Week is first referenced!   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Notice how two earlier OOP rules from Module 01 click together right here:
1. **Why can't an `enum` `extends` another class?** Because Java already makes every `enum` silently `extends java.lang.Enum`! And as you learned in Lesson 1.9, Java allows single class inheritance only—so `enum Week extends Box` won't compile. However, an `enum` **can `implements` interfaces** cleanly (`enum Week implements A`)!
2. **Why can't an `enum` constructor be `public` or `protected`?** Because the whole point of an `enum` is keeping a **fixed** set of constants! If outsiders could write `new Week()`, anyone could invent an 8th day. Restricting constructors to **`private` or package-private (default)**—with Java treating `Week()` as private internally—guarantees only the constants listed at the top of `enum Week` can ever exist.

---

## 02. Constructor Execution Lifecycle & Built-In Enum Methods

Watch what happens inside `main()` when we reference just **one** constant (`Week.Monday`) and test `enum`'s built-in helper methods:

```java
public static void main(String[] args) {
    Week week = Week.Monday;
    week.hello();

    System.out.println("Ordinal of Monday: " + week.ordinal()); // 0
    System.out.println("Lookup: " + Week.valueOf("Tuesday"));   // Tuesday

    for (Week day : Week.values()) {
        System.out.print(day + " ");
    }
}
```

Look at the console output—especially those first seven lines:

```text
Constructor called for Monday
Constructor called for Tuesday
Constructor called for Wednesday
Constructor called for Thursday
Constructor called for Friday
Constructor called for Saturday
Constructor called for Sunday
Hey, how are you
Ordinal of Monday: 0
Lookup: Tuesday
Monday Tuesday Wednesday Thursday Friday Saturday Sunday
```

Wait—we only wrote **`Week week = Week.Monday;`**, so why did the constructor print **all seven days** from `Monday` through `Sunday`?!
Because every enum constant (`Monday`..`Sunday`) is a **`static final`** field on `Week` (just like Lesson 1.6's static initialization!). The moment `Week` is loaded and referenced for the first time, Java initializes **every** constant declared inside `Week` once—so `Week()` executes once per constant!

And keep those three built-in `Enum` methods in your toolkit:
- **`.values()`:** Returns an array (`Week[]`) containing every constant in declaration order, making `for (Week day : Week.values())` effortless.
- **`.ordinal()`:** Returns the zero-based position of a constant (`Monday` → `0`, `Tuesday` → `1`, ..., `Sunday` → `6`).
- **`.valueOf("Tuesday")`:** Looks up and returns the matching `Week` constant from an exact case-sensitive string (or throws `IllegalArgumentException` if no constant matches).

:::solution{title="Checkpoint: Can you abstract away a method inside an enum, or inherit an enum into a child enum?"}
You **cannot** create a subclass extending an `enum` (`enum` constants are fixed and final). Interestingly, an `enum` *can* declare an `abstract` method as long as **each constant** inside the enum overrides its own body directly—otherwise every constant shares the enum's methods cleanly!
:::

---

## 03. Quick Check

1. Why does writing `public Week() { ... }` inside `enum Week` cause a compile error?
2. Why can an `enum` implement interfaces (`implements A`), yet refuse `extends MyBaseClass`?

:::solution{title="Check Your Answers"}
1. An enum must restrict instantiation to its fixed set of constants. Making the constructor `public` would let external code instantiate arbitrary extra objects, so Java allows only `private` or default (package-private) constructors on enums.
2. Every Java `enum` implicitly extends `java.lang.Enum`. Since Java prohibits extending multiple classes, an `enum` cannot extend any additional class—but it can freely implement one or more interfaces.
:::

---

## 04. What Comes Next? (End of Module 01!)

Congratulations—with **Lesson 1.22**, you have finished the entire **Object Oriented Programming** track in **Module 01** (`1.1` through `1.22`), covering:
- Classes, objects, stack vs. heap, constructors, `this`, `final`, wrappers, and GC (`1.1`–`1.4`)
- `toString()`, packages, `static`, nested classes, and Singletons (`1.5`–`1.7`)
- Inheritance, Polymorphism, Encapsulation, Abstraction, Access Modifiers, and `java.lang.Object` (`1.8`–`1.13`)
- Abstract Classes, Interfaces, Generics, Wildcards, `Comparable`, Lambdas, Exceptions, Deep Cloning, Collections Overview, and Enums (`1.14`–`1.22`)

From here, move directly into **Module 02: Core Java**—starting with a deep production analysis of data structures inside **Lesson 2.1: Collections Framework (`List`, `Set`, `Map`, `Queue`, `equals`/`hashCode` contracts)**.

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Enum Types](https://docs.oracle.com/javase/tutorial/java/javaOO/enum.html)
- [Oracle Java 21 API — `java.lang.Enum`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html)

---

## 06. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`enum`** | A special Java type representing a fixed set of `public static final` constant objects. |
| **`java.lang.Enum`** | The implicit base class extended by every Java `enum`, providing `.ordinal()`, `.name()`, and `.valueOf()`. |
| **`.values()`** | Compiler-generated static method returning an array of all enum constants in declaration order. |
| **`.ordinal()`** | Zero-based index showing where a constant appears inside the `enum` declaration (`0`, `1`, `2`, ...). |
| **`.valueOf(String)`** | Static lookup method converting an exact constant name string into its matching enum instance. |
