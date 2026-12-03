---
title: "Java I/O Streams, Hierarchy & AutoCloseable Resource Safety"
slug: java-io-streams-hierarchy-and-autocloseable
subject: backend-distributed-systems
abstract: Understand what a Java I/O stream actually is, how System.in, System.out, and System.err work, why Java separates byte streams from character streams, how Scanner wraps InputStream, and why try-with-resources with AutoCloseable prevents resource leaks.
tags:
  - java
  - file-handling
  - java-io
  - streams
  - autocloseable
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
  module: "java-mod-03"
  moduleName: "File Handling & Java I/O (java.io)"
  lesson: "3.1"
---

# Java I/O Streams, Hierarchy & `AutoCloseable` Resource Safety

When you write your first Java programs, input and output look simple: `Scanner` reads from the keyboard, and `System.out.println` prints to the screen.

That works fine for 5 numbers. Now imagine you are in a coding assessment or competitive programming contest where a test case feeds **100,000 lines** of numbers from a file, or your backend service needs to read and save reports to disk. Typing into the console won't help—and `Scanner` starts timing out.

That is why Java gives us the `java.io` package. Let us look at the **logic** behind how Java thinks about input and output so every class in `java.io` makes instant sense.

![Java I/O Streams, Byte vs. Character Hierarchy, and AutoCloseable](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-03_lesson-3.1_streams-hierarchy-and-autocloseable.svg)

---

## 01. What Is a Stream? (And Why We Need It)

Think of a **stream** like a **one-way water pipe** connecting your Java program to the outside world.

On the other end of that pipe could be a keyboard, a console window, a file on your hard drive, or even a network socket. Your Java code does not want to care about the hardware details of an SSD vs. a keyboard. So Java hides those details behind one clean idea: **a stream is simply an ordered sequence of data flowing into or out of your program.**

- **Input Stream:** Data flows *into* your Java program (from a keyboard or file).
- **Output Stream:** Data flows *out of* your Java program (to a console or file).

### Why File I/O Matters in Real Coding & Contests

In competitive programming and technical assessments, test platforms often run your code against huge inputs stored in files (for example, reading from `input.txt` and writing answers to `output.txt`). Reading and writing files directly is also how real Java tools read logs, export CSVs, and save user data.

### Java's Three Predefined Standard Streams

Every Java program starts with three ready-to-use streams already wired up inside `java.lang.System`:

1. **`System.in`** (type: `InputStream`) — Standard input, usually connected to your **keyboard**.
2. **`System.out`** (type: `PrintStream`) — Standard output, connected to your **console** for normal messages.
3. **`System.err`** (type: `PrintStream`) — Standard error, also prints to your console, reserved for **error messages** (so you can separate normal output from errors when redirecting to log files).

```java title="StandardStreamsDemo.java"
import java.io.IOException;

public class StandardStreamsDemo {
    public static void main(String[] args) throws IOException {
        System.out.println("Type one character and press Enter:");

        // System.in is an InputStream, so read() grabs ONE raw byte
        int rawByte = System.in.read();

        System.out.println("Byte value received: " + rawByte);
        System.err.println("Example error channel message (System.err)");
    }
}
```

Try running that and typing `A`. Why does `System.in.read()` print `65` instead of `'A'`? Because `System.in` is a **byte stream**—it only sees raw byte numbers! Let us see why Java splits streams into two separate families.

---

## 02. Byte Streams vs. Character Streams (The 4 Base Classes)

Suppose you want to work with two very different kinds of files:
1. A `.png` photo or `.pdf` file (raw binary data).
2. A `.txt` file containing English, Hindi (`नमस्ते`), Sanskrit (`धर्म`), or Chinese (`你好`).

If Java used a single stream class for both, handling multi-byte languages like Hindi or Sanskrit would be messy and error-prone. So `java.io` splits all I/O into **two categories**, built on **four abstract base classes**:

| Stream Type | Data Format | Common Use Cases | Input Base Class | Output Base Class | Naming Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Byte Streams** | Raw 8-bit binary bytes | Images, audio, PDFs, ZIPs, raw binary files | `InputStream` | `OutputStream` | Ends in `InputStream` / `OutputStream` |
| **Character Streams** | 16-bit Unicode characters | Text files, Hindi, Sanskrit, Chinese, logs | `Reader` | `Writer` | Ends in `Reader` / `Writer` |

Look at that **Naming Rule** column—it is the best shortcut in `java.io`:
- See `FileInputStream` or `BufferedOutputStream`? Ends in `Stream` → **Byte stream**.
- See `FileReader` or `BufferedWriter`? Ends in `Reader` / `Writer` → **Character stream**.

### Abstract Methods & Checked `IOException`

All four base classes (`InputStream`, `OutputStream`, `Reader`, `Writer`) are `abstract`. Subclasses implement the core abstract methods—mainly `read()` to pull data in and `write()` to push data out.

Because physical files can be missing, locked, or corrupted at any moment, Java forces you to handle (or declare `throws`) a checked **`IOException`**.

### Wait—Where Does `Scanner` Fit In?

Java beginners often think `Scanner` is a completely separate input system from `System.in`.

Look at what you actually write:

```java title="ScannerWrappingStream.java"
import java.util.Scanner;

public class ScannerWrappingStream {
    public static void main(String[] args) {
        // Scanner is NOT a stream itself—it WRAPS an InputStream (System.in)
        Scanner sc = new Scanner(System.in);

        System.out.println("Enter your age:");
        int age = sc.nextInt();
        System.out.println("Age: " + age);

        sc.close();
    }
}
```

**Why is `Scanner` convenient yet slow?**
`Scanner` sits on top of `InputStream` (`System.in`) and uses **regular expressions (regex)** behind the scenes to split text into `nextInt()`, `nextDouble()`, and `nextLine()`. That regex parsing is great for small homework tasks, but on 100,000 lines in competitive programming, it makes your program noticeably slow. (In Lesson 3.2, we replace `Scanner` with `BufferedReader` for fast I/O!)

---

## 03. Resource Management: `.close()`, `AutoCloseable` & `try-with-resources`

Whenever your Java program opens a file or stream, the operating system lends your process a **system handle** (a file descriptor). Your OS only allows a limited number of open handles at once—and on Windows, leaving a file open locks it so other programs cannot delete or edit it.

So every stream you open **must** be closed with `.close()` when you finish.

Before Java 7, developers had to write clunky `try { ... } finally { ... }` blocks to make sure `.close()` ran even if an error happened halfway through. Starting in **Java 7**, any class that implements the **`AutoCloseable`** interface (which includes every `InputStream`, `OutputStream`, `Reader`, `Writer`, and `Scanner`) can be placed inside **`try (...)`**—called **try-with-resources**:

```java title="TryWithResourcesExample.java"
import java.io.FileReader;
import java.io.IOException;

public class TryWithResourcesExample {
    public static void main(String[] args) {
        // FileReader implements AutoCloseable, so Java closes it automatically when the block ends
        try (FileReader fr = new FileReader("note.txt")) {
            int ch = fr.read();
            System.out.println("First character code: " + ch);
        } catch (IOException e) {
            System.err.println("Could not read file: " + e.getMessage());
        }
    }
}
```

**Why this is so much cleaner:**
- Even if `fr.read()` throws an `IOException`, Java automatically calls `fr.close()` before leaving the `try` block.
- Zero forgotten `.close()` calls, zero leaked file handles, and no messy nested `finally` blocks.

:::callout{type="tip" title="Multiple Resources in One try (...)"}
If you open two streams (for example, reading from one file and writing to another), declare both inside `try (...)` separated by a semicolon (`;`). Java automatically closes them in **reverse order** of how you opened them.
:::

---

## 04. Check Your Understanding

Try predicting the answer to each question before unfolding the solution.

:::solution{title="Question 1: Why does System.in.read() print 65 when you type A?"}
**Try thinking about the stream type:**
In Section 01, `System.in.read()` returned `65` when the user typed `A`. Why didn't it return `'A'`?

**Answer:**
Because `System.in` is an **`InputStream`** (a byte stream), not a character `Reader`. Its `read()` method returns the raw byte value as an `int` (`65` is the ASCII/UTF-8 byte code for `'A'`). To turn raw bytes into readable characters automatically, you need a byte-to-character bridge like `InputStreamReader` (which we cover in Lesson 3.2!).
:::

:::solution{title="Question 2: Which stream family should you pick for a PDF vs. a Sanskrit text file?"}
**Quick Check:**
1. You want to copy `resume.pdf`. Should you use `InputStream`/`OutputStream` or `Reader`/`Writer`?
2. You want to read a file containing Hindi/Sanskrit verses. Which family should you use?

**Answer:**
1. **`resume.pdf` → Byte Streams (`InputStream` / `OutputStream`).** A PDF is binary data; decoding it as text characters would corrupt the file.
2. **Hindi/Sanskrit text → Character Streams (`Reader` / `Writer`).** Character streams handle multi-byte Unicode text cleanly so letters don't split into broken symbols.
:::

:::solution{title="Question 3: Why does try (Scanner sc = new Scanner(System.in)) work without calling sc.close()?"}
**Think about `AutoCloseable`:**
In Section 03, we said `try-with-resources` works on file streams. Does it also work on `Scanner`?

**Answer:**
**Yes!** `Scanner` implements `Closeable` (which extends `AutoCloseable`). When `try (...)` finishes, Java calls `sc.close()` for you automatically. *(Note: On `System.in` specifically, closing `Scanner` also closes `System.in` for the rest of the program—so only close a `System.in` scanner when you are done reading keyboard input for good!)*
:::

---

## 05. References & Official Docs

- [Oracle Java Tutorials — Basic I/O (I/O Streams)](https://docs.oracle.com/javase/tutorial/essential/io/streams.html)
- [Java 21 API — `java.io` Package Summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/package-summary.html)
- [Oracle Java Tutorials — The `try-with-resources` Statement](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResource.html)

---

## 06. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **Stream** | A one-way ordered flow of data connecting your Java program to a keyboard, console, file, or network. |
| **`System.in` / `out` / `err`** | Java's three built-in standard streams for keyboard input (`InputStream`), console output (`PrintStream`), and error output (`PrintStream`). |
| **Byte Stream (`InputStream` / `OutputStream`)** | Streams that move raw 8-bit bytes; used for binary files like images, audio, and PDFs. |
| **Character Stream (`Reader` / `Writer`)** | Streams that handle 16-bit Unicode characters; used for text files across all languages. |
| **`Scanner`** | A helper class that wraps an `InputStream` (like `System.in`) and uses regexes to parse text into `int`, `double`, and `String`. |
| **`AutoCloseable`** | A Java interface (`void close()`) that allows a resource to be closed automatically by `try-with-resources`. |
| **`try-with-resources`** | A `try (...)` block (Java 7+) that guarantees open streams are closed automatically when the block exits. |

---

## 07. Summary & Next Step

- A **stream** connects your program to I/O devices (`System.in`, `System.out`, `System.err`, or files).
- Use **Byte Streams** (`*InputStream` / `*OutputStream`) for raw binary data and **Character Streams** (`*Reader` / `*Writer`) for Unicode text.
- Always declare streams inside **`try (...)`** so `AutoCloseable` releases OS handles automatically.

In Section 01, we noticed `System.in.read()` gave us `65` instead of `'A'`. Next, in [Lesson 3.2: Reading Character Data](/notes/java-reading-character-data-inputstreamreader-filereader-bufferedreader), we use **`InputStreamReader`**, **`FileReader`**, and **`BufferedReader`** to turn raw bytes into readable characters—and read whole lines at top speed!
