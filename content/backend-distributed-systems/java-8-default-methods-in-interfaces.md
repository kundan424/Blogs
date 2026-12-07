---
title: "Default Methods in Interfaces"
slug: java-8-default-methods-in-interfaces
subject: backend-distributed-systems
abstract: "Deep dive into Java 8 default methods in interfaces—covering concrete interface bodies, why backward compatibility motivated them (Payment refund & java.util.List examples), overriding rules, resolving the multiple-inheritance Diamond Problem with Interface.super, class-vs-interface precedence, and why Object methods cannot be overridden as default."
tags:
  - java
  - java-8
  - java-core
  - interfaces
  - default-methods
  - backward-compatibility
  - oop
published: true
publishDate: Dec 07, 2026
updatedDate: Dec 07, 2026
readTime: 08m read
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
  lesson: "4.1"
---

# Default Methods in Interfaces (Java 8)

One of the most frequently asked Java 8 interview topics is **default methods in interfaces**.

Before Java 8, interfaces could only declare `abstract` methods—method signatures with **no body**. Java 8 changed that by letting us write **fully implemented concrete methods inside an interface** using the `default` keyword. Because they use the `default` modifier, they are known as **default methods**.

---

## 1. What Is a Default Method?

Let's start with a minimal interface `MyInterface`. Before Java 8, a method inside an interface looked like this:

```java
public interface MyInterface {
    void method(); // Abstract method — no body allowed
}
```

If you tried to attach a method body directly inside the interface without `default`:

```java
public interface MyInterface {
    void method() { // Compile Error!
        System.out.println("This is a default method");
    }
}
```

Java rejects it with the compile-time error:
> **"Interface abstract methods cannot have a body."**

With Java 8, adding the **`default`** keyword resolves the error cleanly—allowing both method declaration and implementation directly inside the interface:

```java
public interface MyInterface {
    default void method() {
        System.out.println("This is a default method");
    }
}
```

Any class implementing `MyInterface` automatically inherits this implementation without needing to implement `method()` itself:

```java
public class MyChildClass implements MyInterface {
    // No implementation required here!
}

public class Main {
    public static void main(String[] args) {
        MyChildClass obj = new MyChildClass();
        obj.method();
    }
}
```

Output:

```text
This is a default method
```

---

## 2. Why Were Default Methods Introduced? (**Backward Compatibility**)

The core reason Java 8 introduced default methods is **backward compatibility**.

Before Java 8, adding even one new method to an existing interface forced **every single implementing class** to implement that method immediately—otherwise, existing code failed to compile!

### Real-World Example: `Payment` Interface

Suppose you start with a `Payment` interface and three implementations (`CreditCard`, `NetBanking`, `UPI`):

```java
public interface Payment {
    void pay();
}

public class CreditCard implements Payment {
    @Override
    public void pay() { /* Credit card payment */ }
}

public class NetBanking implements Payment {
    @Override
    public void pay() { /* Net banking payment */ }
}

public class UPI implements Payment {
    @Override
    public void pay() { /* UPI payment */ }
}
```

Now suppose business requirements expand and you add a new `refund()` method as a normal abstract method:

```java
public interface Payment {
    void pay();
    void refund(); // Breaks CreditCard, NetBanking, and UPI!
}
```

Every implementing class immediately breaks with:
> **"Class 'CreditCard' must either be declared abstract or implement abstract method 'refund()' in 'Payment'"**

Why does the compiler insist? Because if a caller instantiates `NetBanking` and calls `refund()`, the compiler wouldn't know what code to execute unless a body exists somewhere!

You *could* go edit `CreditCard`, `NetBanking`, and `UPI` individually—**but imagine an interface with hundreds of implementations across different teams or codebases.** Forcing every existing class to implement `refund()` breaks backward compatibility and creates massive friction.

With **`default`**, you add `refund()` directly with a fallback body:

```java
public interface Payment {
    void pay();

    default void refund() {
        System.out.println("Default refund flow executed");
    }
}
```

Now all existing implementations compile untouched! If a class chooses to use the fallback, `Default refund flow executed` runs automatically; if a class wants custom behavior, it simply overrides `refund()`.

### How Java Used This in `java.util.List`

Java's own standard library team faced this exact challenge when adding Java 8 capabilities to **`java.util.List`**. Millions of `List` implementations exist worldwide—adding abstract methods to `List` would have broken codebases globally. So Java added new methods directly inside `List.java` using **`default`**:
- `default Spliterator<E> spliterator() { ... }`
- `default void sort(Comparator<? super E> c) { ... }`
- `default void replaceAll(UnaryOperator<E> operator) { ... }`

---

## 3. Five Key Rules of Default Methods

### Rule 1: Multiple Default Methods Are Allowed in One Interface

An interface is not limited to a single `default` method—you can define as many as needed:

```java
public interface Payment {
    void pay();

    default void refund() {
        System.out.println("Default refund flow executed");
    }

    default boolean isValidPayment() {
        return true;
    }
}
```

---

### Rule 2: Child Classes Can Override Default Methods (`CreditCard` vs. `UPI`)

If an implementing class wants custom logic, it can override the `default` method (leaving out the `default` keyword in the class). Classes that don't override keep using the interface's default body.

```java
public class CreditCard implements Payment {
    @Override
    public void pay() { /* ... */ }

    @Override
    public void refund() {
        System.out.println("CC refund flow executed");
    }
}

public class UPI implements Payment {
    @Override
    public void pay() { /* ... */ }
    // Does not override refund() -> inherits default implementation
}
```

Testing both in `Main`:

```java
public class Main {
    public static void main(String[] args) {
        CreditCard obj1 = new CreditCard();
        obj1.refund();

        UPI obj2 = new UPI();
        obj2.refund();
    }
}
```

Output:

```text
CC refund flow executed
Default refund flow executed
```

---

### Rule 3: Multiple Inheritance / The Diamond Problem (`InterfaceName.super`)

What happens if a class implements **two interfaces** that both define a `default` method with the **same signature**?

```java
public interface Calculator {
    default int operate(int a, int b) {
        return a + b; // Addition
    }
}

public interface Calculator1 {
    default int operate(int a, int b) {
        return a * b; // Multiplication
    }
}
```

If `CalculatorImpl` implements both without overriding `operate`:

```text
      Calculator (operate: a + b)         Calculator1 (operate: a * b)
                   \                               /
                    \                             /
                     v                           v
               CalculatorImpl implements Calculator, Calculator1
                     --> Compiler ambiguity: which operate() to call?!
```

This creates the classic **Multiple Inheritance / Diamond Problem**. Because both interfaces offer concrete bodies for `operate(int, int)`, the compiler refuses to guess and **forces `CalculatorImpl` to override `operate` itself**.

Inside that override, you can write custom logic or explicitly pick one interface's implementation using **`InterfaceName.super.methodName(...)`**:

```java
public class CalculatorImpl implements Calculator, Calculator1 {

    @Override
    public int operate(int a, int b) {
        return Calculator.super.operate(a, b); // Calls Calculator's a + b
        // Or: return Calculator1.super.operate(a, b); // Calls Calculator1's a * b
    }
}
```

Calling from `Main`:

```java
public class Main {
    public static void main(String[] args) {
        CalculatorImpl c = new CalculatorImpl();
        System.out.println(c.operate(10, 20));
    }
}
```

- With `Calculator.super.operate(a, b)` → prints **`30`**.
- Switching to `Calculator1.super.operate(a, b)` → prints **`200`**.

---

### Rule 4: Class vs. Interface Precedence (Classes Always Win)

Now flip `Calculator1` from an interface into a **regular class**, while `Calculator` remains an **interface** with a `default` method of the exact same signature:

```java
public class Calculator1 {
    public int operate(int a, int b) {
        return a * b; // Multiplication
    }
}

public interface Calculator {
    default int operate(int a, int b) {
        return a + b; // Addition
    }
}

public class CalculatorImpl extends Calculator1 implements Calculator {
    // No compile error! Does not need to override operate()
}
```

Running `Main`:

```java
CalculatorImpl c = new CalculatorImpl();
System.out.println(c.operate(10, 20));
```

Output:

```text
200
```

Why did multiplication run instead of addition?

> **Precedence Rule:** Whenever a class extends a superclass and implements an interface that both define a method with the same signature, **the class always takes higher precedence (Priority 1)** over the interface's `default` method (Priority 2).

---

### Rule 5: You Cannot Override `java.lang.Object` Methods With `default`

Every Java class automatically inherits `java.lang.Object` (which defines methods such as `equals(Object obj)`). While any *class* can override `Object` methods, an **interface cannot declare a `default` method overriding a member of `java.lang.Object`**:

```java
public interface MyInterface {
    // Compile Error!
    default boolean equals(Object obj) {
        return false;
    }
}
```

The compiler rejects this immediately:
> **"Default method 'equals' overrides a member of 'java.lang.Object'"**

Because every implementing class already inherits `equals`, `hashCode`, and `toString` directly from `Object` (and per Rule 4, classes always take precedence over interface defaults), any `default` override of an `Object` method in an interface would be unreachable and invalid.

---

## Key Takeaways

- **`default` methods** let Java 8+ interfaces provide concrete method implementations using the `default` modifier.
- **Backward Compatibility** is the primary reason they exist—letting API authors evolve interfaces (such as `Payment.refund()` or `List.sort()` / `spliterator()` / `replaceAll()`) without breaking existing classes.
- **Overriding & Multiple Defaults:** One interface can hold multiple `default` methods, and implementing classes can override any of them optionally.
- **Resolving Conflicts:** Implementing two interfaces with conflicting `default` signatures forces an explicit override (often delegating via `InterfaceName.super.method(...)`), whereas a **superclass method always beats an interface `default` method**.
- **`Object` Restriction:** Interfaces cannot use `default` to override methods of `java.lang.Object` (like `equals`).
