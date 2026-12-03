---
title: "Access Modifiers, Protected Nuance & Inbuilt Packages"
slug: java-oop-access-modifiers-protected-and-inbuilt-packages
subject: backend-distributed-systems
abstract: Understand why internal fields stay private (like ArrayList.elementData), master Java's four access modifiers and the tricky cross-package protected rule, and survey inbuilt packages.
tags: [java, oop, access-modifiers, protected, packages, java-core]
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
  lesson: "1.12"
---

In Lesson 1.11, we saw how marking a field `private` hides raw data while `getNum()` and `setNum()` protect class invariants. Look inside Java's own standard library and you will see the exact same pattern everywhere—even `java.util.ArrayList` hides its internal array as `private`!

Wait: `private` and `public` are only **two** of Java's four access levels. What happens when a field has **no modifier keyword at all**, or when you mark it **`protected`** and inherit it across packages?

In this lesson, we look at why internal arrays stay hidden, map out all four Java access modifiers (including a classic `protected` interview trap), and tour Java's core inbuilt packages.

---

## 01. Why Restrict Direct Access? (`ArrayList` & Custom Class `A`)

Imagine writing a simple class `A` that stores a number `num`, a `name`, and an array `int[] arr = new int[num]`:

```java
public class A {
    private int num;
    String name;
    int[] arr;

    public A(int num, String name) {
        this.num = num;
        this.name = name;
        this.arr = new int[num];
    }

    public int getNum() {
        return num;
    }

    public void setNum(int num) {
        this.num = num;
    }
}
```

Now ask yourself: **what goes wrong if `num` or `arr` is left exposed without restriction?**
Think about Java's own `ArrayList`. Inside the JDK source code, `ArrayList` stores your items inside a backing array declared roughly like this:

```java
transient Object[] elementData; // Not public! Protected/package-internal behind methods
private int size;
```

If callers could do `list.elementData = new Object[1];` or `list.size = 500;` directly, `ArrayList` would crash with `ArrayIndexOutOfBoundsException` on the next `get()` call! Locking sensitive state behind `private` fields and forcing all updates through methods (`add()`, `getNum()`, `setNum()`) keeps your internal arrays and counters consistent.

---

## 02. Java's Four Access Modifiers & Visibility Table

Java gives you four visibility levels controlling **who** can see a field, constructor, or method:

| Modifier | Same Class | Same Package (Subclass & Non-Subclass) | Different Package (Subclass) | Different Package (World / Non-Subclass) |
| --- | --- | --- | --- | --- |
| **`public`** | Yes | Yes | Yes | Yes |
| **`protected`** | Yes | Yes | Yes *(via subclass reference)* | No |
| **Default** *(no keyword)* | Yes | Yes | No | No |
| **`private`** | Yes | No | No | No |

Notice the progression from most open (`public`) to strictest (`private`):
1. **`public`:** Accessible everywhere—inside the class, inside the package, across other packages, and from non-subclasses.
2. **`protected`:** Visible in the same class, anywhere in the same package, **and** inside subclasses living in *different* packages (with one big catch we will inspect right below).
3. **Default (no keyword written):** Often called *package-private*. Works everywhere inside the **exact same folder/package**, including non-subclasses, and is completely hidden outside that package—even to subclasses in another package!
4. **`private`:** Strictly locked inside the **exact class file** where it is declared (`A.java`). Not even a subclass in the same file or package can touch `obj.num` directly; it must go through `getNum()` / `setNum()`.

---

## 03. The `protected` Edge Case Across Different Packages

Suppose `class A` lives in package **`access`** and marks `protected int num;`. Now in a **different package** (say `inheritance`), you write `SubClass extends A` and `SubClass2 extends A`:

```java
// Package 1: access/A.java
package access;

public class A {
    protected int num;
}
```

```java
// Package 2: other/SubClass.java
package other;
import access.A;

public class SubClass extends A {
    public void test() {
        SubClass obj = new SubClass();
        System.out.println(obj.num); // ✅ WORKS! SubClass inherits protected num

        A parentObj = new A();
        // System.out.println(parentObj.num); // ❌ COMPILE ERROR!
    }
}
```

Wait—why did **`obj.num`** work inside `SubClass`, while **`parentObj.num`** (through `A`) failed right underneath it, even though `SubClass` extends `A`?!

**The logic:** Look at the inheritance arrow from `A`'s point of view:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             Why protected Across Packages Needs SubClass Type           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Package: access                     Package: other                    │
│   ┌────────────────────┐              ┌─────────────────────────────┐   │
│   │ public class A     │ ◀── extends ─┼── SubClass                  │   │
│   │  protected int num │              │   • SubClass obj -> obj.num ✅   │   │
│   └────────────────────┘              │   • A parentObj  -> ❌ NO!  │   │
│            ▲                          └─────────────────────────────┘   │
│            │ extends                                                    │
│            └──────────────────────────┌─────────────────────────────┐   │
│                                       │ SubClass2 (sibling)         │   │
│                                       │   Inside SubClass:          │   │
│                                       │   SubClass2 s2   -> ❌ NO!  │   │
│                                       └─────────────────────────────┘   │
│                                                                         │
│   Why? Class A has NO idea who extends it in other packages. So from    │
│   inside SubClass, Java ONLY guarantees permission to access SubClass's  │
│   own inherited copy—NOT an unrelated A object or sibling SubClass2!    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Read that explanation one more time because interviewers love it:
- `A` sits in package `access` and has no knowledge of which external classes later extend it. If `SubClass` could read `parentObj.num` through a plain `A` reference in package `other`, *any* class could bypass package boundaries simply by typing `extends A`!
- Similarly, inside `SubClass`, you **cannot** access `num` on a sibling `SubClass2` reference either (`s2.num` fails), because `SubClass2` is a different branch of the family.
- Only **the subclass's own reference (`SubClass obj` or `SubSubClass` extending `SubClass`)** is allowed to access inherited `protected` members across packages.

:::solution{title="Checkpoint: Can you access a Default (no-modifier) field from a subclass in a different package?"}
**No.** A Default (package-private) field is accessible *only* within the exact same package. If `SubClass` sits in a different package, it can access `public` members and `protected` members (via `SubClass` reference), **never** Default or `private` members of `A`.
:::

---

## 04. Inbuilt Java Packages vs. User-Defined Packages

In Lesson 1.5, we organized our own code into **user-defined packages** (`com.kundan.packages.a` and `b`). Alongside those, Java ships with a huge library of **inbuilt packages** split by job so you do not have to reinvent core tools:

| Inbuilt Package | Purpose | Familiar Examples |
| --- | --- | --- |
| **`java.lang`** | Fundamental language classes; **imported automatically** into every Java file. | `String`, `Object`, `System`, `Math`, `Integer` |
| **`java.io`** | File handling, input/output streams, and buffered readers/writers (covered in Module 03!). | `InputStreamReader`, `BufferedReader`, `FileReader`, `FileWriter`, `File` |
| **`java.util`** | Utility classes and the Collections Framework data structures. | `Scanner`, `ArrayList`, `HashMap`, `Arrays` |
| **`java.applet` & `java.awt`** | Legacy packages for browser applets (now deprecated/removed) and desktop GUI components like buttons and windows. | `Applet` (legacy), `Frame`, `Button` |
| **`java.net`** | Networking operations, sockets, and URL connections. | `Socket`, `ServerSocket`, `URL`, `HttpURLConnection` |

Notice how cleanly everything connects: right now you are using `java.lang` on every single line of code, `java.io` handles your file streams in Module 03, and `java.util` will power Module 02 when we inspect `ArrayList` and `HashMap`!

---

## 05. Quick Check

1. What is the difference between **Default (no keyword)** visibility and **`protected`** visibility?
2. Why does `A obj = new SubClass();` inside a *different* package fail to read `obj.protectedField`?

:::solution{title="Check Your Answers"}
1. Both allow access everywhere inside the **same package**. However, **`protected`** also allows access in a **subclass sitting in a different package** (via that subclass's reference), while **Default** blocks access completely outside the package.
2. Because `obj`'s **reference type** is `A` (the parent), not `SubClass`. Cross-package `protected` access inside `SubClass` works only through a `SubClass` (or child-of-`SubClass`) reference.
:::

---

## 06. What Comes Next?

Look back at that inbuilt packages table—one package is so core that Java loads it automatically into every program: **`java.lang`**, home to **`Object`**, the universal superclass of every Java class.

What built-in methods does every class silently inherit from `Object`, and why isn't `hashCode()` actually a raw memory address? We inspect **`java.lang.Object` (`hashCode()`, `equals()`, `instanceof`, `getClass()`, `toString()`, and `finalize()`)** in **Lesson 1.13**.

---

## 07. References & Official Docs

- [Oracle Java Tutorials — Controlling Access to Members of a Class](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html)
- [Oracle Java 21 API — `java.base` Module Packages (`java.lang`, `java.io`, `java.util`, `java.net`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/module-summary.html)

---

## 08. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`public`** | Access modifier allowing visibility from every class in any package. |
| **`protected`** | Allows access within the same package plus in subclasses inside other packages (via the subclass reference). |
| **Default (package-private)** | The implicit access level with no modifier keyword; visible anywhere inside the same package, hidden outside it. |
| **`private`** | Strictest access modifier; visible only inside the declaring class itself. |
| **`java.lang`** | Core inbuilt package containing `Object`, `String`, `System`, and wrappers; auto-imported in every `.java` file. |
| **`java.util` / `java.io` / `java.net`** | Inbuilt standard packages for collections/utilities, file/stream I/O, and networking respectively. |
