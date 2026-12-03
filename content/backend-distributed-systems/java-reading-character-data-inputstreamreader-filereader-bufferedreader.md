---
title: "Reading Character Data: InputStreamReader, FileReader & BufferedReader"
slug: java-reading-character-data-inputstreamreader-filereader-bufferedreader
subject: backend-distributed-systems
abstract: Learn how InputStreamReader bridges raw bytes to Unicode characters, how FileReader reads note.txt character by character, and how BufferedReader uses buffering and readLine() for fast file and competitive programming input.
tags:
  - java
  - file-handling
  - java-io
  - bufferedreader
  - fast-io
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
  lesson: "3.2"
---

# Reading Character Data: `InputStreamReader`, `FileReader` & `BufferedReader`

At the end of [Lesson 3.1](/notes/java-io-streams-hierarchy-and-autocloseable), we hit a small problem: `System.in` is an `InputStream`, so calling `System.in.read()` gave us a raw number like `65` instead of `'A'`.

In this lesson, we fix that step by step:
1. First, we bridge raw bytes into characters using **`InputStreamReader`**.
2. Next, we read text straight from a file (`note.txt`) using **`FileReader`**.
3. Finally, we speed everything up and read whole lines at once with **`BufferedReader`**—the exact pattern used in competitive programming and fast file reading.

![Byte-to-Character Bridge and BufferedReader Pipeline](/images/content/backend-distributed-systems/java/backend-distributed-systems_java_mod-03_lesson-3.2_reading-character-data-pipeline.svg)

---

## 01. `InputStreamReader`: The Byte-to-Character Bridge

Look at the name **`InputStreamReader`**. Notice it has **both** `InputStream` and `Reader` in its name!

That is your clue to what it does:
- It takes a **byte stream** (like `System.in`) on one side.
- It outputs a **character stream** (`Reader`) on the other side, decoding raw bytes into real Unicode characters.

Let us run a practical example reading whatever you type on the keyboard:

```java title="ReadFromKeyboard.java"
import java.io.IOException;
import java.io.InputStreamReader;

public class ReadFromKeyboard {
    public static void main(String[] args) {
        try (InputStreamReader isr = new InputStreamReader(System.in)) {
            System.out.print("Enter some letters: ");

            int letters = isr.read(); // Reads 1st character's Unicode int code
            while (isr.ready()) {
                System.out.println((char) letters); // Cast int -> char to print the letter
                letters = isr.read();
            }
            System.out.println();
        } catch (IOException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

### Why Does `read()` Return `int` Instead of `char`?

Look at `int letters = isr.read();` and `(char) letters`. Why didn't Java just return a `char` directly?

Because `read()` needs one extra value outside all valid characters (`0` to `65535`) to tell you **"End of file—nothing left to read!"** That special signal is **`-1`**. Since a Java `char` is unsigned (`0`..`65535`) and cannot hold `-1`, `read()` returns an `int`:
- `0` to `65535` → valid Unicode character code (cast `(char) letters` to display it).
- `-1` → no more characters left!

*(Notice how `isr.ready()` worked great for our interactive keyboard demo—checking whether more typed bytes are sitting ready in the buffer without blocking for the next Enter press!)*

---

## 02. `FileReader`: Reading `note.txt` Character by Character

Now suppose instead of reading from the keyboard (`System.in`), we want to read text from a file named **`note.txt`**.

Java gives us **`FileReader`**, which is literally a **subclass of `InputStreamReader`** already pre-wired to open a file!

Create a small file `note.txt` in your project root (for example, containing `"Hello from Java File Handling!"`), then read it character by character:

```java title="ReadFileCharByChar.java"
import java.io.FileReader;
import java.io.IOException;

public class ReadFileCharByChar {
    public static void main(String[] args) {
        try (FileReader fr = new FileReader("note.txt")) {
            int letters = fr.read();
            while (letters != -1) {
                System.out.print((char) letters);
                letters = fr.read();
            }
            System.out.println();
        } catch (IOException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

### Quick Tip: `letters != -1` vs. `fr.ready()` on Files

For a **file**, checking `while (letters != -1)` is safer than `while (fr.ready())`. Why?
- `ready()` only checks if the *next* read won't block right this instant. If the disk pauses briefly or a file is large, `ready()` could theoretically report `false` before the file actually ends.
- `letters != -1` guarantees you read **every single character** until the true end of `note.txt`.

:::callout{type="tip" title="Encoding Note for Unicode Files"}
In Java 11+, you can pass `StandardCharsets.UTF_8` directly to `new FileReader("note.txt", StandardCharsets.UTF_8)`. That ensures international text (Hindi, Sanskrit, emojis) always decodes the same way on Windows, macOS, and Linux.
:::

---

## 03. `BufferedReader` & Fast I/O (`readLine()`)

Reading `note.txt` one character at a time works fine for 30 characters. Now imagine `note.txt` has **500,000 characters**—or you are reading 100,000 test lines in a coding contest!

Calling `fr.read()` 500,000 times one character at a time means asking the underlying stream over and over again. That is like drinking soup with a tiny dropper instead of a spoon.

**`BufferedReader`** fixes both speed and convenience:
1. **Buffering in RAM:** It reads a large chunk of characters into memory at once, so your loop reads from fast RAM instead of hitting the disk/stream constantly.
2. **Whole Lines (`readLine()`):** Instead of looping character by character and stitching strings together, `br.readLine()` hands you one complete line as a `String` (and returns `null` when the file ends!).

Look how `BufferedReader` wraps **both** `InputStreamReader(System.in)` (keyboard) and `FileReader("note.txt")` (file):

### Pattern 1: Fast Console Input (Competitive Programming Standard)

```java title="FastConsoleInput.java"
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class FastConsoleInput {
    public static void main(String[] args) {
        // Byte stream (System.in) -> Character stream (InputStreamReader) -> Buffered lines (BufferedReader)
        try (BufferedReader br = new BufferedReader(new InputStreamReader(System.in))) {
            System.out.print("You typed: ");
            String line = br.readLine();
            System.out.println(line);
        } catch (IOException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

If you need numbers from that line (say `"10 20 30"`), split it cleanly with `line.trim().split("\\s+")` and `Integer.parseInt(...)`. Because it skips `Scanner`'s heavy regex parsing, `BufferedReader` is many times faster on large competitive programming inputs!

### Pattern 2: Reading `note.txt` Line by Line

```java title="ReadFileLines.java"
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;

public class ReadFileLines {
    public static void main(String[] args) {
        try (BufferedReader br = new BufferedReader(new FileReader("note.txt"))) {
            String line;
            while ((line = br.readLine()) != null) {
                System.out.println(line);
            }
        } catch (IOException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

Notice how clean `while ((line = br.readLine()) != null)` is:
- Every iteration grabs one full line (without the trailing `\n`).
- When `note.txt` finishes, `readLine()` returns `null` and the loop stops cleanly.
- And because `BufferedReader` is inside `try (...)`, closing `br` automatically closes the inner `FileReader` too!

---

## 04. Check Your Understanding

Pause and predict what happens in each scenario before opening the solution.

:::solution{title="Question 1: Why does new BufferedReader(System.in) fail to compile?"}
**The Error:**
A developer tries to skip `InputStreamReader` and writes:
```java
BufferedReader br = new BufferedReader(System.in); // Compile error!
```
Why won't Java allow this?

**Answer:**
Look at the types:
- `BufferedReader`'s constructor requires a **`Reader`** (a character stream).
- `System.in` is an **`InputStream`** (a raw byte stream).

They speak different formats! You need **`new InputStreamReader(System.in)`** in the middle to convert raw bytes into characters first:
`new BufferedReader(new InputStreamReader(System.in))`
:::

:::solution{title="Question 2: What happens if you forget the (char) cast in System.out.println(letters)?"}
**The Snippet:**
In `FileReader fr = new FileReader("note.txt")`, `note.txt` starts with `"Hello"`. You write `System.out.print(fr.read());` without `(char)`. What gets printed?

**Answer:**
It prints **`72`** (the Unicode number for `'H'`) instead of `H`! Because `read()` returns an `int`, `System.out.print(int)` prints the number unless you cast `(char) letters`.
:::

:::solution{title="Question 3: How do you know FileReader vs BufferedReader reached the end of a file?"}
**Compare the return values:**
What does `FileReader.read()` return at the end of a file vs. `BufferedReader.readLine()`?

**Answer:**
- `FileReader.read()` returns **`-1`** (`int`).
- `BufferedReader.readLine()` returns **`null`** (`String`).

*(And watch out: an empty blank line in `note.txt` returns `""` (empty string), NOT `null`! So `while ((line = br.readLine()) != null)` keeps reading right past blank lines until the actual end of the file.)*
:::

---

## 05. References & Official Docs

- [Java 21 API — `InputStreamReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html)
- [Java 21 API — `FileReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/FileReader.html)
- [Java 21 API — `BufferedReader`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedReader.html)

---

## 06. Glossary

| Term | Simple Meaning |
| :--- | :--- |
| **`InputStreamReader`** | A bridge that reads raw bytes from an `InputStream` (like `System.in`) and decodes them into characters. |
| **`FileReader`** | A convenience subclass of `InputStreamReader` that reads character data directly from a file on disk. |
| **`BufferedReader`** | Wraps another `Reader` to buffer characters in RAM for speed and adds `.readLine()` to read full lines. |
| **`.readLine()`** | Reads an entire line of text up to the line break; returns `null` when the end of the file is reached. |
| **`.ready()`** | Checks whether the stream has characters immediately ready to read without waiting. |
| **Fast I/O** | Using `BufferedReader(new InputStreamReader(System.in))` instead of `Scanner` to handle large inputs quickly. |

---

## 07. Summary & Next Step

- **`InputStreamReader`** bridges byte streams (`System.in`) into character streams (`Reader`).
- **`FileReader`** reads text files like `note.txt` character by character (`read()` returns `int`, `-1` at EOF).
- **`BufferedReader`** wraps any `Reader` to buffer input in RAM and gives you `readLine()` for fast, clean line-by-line input.

Now that you can read character data from both the keyboard and `note.txt`, let us flip the direction! In [Lesson 3.3: Writing Character Data & File Management with the `File` Class](/notes/java-writing-character-data-and-file-class-lifecycle), we learn **`OutputStreamWriter`**, **`FileWriter`** (overwrite vs. append), **`BufferedWriter`**, and how to create, write Unicode text to, and delete files with **`java.io.File`**.
