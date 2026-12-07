---
title: "Predicate, Function, Consumer & Supplier"
slug: java-8-predicate-function-consumer-supplier
subject: backend-distributed-systems
abstract: "Complete guide to Java 8's four core predefined functional interfaces in java.util.function—Predicate (test), Function (apply), Consumer (accept), and Supplier (get)—with step-by-step lambda simplifications, examples, and comparison before diving into the Streams API."
tags:
  - java
  - java-8
  - java-core
  - functional-interfaces
  - lambdas
  - predicate
  - consumer
published: true
publishDate: Dec 07, 2026
updatedDate: Dec 07, 2026
readTime: 06m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: java-core-oop-deep-dives
  name: "Java Core"
  module: "java-mod-04"
  moduleName: "Java 8"
  lesson: "4.4"
---

# `Predicate`, `Function`, `Consumer` & `Supplier` (Java 8)

Once you understand functional interfaces and lambda expressions, Java 8 gives you a set of **predefined functional interfaces** inside `java.util.function` that appear everywhere in modern Java code—especially inside the **Streams API**.

Four of them show up constantly in interviews and real-world projects:
1. **`Predicate<T>`**
2. **`Function<T, R>`**
3. **`Consumer<T>`**
4. **`Supplier<T>`**

---

## 1. Quick Recap: Custom Functional Interfaces & Lambdas

A **functional interface** has **exact 1 abstract method**—not 0, not 2+. Marking an interface with `@FunctionalInterface` asks the compiler to enforce that rule:

```java
@FunctionalInterface
public interface Greeting {
    void greet(); // Valid: exactly 1 abstract method
}
```

- Removing `greet()` (0 abstract methods) or adding `void greetTwo();` (2 abstract methods → *"Multiple non-overriding abstract methods found"*) causes a compilation error.
- Using a lambda expression, we implement `greet()` cleanly:

```java
Greeting g1 = () -> {
    System.out.println("Hello world");
};

g1.greet(); // Prints: Hello world
```

Remember: defining `g1` only writes the **implementation**—nothing runs until **`g1.greet()`** is actually invoked.

`Greeting` is a custom interface *we* wrote. Now let's inspect the four ready-made interfaces Java 8 gives us out of the box.

---

## 2. `Predicate<T>` — Conditional Testing (`boolean test(T t)`)

**`Predicate<T>`** is a predefined functional interface that accepts **one argument** of generic type `T` and always returns a **`boolean`**. It is mainly used for **conditional checks / filtering**.

```java
@FunctionalInterface
public interface Predicate<T> {
    boolean test(T t);
}
```

Whatever type you pass in generics (`<Integer>`, `<String>`, etc.) becomes the exact parameter type of `test(...)`.

### Example 1: Check Whether a Number Is Even (`Predicate<Integer>`)

Start with the full multi-line block inside `{ }`, then invoke `p1.test(...)`:

```java
Predicate<Integer> p1 = (num) -> {
    if (num % 2 == 0) {
        return true;
    } else {
        return false;
    }
};

System.out.println(p1.test(10)); // true
System.out.println(p1.test(7));  // false
```

First simplify the body to `return num % 2 == 0;`. Because it's now a **single-line expression** with a single parameter, drop the braces, semicolon, `return`, and `( )`:

```java
Predicate<Integer> p1 = num -> num % 2 == 0;
```

### Example 2: Check Whether a String Is Empty (`Predicate<String>`)

Verbose form:

```java
Predicate<String> p2 = (str) -> {
    if (str.isEmpty()) {
        return true;
    } else {
        return false;
    }
};

System.out.println(p2.test(""));       // true
System.out.println(p2.test("Shivam")); // false
```

Single-line simplified form:

```java
Predicate<String> p2 = str -> str.isEmpty();
```

Output across all four calls:
```text
true
false
true
false
```

---

## 3. `Function<T, R>` — Data Transformation (`R apply(T t)`)

**`Function<T, R>`** accepts **one input argument** of type `T` and returns a result of type `R` via its abstract method **`apply(T t)`**.

```java
@FunctionalInterface
public interface Function<T, R> {
    R apply(T t);
}
```

Unlike `Predicate` (whose return type is fixed to `boolean`), `Function` lets you choose **both** the input type `T` and the output type `R`—making it ideal for **transforming or mapping data** from one shape to another.

### Example 1: String → Length (`Function<String, Integer>`)

```java
Function<String, Integer> f1 = (str) -> {
    return str.length();
};

System.out.println(f1.apply("Shivam")); // 6
```

Simplified single-line form (omitting braces, `return`, and parentheses):

```java
Function<String, Integer> f1 = str -> str.length();
```

### Example 2: Number → Square (`Function<Integer, Integer>`)

Here both the input and return generic types are `Integer`:

```java
Function<Integer, Integer> f2 = number -> number * number;

System.out.println(f2.apply(10)); // 100
```

---

## 4. `Consumer<T>` — Input Without Return (`void accept(T t)`)

**`Consumer<T>`** takes **one input argument** of type `T` and returns **nothing (`void`)** via its abstract method **`accept(T t)`**. It is used whenever you want to consume or act on data (printing, logging, saving) without returning a result.

```java
@FunctionalInterface
public interface Consumer<T> {
    void accept(T t);
}
```

### Example 1: Print a Name (`Consumer<String>`)

```java
Consumer<String> c1 = name -> System.out.println("My name is " + name);
c1.accept("Shivam");
```

Output:
```text
My name is Shivam
```

### Example 2: Print an Age (`Consumer<Integer>`)

```java
Consumer<Integer> c2 = age -> System.out.println("My age is " + age);
c2.accept(28);
```

Output:
```text
My age is 28
```

Neither `c1.accept(...)` nor `c2.accept(...)` returns anything (`void`).

---

## 5. `Supplier<T>` — Output Without Input (`T get()`)

**`Supplier<T>`** takes **no input arguments** and returns a value of type `T` via its abstract method **`get()`**. It is the exact opposite of `Consumer`:
- **`Consumer<T>`:** takes input → returns nothing (`void`).
- **`Supplier<T>`:** takes no input → generates/supplies a value (`T`).

```java
@FunctionalInterface
public interface Supplier<T> {
    T get();
}
```

### Example 1: Generate an Integer (`Supplier<Integer>`)

Verbose form:

```java
Supplier<Integer> s1 = () -> {
    return (int) Math.random();
};

System.out.println(s1.get());
```

Simplified single-line form (notice empty `()` stays required because there are 0 arguments):

```java
Supplier<Integer> s1 = () -> (int) Math.random();
System.out.println(s1.get()); // Prints 0!
```

*(Note why `(int) Math.random()` prints `0` repeatedly: `Math.random()` returns a `double` in `[0.0, 1.0)`, so casting it to `(int)` directly before multiplying truncates the decimal part to `0`. If you want random integers like `0..99`, write `(int) (Math.random() * 100)`.)*

### Example 2: Multi-Line String Concatenation (`Supplier<String>`)

Because this implementation has multiple lines, curly braces **`{ }`** and **`return`** must stay:

```java
Supplier<String> s2 = () -> {
    String a = "Shivam";
    String b = "Gupta";
    return a.concat(b);
};

System.out.println(s2.get()); // ShivamGupta
```

---

## 6. Quick Reference Comparison (`java.util.function`)

| Interface | Abstract Method | Input | Return Type | Primary Purpose | Streams API Preview |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Predicate<T>`** | `boolean test(T t)` | 1 arg (`T`) | `boolean` | Conditional testing | `filter(...)` |
| **`Function<T, R>`** | `R apply(T t)` | 1 arg (`T`) | `R` | Transforming / mapping data | `map(...)` |
| **`Consumer<T>`** | `void accept(T t)` | 1 arg (`T`) | `void` (none) | Consuming data / side effects | `forEach(...)` |
| **`Supplier<T>`** | `T get()` | 0 args | `T` | Generating / supplying data | `Stream.generate(...)` |

---

## Key Takeaways

- **`Predicate<T>` (`test`)** checks a condition and returns `boolean`.
- **`Function<T, R>` (`apply`)** maps an input `T` into a result `R`.
- **`Consumer<T>` (`accept`)** accepts `T` and returns nothing (`void`).
- **`Supplier<T>` (`get`)** takes `()` and supplies `T`—mirroring `Consumer` in reverse.
- **Single-line rule:** Whenever a lambda contains a single expression, drop `{ }`, semicolon, and `return`; whenever there is only 1 parameter, drop `( )` too (keep `()` for 0 parameters in `Supplier`).
