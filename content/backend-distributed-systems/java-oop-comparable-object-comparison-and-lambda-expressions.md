---
title: "Comparing Objects (Comparable) & Lambda Expressions"
slug: java-oop-comparable-object-comparison-and-lambda-expressions
subject: backend-distributed-systems
abstract: Compare custom objects cleanly by implementing Comparable<Student>, sort arrays with Arrays.sort() and inline lambda Comparators, and build custom functional interfaces like Operation.
tags: [java, oop, comparable, lambdas, functional-interfaces, java-core]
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
  lesson: "1.18"
---

In Lesson 1.17, we built a generic list using `<T>`. Notice how **type parameters** also appear inside standard library interfaces—starting with one of the most useful ones: **`Comparable<T>`**.

Suppose you have two `Student` objects: `kunal` (`rollno = 12, marks = 89.76f`) and `rahul` (`rollno = 5, marks = 99.52f`). If you try writing `if (kunal < rahul)` in Java, the compiler rejects it immediately! Why? Because `Student` holds *two* numbers (`rollno` and `marks`)—how could Java possibly guess which field you want to compare?

Let's teach `Student` how to compare itself using **`Comparable<Student>`**, sort arrays automatically with **`Arrays.sort()`**, and see how **Lambda Expressions** eliminate verbose boilerplate when writing one-off comparators or operations.

---

## 01. Implementing `Comparable<T>` on `Student`

To tell Java *how* two objects of your class compare, implement the generic **`java.lang.Comparable<T>`** interface and override its single method **`compareTo(T o)`**:

```java
public class Student implements Comparable<Student> {
    int rollno;
    float marks;

    public Student(int rollno, float marks) {
        this.rollno = rollno;
        this.marks = marks;
    }

    @Override
    public int compareTo(Student o) {
        int diff = (int) (this.marks - o.marks);
        // If diff == 0 -> both marks are equal
        // If diff < 0  -> o has higher marks (this comes before o)
        // If diff > 0  -> this has higher marks
        return diff;
    }

    @Override
    public String toString() {
        return marks + "";
    }
}
```

Now look how cleanly comparison works inside `Main`:

```java
Student kunal = new Student(12, 89.76f);
Student rahul = new Student(5, 99.52f);

if (kunal.compareTo(rahul) < 0) {
    System.out.println("Rahul has more marks");
}
```

Wait—notice two details here:
1. Why is `Comparable<Student>` parameterized with `<Student>`? So the compiler locks `compareTo(Student o)` cleanly to `Student` without forcing you to cast `Object` manually inside `compareTo`!
2. In real production code with decimal `float` marks (like `89.4f` vs `89.1f` whose difference casts to `(int) 0`), **`Float.compare(this.marks, o.marks)`** avoids integer-truncation ties—always keep that trick handy!

---

## 02. Sorting with `Arrays.sort()` & Inline Lambda Comparators

Once `Student implements Comparable<Student>`, calling `Arrays.sort(list)` sorts your students in ascending order of marks automatically—because `Arrays.sort()` invokes `.compareTo(...)` internally!

Now, what if in *one specific screen* you want to sort **descending** (highest marks first), or sort by `rollno` instead, *without* rewriting `Student.compareTo()`?

You pass an inline **`Comparator<Student>`**—either as an anonymous inner class or cleanly shortened into a **Lambda Expression**:

```java
import java.util.Arrays;

Student kunal = new Student(12, 89.76f);
Student rahul = new Student(5, 99.52f);
Student arpit = new Student(2, 95.52f);
Student karan = new Student(13, 77.52f);
Student sachin = new Student(9, 96.52f);

Student[] list = {kunal, rahul, arpit, karan, sachin};

// 1. Default ascending order using Student.compareTo()
Arrays.sort(list);
System.out.println(Arrays.toString(list)); // [77.52, 89.76, 95.52, 96.52, 99.52]

// 2. Descending order using a Lambda Comparator!
Arrays.sort(list, (o1, o2) -> -(int) (o1.marks - o2.marks));
System.out.println(Arrays.toString(list)); // [99.52, 96.52, 95.52, 89.76, 77.52]
```

Look how much noisy boilerplate a lambda removes from an anonymous `Comparator`:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│            From Anonymous Inner Class to Lambda Expression              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Verbose Anonymous Class:                                              │
│     new Comparator<Student>() {                                         │
│         @Override                                                       │
│         public int compare(Student o1, Student o2) {                    │
│             return -(int)(o1.marks - o2.marks);                         │
│         }                                                               │
│     }                                                                   │
│                                                                         │
│                         │  Keep ONLY (parameters) -> body               │
│                         ▼                                               │
│                                                                         │
│   Concise Lambda Expression:                                            │
│     (o1, o2) -> -(int)(o1.marks - o2.marks)                             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 03. Lambda Functions & Functional Interfaces (`Consumer` & `Operation`)

Wait—why did Java allow `(o1, o2) -> ...` to stand in for `Comparator<Student>`?
Because `Comparator` has **only one abstract method (`compare`)**! Any interface with **exactly one abstract method** is called a **Functional Interface**, and a lambda expression is simply a one-line implementation of that single abstract method.

Let's see two practical examples—one built into `ArrayList`, and one functional interface we write ourselves:

### 1. `ArrayList.forEach()` with `Consumer<Integer>`

Inside `ArrayList`, `.forEach(...)` expects a **`Consumer<T>`** functional interface (whose single abstract method `accept(T t)` takes one value and returns nothing):

```java
import java.util.ArrayList;
import java.util.function.Consumer;

ArrayList<Integer> arr = new ArrayList<>();
for (int i = 0; i < 5; i++) {
    arr.add(i + 1);
}

// Inline lambda
arr.forEach((item) -> System.out.println(item * 2));

// Or store the lambda inside a Consumer variable first!
Consumer<Integer> fun = (item) -> System.out.println(item * 2);
arr.forEach(fun);
```

### 2. Custom Functional Interface (`Operation`)

Want your own method-like lambdas for math operations? Declare an interface with one abstract method and store different lambdas in variables:

```java
@FunctionalInterface
interface Operation {
    int operation(int a, int b);
}

public class LambdaFunctions {
    private int operate(int a, int b, Operation op) {
        return op.operation(a, b);
    }

    public static void main(String[] args) {
        Operation sum  = (a, b) -> a + b;
        Operation prod = (a, b) -> a * b;
        Operation sub  = (a, b) -> a - b;

        LambdaFunctions calc = new LambdaFunctions();
        System.out.println(calc.operate(5, 3, sum));  // 8
        System.out.println(calc.operate(5, 3, prod)); // 15
        System.out.println(calc.operate(5, 3, sub));  // 2
    }
}
```

Adding `@FunctionalInterface` is optional, just like `@Override`, and acts as a safety check: if someone later accidentally adds a second abstract method inside `Operation`, the compiler catches it immediately!

:::solution{title="Checkpoint: Can you write a lambda for an interface that has TWO abstract methods?"}
**No.** If an interface defines two or more abstract methods, Java cannot guess which method body `(a, b) -> ...` belongs to. Lambdas work *only* with **functional interfaces** (interfaces with a single abstract method).
:::

---

## 04. Quick Check

1. What integer sign convention does `compareTo(T o)` expect (`< 0`, `0`, `> 0`)?
2. Why does `arr.forEach((item) -> System.out.println(item * 2));` compile without writing `new Consumer<Integer>() { ... }`?

:::solution{title="Check Your Answers"}
1. Negative (`< 0`) when `this` comes before `o`, `0` when they are equal in ordering, and positive (`> 0`) when `this` comes after `o`.
2. Because `Consumer<T>` is a **functional interface** with one abstract method (`accept(T)`), so the compiler maps the lambda `(item) -> ...` directly to `accept`.
:::

---

## 05. What Comes Next?

What happens when something goes wrong while your program runs—like dividing by zero (`a / 0`), casting a wrong object, or missing a file? Does Java just crash, or can you intercept failures gracefully and build your own custom errors?

We cover **Exception Handling (`Throwable`, Checked vs. Unchecked, `try/catch/finally`, `throw`/`throws`, and Custom Exceptions)** next in **Lesson 1.19**.

---

## 06. References & Official Docs

- [Oracle Java 21 API — `java.lang.Comparable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
- [Oracle Java Tutorials — Lambda Expressions](https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html)
- [Oracle Java 21 API — `java.util.function.Consumer`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Consumer.html)

---

## 07. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`Comparable<T>`** | A generic interface with `compareTo(T o)` defining a class's natural sort order. |
| **`Comparator<T>`** | A functional interface (`compare(T o1, T o2)`) used to supply custom or multiple sort orders externally. |
| **Lambda expression** | A concise inline function `(params) -> body` implementing a functional interface's single abstract method. |
| **Functional interface** | An interface containing exactly one abstract method (optionally marked `@FunctionalInterface`). |
