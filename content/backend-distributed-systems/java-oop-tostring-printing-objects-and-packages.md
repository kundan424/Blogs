---
title: "Printing Objects, toString() & Packages (import & Visibility)"
slug: java-oop-tostring-printing-objects-and-packages
subject: backend-distributed-systems
abstract: See what happens inside System.out.println(obj), override toString() to print readable data instead of hash codes, and organize classes with packages, folders, and imports.
tags: [java, oop, tostring, packages, import, java-core]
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
  lesson: "1.5"
---

In the previous lesson, we wrapped up `final` and garbage collection with a quick peek at printing an object directly inside `System.out.println(obj)` to check what sits inside it. If you tried that on your own class like `Student`, Java probably printed something strange like `Student@7a81197d` instead of the student's name and marks.

Why did Java print that random-looking code? And as your project grows past one file, how do you stop classes with the same name from colliding with each other?

In this lesson, we look inside `System.out.println()` to see how `toString()` works, learn how to override it for clean output, and see how **packages** turn messy folders of `.java` files into organized compartments.

---

## 01. What Happens When You Print an Object?

Most Java developers write `System.out.println(...)` on day one without stopping to ask what each word actually is. Let's break down those three pieces:

1. **`System`** is a built-in class in `java.lang`.
2. **`out`** is a `public static final` variable inside `System` of type `PrintStream`. Because it is `static`, we do not need `new System()` to use `System.out`.
3. **`println()`** is an instance method on that `PrintStream` object.

Now ask yourself: how does `PrintStream.println(Object x)` know how to turn *your* custom `Student` object into text on the console? The creators of Java wrote `PrintStream` decades ago—they had no idea what fields your `Student` class would have!

**The logic:** Because every class in Java silently inherits from the root `Object` class, Java guarantees that *every* object has a `.toString()` method. So `println(obj)` simply delegates the job to your object through a short chain:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    System.out.println(kunal) Call Chain                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  System.out.println(kunal)                                              │
│         │                                                               │
│         ▼                                                               │
│  String.valueOf(kunal)        ──▶ checks if kunal == null -> "null"     │
│         │                                                               │
│         ▼                                                               │
│  kunal.toString()                                                       │
│         │                                                               │
│         ├── Did your class override toString()?                         │
│         │       │                                                       │
│         │       ├── NO  ──▶ runs Object.toString()                      │
│         │       │           ClassName + "@" + hex(hashCode())           │
│         │       │           e.g. "Student@7a81197d"                     │
│         │       │                                                       │
│         │       └── YES ──▶ runs YOUR custom toString() method           │
│         │                   e.g. "Student{rno=14, name='Kunal'}"        │
│         ▼                                                               │
│  PrintStream writes the returned String to the console                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

If you do not write your own `toString()`, Java falls back to the default version inside `java.lang.Object`:

```java
public String toString() {
    return getClass().getName() + "@" + Integer.toHexString(hashCode());
}
```

Wait—what is `hashCode()` here? It is a numeric ID generated for the object (not the raw physical memory address, even though people often say that casually). Printing `Student@7a81197d` helps Java verify *which* object you have, not *what values* it holds.

---

## 02. Overriding `toString()` for Readable Output

When you debug a list of students or log an API payload, you want to see actual field values, not `@7a81197d`. To fix that, we **override** `toString()` inside our class.

Why does overriding work? Think of `@Override` as telling Java: *"Hey, I know my parent class `Object` already gave me a default `toString()`, but for `Student`, use my version instead."*

```java
class Student {
    int rno;
    String name;
    float marks;

    Student(int rno, String name, float marks) {
        this.rno = rno;
        this.name = name;
        this.marks = marks;
    }

    @Override
    public String toString() {
        return "Student{rno=" + rno + ", name='" + name + "', marks=" + marks + "}";
    }
}

public class Main {
    public static void main(String[] args) {
        Student kunal = new Student(14, "Kunal", 88.5f);

        // Automatically calls kunal.toString()
        System.out.println(kunal);
    }
}
```

Output:

```text
Student{rno=14, name='Kunal', marks=88.5}
```

Notice two practical wins here:
- Adding `@Override` is optional technically, but it acts as a safety check. If you accidentally mistype `tostring()` with a lowercase `s`, the compiler catches your bug immediately instead of silently keeping `Object.toString()`.
- Even if `kunal` is `null`, calling `System.out.println(kunal)` will **not** crash with a `NullPointerException`, because `String.valueOf(null)` checks for `null` first and prints `"null"` before touching `.toString()`.

:::solution{title="Quick Check: Why does System.out.println(nullVar) print 'null' instead of crashing?"}
`PrintStream.println(Object)` does not call `obj.toString()` directly. It calls `String.valueOf(obj)` first:

```java
public static String valueOf(Object obj) {
    return (obj == null) ? "null" : obj.toString();
}
```

Because of that ternary check, printing a `null` reference safely returns `"null"`. Calling `obj.toString()` directly on a `null` reference, however, *will* throw a `NullPointerException`.
:::

---

## 03. Packages: Why Java Uses Folders as Compartments

Now imagine your project grows from one `Student` class to hundreds of files. Suppose you are building a greeting feature and create `Greeting.java`. Later, a teammate builds a Spanish greeting module and also wants to name their file `Greeting.java`.

If both files live in the same folder, the operating system won't even let you save the second file—it asks to overwrite the first one!

**The intuition:** A **package** in Java is literally a folder on your disk that acts as a named compartment for related classes. Two files can share the exact same class name (`Greeting.java`) as long as they live in different packages:

```text
src/
└── com/
    └── kundan/
        └── packages/
            ├── a/
            │   └── Greeting.java    ──▶ package com.kundan.packages.a;
            └── b/
                ├── Greeting.java    ──▶ package com.kundan.packages.b;
                └── Message.java     ──▶ package com.kundan.packages.b;
```

Look closely at the rule connecting your code to your disk:
- Every `.` in a package name maps to one subfolder on disk (`com.kundan.packages.a` means `com/kundan/packages/a`).
- The very first non-comment line in the file **must** declare its matching `package`:

```java
// File: src/com/kundan/packages/b/Message.java
package com.kundan.packages.b;

public class Message {
    public static void message() {
        System.out.println("This course is awesome");
    }
}
```

If the `package` statement at the top of the file disagrees with the folder where the file is saved, Java refuses to run it cleanly. Also, IDEs like IntelliJ often collapse empty intermediate folders into a single line like `com.kundan.packages.a` in the sidebar—do not let that confuse you; on your hard drive, `com`, `kundan`, `packages`, and `a` are still separate nested folders.

### Reverse-Domain Naming Convention

Why do real Java projects start package names like `com.google.gson` or `org.springframework.boot` instead of just `a` or `utils`?

If everyone named their package `utils`, importing two open-source libraries would collide all over again. By reversing a domain name you own (for example, `kunal.com` becomes `com.kunal.introduction`), packages across the entire Java ecosystem stay globally unique.

---

## 04. Importing & Cross-Package Visibility (`public`)

Once `Greeting.java` sits inside `packages.a` and `Message.java` sits inside `packages.b`, code inside `packages.a` cannot directly call `Message.message()` without telling Java which compartment to look inside.

That is what the `import` keyword does:

```java
// File: src/com/kundan/packages/a/Greeting.java
package com.kundan.packages.a;

import static com.kundan.packages.b.Message.message;

public class Greeting {
    public static void main(String[] args) {
        System.out.println("Hello world");
        message();
    }
}
```

Or more commonly, you import the class itself and call `Message.message()`:

```java
package com.kundan.packages.a;

import com.kundan.packages.b.Message;

public class Greeting {
    public static void main(String[] args) {
        System.out.println("Hello world");
        Message.message();
    }
}
```

Two important rules trip up beginners here:

1. **Visibility matters across packages:** If you forget `public` on `class Message` or on `public static void message()`, files in `packages.a` cannot see them—even if you write `import`. Without `public`, a class or method is *package-private*, meaning only files inside the exact same folder (`packages.b`) can access it.
2. **Some packages are free, others need `import`:**
   - **`java.lang`** (`String`, `System`, `Object`, `Math`, `Integer`) is imported **automatically** into every Java file. That is why you never wrote `import java.lang.String;`.
   - **`java.util`** (`Scanner`, `ArrayList`, `Arrays`) is **not** imported automatically, so you must explicitly write `import java.util.ArrayList;` (or `import java.util.*;` to bring in classes directly under `java.util`).

:::callout{type="tip" title="Does import java.util.* import subpackages too?"}
No. Writing `import java.util.*;` imports all `public` classes directly inside `java.util` (like `ArrayList` and `Scanner`), **not** classes inside nested folders like `java.util.stream` or `java.util.concurrent`. Also, `import` does not hurt runtime performance—it is just a compile-time lookup shortcut so you do not have to type `java.util.ArrayList` every time.
:::

---

## 05. Quick Check

1. What prints if a class has no custom `toString()`, and which method inside `Object` produces it?
2. Why can't a file inside `packages.a` call a method in `packages.b` if you left off the `public` keyword?

:::solution{title="Check Your Answers"}
1. Java prints `ClassName@HexHashCode` (e.g., `Student@7a81197d`), produced by `java.lang.Object.toString()`.
2. Without an explicit modifier like `public`, Java defaults to package-private visibility—only classes sitting inside the exact same package (`packages.b`) can see that class or method.
:::

---

## 06. What Comes Next?

In this lesson, you noticed `System.out` and `Message.message()` worked *without* creating an object first using `new`—both used the `static` keyword. Why does `main()` itself have to be `static`, and why do some variables belong to the entire class instead of individual objects?

We tackle **`static` variables, methods, `main()` rules, and static blocks** next in **Lesson 1.6**.

---

## 07. References & Official Docs

- [Oracle Java 21 API — `Object.toString()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString())
- [Oracle Java 21 API — `System.out` (`PrintStream`)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#out)
- [Oracle Java Tutorials — Creating and Using Packages](https://docs.oracle.com/javase/tutorial/java/package/packages.html)
- [Oracle Java Tutorials — Naming a Package & Using Package Members](https://docs.oracle.com/javase/tutorial/java/package/usepkgs.html)

---

## 08. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`toString()`** | A method inherited from `Object` that returns a `String` representation of an object whenever you print or concatenate it. |
| **`@Override`** | An annotation telling the compiler that a method intentionally replaces a method with the same signature from its parent class. |
| **`PrintStream`** | The class of `System.out` that provides `print()` and `println()` methods to write output to the console. |
| **Package** | A namespace that maps directly to a folder on disk to group related classes and prevent name collisions. |
| **`import`** | A compile-time directive that lets you refer to a `public` class (or static member) from another package by its short name. |
| **Package-Private** | The default access level when no visibility keyword (`public`, `private`, `protected`) is written; visible only inside the same package. |
| **`java.lang`** | Java's core package containing `String`, `System`, `Object`, and wrapper classes, automatically imported into every `.java` file. |
