---
title: "Exception Handling: Throwable Hierarchy, try/catch/finally & Custom Exceptions"
slug: java-oop-exception-handling-throw-throws-and-custom-exceptions
subject: backend-distributed-systems
abstract: Understand Error vs. Exception (checked vs. unchecked), handle runtime failures safely with ordered try/catch/finally blocks, compare throw vs. throws, and build custom exceptions.
tags: [java, oop, exceptions, try-catch-finally, custom-exceptions, java-core]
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
  lesson: "1.19"
---

What happens when your program tries to divide `5 / 0`, open a file that doesn't exist, or call a method on `null`? Without any guardrails, Java abruptly stops the program, prints a red stack trace, and skips every line of code after the failure.

**Exception handling** lets your code catch those failures cleanly, print a helpful message or recover, still run cleanup code, and keep the rest of the application alive.

---

## 01. `Throwable` Hierarchy: `Error` vs. Checked & Unchecked `Exception`

In Java, *everything* that can be thrown inherits from `java.lang.Throwable`. Right underneath `Throwable`, Java splits problems into two very different branches:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Java Throwable Class Hierarchy                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                               Throwable                                 │
│                       ┌───────────┴───────────┐                         │
│                       ▼                       ▼                         │
│                     Error                 Exception                     │
│             (Unrecoverable JVM bugs)          │                         │
│              • StackOverflowError     ┌───────┴───────────────┐         │
│              • OutOfMemoryError       ▼                       ▼         │
│                               Checked Exceptions    RuntimeException    │
│                               (Checked at Compile) (Unchecked / Runtime)│
│                                • IOException        • ArithmeticException│
│                                • CloneNotSupported  • NullPointerExcept. │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Look closely at those three leaves:
1. **`Error` (Unrecoverable):** Severe JVM-level failures like running out of RAM (`OutOfMemoryError`) or infinite recursion blowing the stack (`StackOverflowError`). Your code normally cannot recover from an `Error`.
2. **Checked `Exception` (Compile-Time Check):** Problems your program can reasonably anticipate—like a missing file (`IOException` from Module 03) or trying to clone an unsupported object (`CloneNotSupportedException`, coming in Lesson 1.20). The compiler **refuses to compile** unless you catch or declare them with `throws`.
3. **Unchecked `Exception` (`RuntimeException` subclasses):** Logic bugs like dividing by zero (`ArithmeticException`) or going past an array's end (`ArrayIndexOutOfBoundsException`). The compiler doesn't force a `try/catch` here—Java discovers them at runtime.

---

## 02. `try` / `catch` / `finally` and Catch Ordering

Suppose `int b = 0;` and you try `int c = a / b;`. Wrap risky lines inside a **`try`** block, handle failures in **`catch`**, and put guaranteed cleanup code inside **`finally`**:

```java
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = 0;

        try {
            divide(a, b);
        } catch (ArithmeticException e) {
            // More specific exception MUST come BEFORE general Exception!
            System.out.println(e.getMessage());
        } catch (Exception e) {
            System.out.println("Normal exception: " + e.getMessage());
        } finally {
            System.out.println("This will always execute");
        }
    }

    static int divide(int a, int b) throws ArithmeticException {
        if (b == 0) {
            throw new ArithmeticException("Please do not divide by zero");
        }
        return a / b;
    }
}
```

Output:

```text
Please do not divide by zero
This will always execute
```

Three rules save you from common bugs here:
- **Specific before general in `catch` blocks:** Always put `catch (ArithmeticException e)` **above** `catch (Exception e)`. Remember Lesson 1.8: since `ArithmeticException` *is* an `Exception`, putting `catch (Exception e)` first catches everything, making the second catch block unreachable and causing a **compile error**!
- **`finally` runs no matter what:** Whether `try` succeeds cleanly or throws an exception caught by `catch`, `finally` still executes (making it great for cleanup—though for `AutoCloseable` files, `try-with-resources` from Lesson 3.1 automates it even cleaner).
- **Only one `finally` per `try`:** You can attach multiple `catch` blocks to one `try`, or even skip `catch` (`try { ... } finally { ... }`), but at most one `finally` block.

---

## 03. `throw` vs. `throws`

Students mix up these two keywords because they look almost identical—here is the clean difference:

| Keyword | Where You Write It | What It Does |
| --- | --- | --- |
| **`throw`** | Inside a method body (`throw new ArithmeticException("...");`) | Actually **triggers/throws** a single exception object right then and there. |
| **`throws`** | In the method header (`static int divide(...) throws ArithmeticException`) | **Declares/warns** callers that this method may pass back that exception for them to handle. |

Think of `throw` as pulling the fire alarm inside a room, and `throws` as the warning sign on the door telling anyone walking in that an alarm might go off! Notice `divide(...)` uses **both**: `throws ArithmeticException` on the signature to warn callers, and `throw new ArithmeticException(...)` inside the `if (b == 0)` check.

---

## 04. Writing Custom Exceptions (`extends Exception`)

Built-in exceptions like `ArithmeticException` cover math bugs, not your own app rules—like rejecting a forbidden username or negative balance. Creating your own checked exception takes just three lines: simply **extend `Exception`** and pass the error message up to `Exception` using **`super(message)`** (Lesson 1.8!):

```java
public class MyException extends Exception {
    public MyException(String message) {
        super(message);
    }
}
```

Use it just like any standard exception:

```java
try {
    String name = "Kunal";
    if (name.equals("Kunal")) {
        throw new MyException("Name is Kunal");
    }
} catch (MyException e) {
    System.out.println(e.getMessage()); // Name is Kunal
}
```

:::solution{title="Checkpoint: Why did extending Exception make MyException a Checked Exception?"}
Look back at Section 01's hierarchy diagram: any exception extending `Exception` directly (without extending `RuntimeException`) is treated as a **Checked Exception**, meaning the compiler requires callers to wrap `throw new MyException(...)` in `try/catch` or declare `throws MyException`. If you want an unchecked custom exception instead, extend `RuntimeException`.
:::

---

## 05. Quick Check

1. Why does putting `catch (Exception e)` above `catch (ArithmeticException e)` fail to compile?
2. What is the difference between **`throw`** and **`throws`**?

:::solution{title="Check Your Answers"}
1. Because `ArithmeticException` is a subclass of `Exception`, `catch (Exception e)` intercepts it first, making the more specific `catch (ArithmeticException e)` block unreachable dead code.
2. **`throw`** executes inside a method body to actually throw an exception instance (`throw new ...`). **`throws`** appears in the method signature to declare which exceptions the method may propagate to callers.
:::

---

## 06. What Comes Next?

Look back at Section 01's checked-exception examples—remember **`CloneNotSupportedException`**?

Suppose you want to duplicate a `Human` object (`Human twin = (Human) kunal.clone();`) without writing a huge copy constructor field-by-field. Java's `Object.clone()` throws `CloneNotSupportedException` unless you follow a specific rule—and it comes with a major catch between **Shallow Copy** and **Deep Copy**!

We wrap up Module 01 with **Object Cloning (`Cloneable`, Shallow Copy vs. Deep Copy)** in **Lesson 1.20**.

---

## 07. References & Official Docs

- [Oracle Java Tutorials — Exceptions (`try`, `catch`, `finally`, `throw`, `throws`)](https://docs.oracle.com/javase/tutorial/essential/exceptions/)
- [Oracle Java 21 API — `java.lang.Throwable`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)
- [Oracle Java 21 API — `java.lang.Exception`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Exception.html)

---

## 08. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`Error`** | Serious, typically unrecoverable JVM-level failure (such as `OutOfMemoryError` or `StackOverflowError`). |
| **Checked exception** | An `Exception` subclass (not under `RuntimeException`) that the compiler requires you to handle or declare with `throws`. |
| **Unchecked exception** | A `RuntimeException` subclass (`ArithmeticException`, `NullPointerException`) checked at runtime rather than forced by the compiler. |
| **`try` / `catch` / `finally`** | Blocks to run risky code (`try`), handle specific exceptions (`catch`), and always execute cleanup code (`finally`). |
| **`throw` vs. `throws`** | `throw` triggers an exception object explicitly; `throws` declares potential exceptions in a method signature. |
| **Custom exception** | A user-defined exception class extending `Exception` (checked) or `RuntimeException` (unchecked). |
