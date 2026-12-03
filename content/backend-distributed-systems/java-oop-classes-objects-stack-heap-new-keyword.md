---
title: "Why OOP? Classes, Objects, Stack vs. Heap & The new Keyword"
slug: java-oop-classes-objects-stack-heap-new-keyword
subject: backend-distributed-systems
abstract: Understand why Object-Oriented Programming exists by moving from messy parallel arrays to custom types like class Student, then learn how Stack references, Heap objects, default values, the dot operator, and the new keyword work in practice.
tags:
  - java
  - oop
  - classes
  - objects
  - memory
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
  lesson: "1.1"
---

# Why OOP? Classes, Objects, Stack vs. Heap & The `new` Keyword

Before writing a single `class`, let us ask a practical question: **Why did programmers invent Object-Oriented Programming in the first place?**

Suppose your college asks you to store data for 5 students—each student has a roll number (`int`), a name (`String`), and marks (`float`). Using only basic variables and arrays, how would you store them?

You would end up creating **three separate arrays**:

```java title="MessyParallelArrays.java"
int[] rno = new int[5];
String[] name = new String[5];
float[] marks = new float[5];
```

Think about what happens as soon as your program grows. Every time you want to pass one student into a function, you have to pass three separate arrays and an index `i`. If someone sorts `marks` without sorting `name` and `rno` in the exact same order, every student gets the wrong name!

What we really want is **one custom data type** called `Student` that bundles `rno`, `name`, and `marks` together into a single unit—just like `int` holds a whole number.

That is the exact problem **classes and objects** solve.

![Classes, Objects, and Stack vs. Heap Memory](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-01_lesson-1.1_classes-objects-stack-vs-heap.svg)

---

## 01. Class vs. Object: The Blueprint and the Real Thing

People often mix up **class** and **object**, so keep this simple picture in mind:

- **A Class** is a **logical construct**—a named group of properties and methods. Think of it like the **blueprint of a `Car`** or the idea of a **`Human`** or **`Student`**. A blueprint does not take up physical space on the road or in memory; it simply defines the rules (*"every `Student` has a roll number, a name, and marks"*).
- **An Object** is a **physical instance** of that class. It actually occupies space in computer memory (just like real cars built from that blueprint: a Maruti, a Ferrari, or a Honda).

```java title="StudentBlueprint.java"
// A class = logical template / custom data type (no memory allocated yet!)
class Student {
    int rno;
    String name;
    float marks;

    void greeting() {
        System.out.println("Hello! My name is " + name);
    }
}
```

### Three Properties Every Object Has

Once you create a real `Student` object in memory, it has three key properties:
1. **State:** The actual data stored inside its fields (for example, `rno = 13`, `name = "Kunal"`, `marks = 88.5f`).
2. **Identity:** Its unique location in memory—two different objects can hold identical values and still be separate objects.
3. **Behavior:** The methods/functions defined inside the class that act on the object (like `greeting()`).

---

## 02. Stack vs. Heap, Default Values & The `new` Keyword

Now look closely at how we actually create a `Student` object in Java:

```java title="CreateStudent.java"
public class CreateStudent {
    public static void main(String[] args) {
        // Step 1: Declare a reference variable (does NOT create an object yet!)
        Student kunal;
        // kunal is currently null (cannot use kunal.rno yet!)

        // Step 2: Dynamically allocate the real object in Heap memory
        kunal = new Student();

        // Check default values before assigning anything:
        System.out.println(kunal.rno);   // 0
        System.out.println(kunal.name);  // null
        System.out.println(kunal.marks); // 0.0
    }
}
```

### What Happens on the Left vs. Right of `=`?

Look at the single line you will write thousands of times in Java:

`Student kunal = new Student();`

Two completely different things happen at two different times:
1. **Left side (`Student kunal`):** Runs at **compile time**. It creates a reference variable named `kunal` inside **Stack memory**. Before `new` runs, `kunal` is just an uninitialized empty reference (default value: `null` if it's a field).
2. **Right side (`new Student()`):** Runs at **runtime** (called **dynamic memory allocation**). The `new` keyword asks the JVM to carve out space for a real `Student` object in **Heap memory**, sets default field values, and returns the memory reference back into `kunal` on the stack.

### Default Field Values Inside a New Object

When `new Student()` allocates fields inside the Heap and you haven't set them yet, Java fills them with safe defaults:
- Numeric whole types (`int`, `long`, `byte`, `short`): **`0`**
- Floating-point types (`float`, `double`): **`0.0`**
- `boolean`: **`false`**
- Any object reference (`String`, `Student`, arrays): **`null`**

*(Wait: what if you give a field a starting value right inside the class, like `float marks = 90;`? Then every new `Student` starts with `90.0` unless changed later!)*

---

## 03. The Dot (`.`) Operator & Java's Static Typing

How do you reach inside the Heap object that `kunal` points to? Using the **dot (`.`) operator**—it links a reference variable to its instance variables and methods:

```java title="DotOperatorDemo.java"
kunal.rno = 13;
kunal.name = "Kunal Kushwaha";
kunal.marks = 88.5f;

System.out.println(kunal.rno);   // 13
System.out.println(kunal.name);  // Kunal Kushwaha
kunal.greeting();                // Hello! My name is Kunal Kushwaha
```

**Important difference from Python or JavaScript:**
Java is **statically typed**. Once `class Student` defines `rno`, `name`, and `marks`, you **cannot** suddenly invent a new property at runtime like `kunal.salary = 50000;`! Java catches that at compile time with `cannot find symbol: variable salary`.

---

## 04. Reference Assignment: `Student two = one;`

Look at this tiny 4-line snippet—it trips up almost every beginner moving from primitives to objects:

```java title="ReferenceCopyDemo.java"
Student one = new Student();
one.name = "Initial Name";

Student two = one; // Does NOT create a second Student!

two.name = "Something Else";
System.out.println(one.name); // What does this print?!
```

It prints **`Something Else`**!

Why? Because `Student two = one;` **only copies the reference in Stack memory**. It does **not** call `new`, so there is still only **one** `Student` object sitting in the Heap. Both `one` and `two` point to that exact same Heap object—so changing `two.name` changes what `one.name` sees too!

---

## 05. Check Your Understanding

Try predicting the answer before unfolding each solution.

:::solution{title="Question 1: What happens if you print Arrays.toString(students) right after Student[] students = new Student[5];?"}
**The Snippet:**
```java
Student[] students = new Student[5];
System.out.println(Arrays.toString(students));
```
Does this create 5 `Student` objects with `rno = 0`, or something else?

**Answer:**
It prints **`[null, null, null, null, null]`**!

Creating an array `new Student[5]` only reserves 5 empty `Student` **reference slots**—not 5 `Student` objects! Until you assign `students[0] = new Student();`, every slot stays `null`, and calling `students[0].name` throws a `NullPointerException`.
:::

:::solution{title="Question 2: Why can't you declare int x; inside main() and print x without assigning it, while kunal.rno prints 0?"}
**Compare Local Variables vs. Instance Fields:**
1. Inside `main()`, writing `int x; System.out.println(x);` fails to compile (`variable x might not have been initialized`).
2. Inside `class Student`, `int rno;` (with no `= 0`) prints `0` after `new Student()`.

Why the difference?

**Answer:**
Java automatically assigns default values (`0`, `0.0`, `false`, `null`) **only to class/instance fields** inside Heap objects created by `new`. **Local variables** inside a method (like `main`) live on the Stack and do **not** get default values—Java forces you to initialize local variables before reading them.
:::

:::solution{title="Question 3: After Student two = one;, how do you actually make two separate Student objects?"}
**Think about Stack vs. Heap:**
If `Student two = one;` shares the same Heap object, how do you create an independent copy of `one` so modifying `two.name` leaves `one.name` alone?

**Answer:**
You must allocate a **second** object in the Heap using **`new`**:
```java
Student two = new Student();
two.rno = one.rno;
two.name = one.name;
two.marks = one.marks;
```
Or even cleaner—write a **Copy Constructor** `new Student(one)`, which is exactly what we build in Lesson 1.2!
:::

---

## 06. References & Official Docs

- [Oracle Java Tutorials — Classes and Objects](https://docs.oracle.com/javase/tutorial/java/javaOO/index.html)
- [Oracle Java Tutorials — Creating Objects (The `new` Operator)](https://docs.oracle.com/javase/tutorial/java/javaOO/objectcreation.html)
- [Java Language Specification — Default Values for Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5)

---

## 07. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **Class** | A logical blueprint or custom data type defining what properties and methods an object will have. |
| **Object** | A real physical instance of a class stored in Heap memory, with State, Identity, and Behavior. |
| **Stack Memory** | Fast memory holding method frames, primitive local variables, and object reference pointers. |
| **Heap Memory** | Shared memory where actual objects created with `new` live. |
| **Reference Variable** | A variable on the Stack (like `kunal`) that stores the memory address pointing to a Heap object. |
| **`new` Keyword** | Allocates memory dynamically in the Heap at runtime and runs the class constructor. |
| **Dot (`.`) Operator** | Links an object reference to its fields or methods (e.g., `kunal.name`). |

---

## 08. Summary & Next Step

- A **class** groups related fields and methods into one custom data type; **`new`** creates real **objects** in Heap memory at runtime.
- Reference variables live in **Stack memory** and copy only the reference on `two = one`.
- Writing `kunal.rno = ...; kunal.name = ...; kunal.marks = ...;` line by line for 100 students gets repetitive fast!

In [Lesson 1.2: Constructors, Constructor Overloading & The `this` Keyword](/notes/java-oop-constructors-overloading-and-this-keyword), we automate object setup inside constructors—and see how **`this`** makes the exact same template work for `kunal`, `arpit`, or any student!
