---
title: "Constructors, Constructor Overloading & The this Keyword"
slug: java-oop-constructors-overloading-and-this-keyword
subject: backend-distributed-systems
abstract: Learn what constructors actually do when new runs, how default, parameterized, and copy constructors work, why Java stops creating the default constructor once you write your own, and how the this keyword resolves shadowing and constructor chaining.
tags:
  - java
  - oop
  - constructors
  - this-keyword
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
  lesson: "1.2"
---

# Constructors, Constructor Overloading & The `this` Keyword

In [Lesson 1.1](/notes/java-oop-classes-objects-stack-heap-new-keyword), we created `Student kunal = new Student();` and then manually assigned `kunal.rno`, `kunal.name`, and `kunal.marks` one line at a time.

Imagine doing that for 1,000 students—or forgetting to set `name` on one of them! Wouldn't it be much cleaner to pass those values **right when you create the object**, like `new Student(13, "Kunal", 88.5f)`?

Look closely at the `()` at the end of `new Student()`. Those parentheses are actually **calling a special function** called a **constructor**.

![Constructors, Overloading, and the this Keyword](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-01_lesson-1.2_constructors-and-this-keyword.svg)

---

## 01. What a Constructor Does (And Why It Has No Return Type)

A **constructor** is a special function inside a class that runs **automatically** the moment `new` creates an object. Its job is to initialize the object's fields before anyone uses it.

Two simple rules separate a constructor from a normal method:
1. Its name **must match the exact class name** (`Student`).
2. It has **no return type**—not even `void`! Why? Because the constructor's implicit job is always to set up and return the new `Student` instance itself.

### Default vs. Parameterized Constructors

In Lesson 1.1, we didn't write any constructor inside `class Student`, yet `new Student()` still worked! Why?
- When you write **zero** constructors in a class, Java quietly gives you a **default no-argument constructor** behind the scenes (`Student() {}`) that leaves fields at their defaults (`0`, `null`, `0.0`).
- As soon as you write **your own** constructor (for example, `Student(int rno, String name, float marks)`), Java **removes** the free default constructor! If you still want `new Student()` with zero arguments to work, you have to write it yourself.

---

## 02. The `this` Keyword: Resolving Shadowing & Finding the Current Object

Before writing our `Student` constructor, look at a subtle problem:

```java title="ShadowingBug.java"
class Student {
    int rno;
    String name;
    float marks;

    // Uh oh: parameter names match field names!
    Student(int rno, String name, float marks) {
        rno = rno;     // Assigns parameter to ITSELF! Field stays 0!
        name = name;   // Field stays null!
        marks = marks; // Field stays 0.0!
    }
}
```

When a parameter (`name`) has the same name as a field (`name`), the local parameter hides (or **shadows**) the class field. So `name = name;` leaves `kunal.name` as `null`!

To tell Java *"put the parameter `name` into **this object's** field `name`,"* we use **`this`**:

```java title="StudentWithThis.java"
class Student {
    int rno;
    String name;
    float marks;

    Student(int rno, String name, float marks) {
        this.rno = rno;
        this.name = name;
        this.marks = marks;
    }

    void greeting() {
        System.out.println("Hello! My name is " + this.name);
    }

    void changeName(String newName) {
        this.name = newName;
    }
}
```

### Intuition: What Is `this` Actually?

Inside `class Student`, you do not yet know the variable names (`kunal`, `arpit`, `rahul`) that callers will pick in `main()`.

So **`this`** acts as a smart placeholder:
- When `new Student(13, "Kunal", 88.5f)` runs and is assigned to `kunal`, **`this` means `kunal`** (`kunal.rno = 13`, `kunal.name = "Kunal"`).
- When `arpit.greeting()` runs, **`this` means `arpit`** (`"Hello! My name is " + arpit.name`).

---

## 03. Constructor Overloading, Copy Constructors & Chaining (`this(...)`)

What if sometimes you want to pass `(rno, name, marks)`, sometimes you want to create a student with default values (`new Student()`), and sometimes you want to copy another student (`new Student(kunal)`)?

Java lets you write **multiple constructors** inside the same class as long as their parameter lists are different. This is called **constructor overloading**!

And inside one constructor, you can call *another* constructor in the same class using **`this(...)`** (**constructor chaining**):

```java title="ConstructorOverloadingDemo.java"
class Student {
    int rno;
    String name;
    float marks;

    // 1. No-arg constructor chaining to the 3-arg constructor!
    Student() {
        // Must be the FIRST statement inside the constructor!
        this(13, "default person", 100.0f);
    }

    // 2. Parameterized constructor
    Student(int rno, String name, float marks) {
        this.rno = rno;
        this.name = name;
        this.marks = marks;
    }

    // 3. Copy constructor: builds a NEW object by copying another Student
    Student(Student other) {
        this.rno = other.rno;
        this.name = other.name;
        this.marks = other.marks;
    }
}

public class ConstructorOverloadingDemo {
    public static void main(String[] args) {
        Student kunal = new Student(15, "Kunal Kushwaha", 88.5f);
        Student random = new Student();       // Calls Student() -> chains to 3-arg constructor!
        Student clone = new Student(kunal);   // Independent copy in Heap!

        clone.name = "Aarav";
        System.out.println(kunal.name);       // Still "Kunal Kushwaha"!
        System.out.println(random.name);      // "default person"
    }
}
```

Look how cleanly `Student(Student other)` solves the problem from Lesson 1.1 Question 3: `clone` gets its own separate Heap object via `new`, while copying all of `kunal`'s starting values!

---

## 04. Check Your Understanding

Try answering these three puzzles before opening each solution.

:::solution{title="Question 1: Why did new Student() suddenly stop compiling after adding Student(int rno, String name, float marks)?"}
**Scenario:**
You add a 3-argument constructor to `Student`. Now `Student s = new Student();` in `main()` gives a compile error: `constructor Student in class Student cannot be applied to given types`. Why?

**Answer:**
Java only supplies the hidden no-argument default constructor when you define **zero** constructors. The moment you write *any* custom constructor, Java assumes you want full control over how `Student` is created and removes the implicit one. To allow both, explicitly write a no-arg `Student() { ... }` constructor alongside your parameterized one.
:::

:::solution{title="Question 2: What happens if you write void Student(String name) by mistake?"}
**Spot the Bug:**
```java
class Student {
    String name;
    void Student(String name) {
        this.name = name;
    }
}
```
Why does `new Student("Kunal")` fail to compile even though `Student(String name)` is right there?

**Answer:**
Adding **`void`** turns it into a **regular method named `Student`**, NOT a constructor! Constructors never have any return type. Since the class now has zero real constructors, `new Student("Kunal")` fails because Java's implicit default constructor takes zero arguments!
:::

:::solution{title="Question 3: Why must this(...) be the very first line inside a constructor?"}
**The Error:**
```java
Student() {
    System.out.println("Creating default student...");
    this(13, "default person", 100.0f); // Compile error!
}
```
Why does Java reject `System.out.println` before `this(...)`?

**Answer:**
Java requires `this(...)` (or `super(...)`) to run **first** so the object's core state is properly initialized before any code inside the constructor body touches fields or runs logic. Put `this(...)` on line 1, and `System.out.println(...)` right after it!
:::

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Providing Constructors for Your Classes](https://docs.oracle.com/javase/tutorial/java/javaOO/constructors.html)
- [Oracle Java Tutorials — Using the `this` Keyword](https://docs.oracle.com/javase/tutorial/java/javaOO/thiskey.html)

---

## 06. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **Constructor** | A special block matching the class name (with no return type) that runs automatically when `new` creates an object. |
| **Default Constructor** | The free zero-argument constructor Java generates automatically only if you write no constructors yourself. |
| **Parameterized Constructor** | A constructor taking arguments so you can set field values right at object creation. |
| **Constructor Overloading** | Defining multiple constructors in one class with different parameter lists. |
| **Copy Constructor** | A constructor taking another object of the same class (`Student(Student other)`) to copy its fields into a new Heap object. |
| **`this` Keyword** | A reference to the current object whose constructor or method is running. |
| **Variable Shadowing** | When a local parameter has the same name as a field, hiding the field unless you write `this.field`. |
| **Constructor Chaining** | Calling another constructor in the same class on line 1 using `this(...)`. |

---

## 07. Summary & Next Step

- **Constructors** initialize fields cleanly at object creation and never declare a return type.
- **Overloading** and **copy constructors** let you build objects in flexible ways; **`this`** resolves shadowing and enables **`this(...)` chaining**.
- Notice how every `Student` object uses **`new`** and lives in the **Heap**. Wait—why don't `int` or `char` need `new`, and what happens when we wrap them in classes like **`Integer`**?

We explore that—and solve the famous `swap(Integer a, Integer b)` puzzle—in [Lesson 1.3: Primitives, Wrapper Classes & The `swap()` Pass-by-Value Nuance](/notes/java-oop-primitives-wrapper-classes-and-pass-by-value).
