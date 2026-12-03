---
title: "The Object Root Class: hashCode(), equals(), instanceof & getClass()"
slug: java-oop-object-class-hashcode-equals-instanceof-getclass
subject: backend-distributed-systems
abstract: See how java.lang.Object sits at the top of every Java hierarchy and inspect its core built-in methods—hashCode(), equals() vs. ==, instanceof, final getClass(), toString(), and finalize().
tags: [java, oop, object-class, equals-hashcode, reflection, instanceof, java-core]
published: true
publishDate: Dec 02, 2026
updatedDate: Dec 02, 2026
readTime: 10m read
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
  lesson: "1.13"
---

Back in Lesson 1.5, you discovered that `System.out.println(obj)` calls `obj.toString()` automatically—even when you never wrote a `toString()` method in your class. Where did `toString()` come from? And what *other* free methods come attached to every object you ever create with `new`?

The answer sits inside `java.lang`: **`Object`**, the universal root class of Java. Let's trace how `Object` sits at the top of every class tree without causing multiple-inheritance conflicts, and test its built-in methods (`hashCode()`, `equals()`, `getClass()`, `toString()`, `finalize()`) plus `instanceof` in a single hands-on class (`ObjectDemo`).

---

## 01. `java.lang.Object`: The Root of Java's Class Tree

Whenever you write `class ObjectDemo { ... }` without an `extends` clause, the Java compiler automatically turns it into:

```java
class ObjectDemo extends Object { ... }
```

Wait—what if you write `class SubClass extends ObjectDemo`? Does `SubClass` now extend **both** `ObjectDemo` and `Object` (breaking Lesson 1.9's rule against multiple inheritance)?

**No!** `SubClass` extends `ObjectDemo`, and `ObjectDemo` extends `Object`—meaning it is pure **multilevel single inheritance** with **`Object` sitting cleanly at the very top**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│             java.lang.Object at the Top of Every Hierarchy              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                       ┌──────────────────────┐                          │
│                       │   java.lang.Object   │  ◀── Root of everything  │
│                       └──────────┬───────────┘                          │
│            ┌─────────────────────┼─────────────────────┐                │
│            ▼                     ▼                     ▼                │
│     ┌─────────────┐       ┌─────────────┐       ┌─────────────┐         │
│     │ ObjectDemo  │       │     Box     │       │   String    │         │
│     └──────┬──────┘       └──────┬──────┘       └─────────────┘         │
│            │                     │                                      │
│            ▼                     ▼                                      │
│     ┌─────────────┐       ┌─────────────┐                               │
│     │  SubClass   │       │  BoxWeight  │                               │
│     └─────────────┘       └─────────────┘                               │
│                                                                         │
│   Every class inherits Object's methods (toString, hashCode, equals,    │
│   getClass, finalize) cleanly via a single-inheritance path.            │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Because `Object` sits above *every* class, any variable typed `Object` can hold any object in Java—which is exactly why `System.out.println(Object)` and `ArrayList` (`Object[] elementData`) work on any type you hand them!

---

## 02. `hashCode()` — And Busting the "Memory Address" Myth

Call `obj.hashCode()` on any object, and Java hands back an integer like `189568618`.

You will often hear students say: *"Oh, `hashCode()` returns the object's memory address!"* **That is a myth.** Java intentionally hides raw physical memory addresses from your program.

**What `hashCode()` actually is:** An internal JVM algorithm generates a numeric **hash code** representation for each object (used heavily later in HashMaps and HashSets to place items into buckets fast). Two distinct `new ObjectDemo(...)` objects normally get two different default hash codes—and just like `toString()`, you can **override `hashCode()`** with your own logic:

```java
public class ObjectDemo {
    int num;
    float gpa;

    public ObjectDemo(int num, float gpa) {
        this.num = num;
        this.gpa = gpa;
    }

    @Override
    public int hashCode() {
        return super.hashCode(); // Default JVM number (or customize, e.g. return num;)
    }
}
```

If you change `return super.hashCode();` to `return num;`, then two `ObjectDemo` objects created with the same `num` will produce the **exact same `hashCode()`**, even though they sit in completely different spots in heap memory. That proves `hashCode()` is just a computed integer, not a memory address!

---

## 03. `==` vs. `.equals(Object obj)`

Here is one of the highest-value distinctions in Java: comparing **`==`** against **`.equals(...)`**.

- **`obj1 == obj2`** checks **reference identity**: do `obj1` and `obj2` on the stack point to the **exact same heap object**?
- **`obj1.equals(obj2)`** is meant to check **logical content equality**: do these two objects hold the *same meaningful data* (for example, do both `ObjectDemo` objects have the same `num`)?

Look at why overriding `equals(Object obj)` matters: by default, `Object.equals(Object obj)` literally just runs `return (this == obj);`! Unless you **override `equals`**, `.equals()` behaves identically to `==` and returns `false` for two separate objects with identical fields:

```java
public class ObjectDemo {
    int num;
    float gpa;

    public ObjectDemo(int num, float gpa) {
        this.num = num;
        this.gpa = gpa;
    }

    @Override
    public boolean equals(Object obj) {
        // Notice the parameter type is Object! Cast to ObjectDemo to read .num
        if (this == obj) return true;
        if (!(obj instanceof ObjectDemo)) return false;
        ObjectDemo other = (ObjectDemo) obj;
        return this.num == other.num;
    }

    public static void main(String[] args) {
        ObjectDemo obj1 = new ObjectDemo(12, 56.8f);
        ObjectDemo obj2 = new ObjectDemo(12, 78.9f);

        System.out.println(obj1 == obj2);      // false (two different objects in heap)
        System.out.println(obj1.equals(obj2)); // true  (both have num == 12!)
    }
}
```

Notice why the cast `((ObjectDemo) obj).num` is required inside `equals(Object obj)`:
Remember Lesson 1.8's reference rule! Because `equals` receives `Object obj` (parent reference type), the compiler refuses `obj.num` until we verify `obj instanceof ObjectDemo` and cast `obj` down to `(ObjectDemo)`.

---

## 04. `instanceof`, `final getClass()`, `toString()`, and `finalize()`

Let's test the remaining built-in tools on `obj1`:

### 1. The `instanceof` Operator

Need to check at runtime whether a reference variable actually points to an instance of a certain class (or any subclass of it)? Use **`instanceof`**:

```java
System.out.println(obj1 instanceof ObjectDemo); // true
System.out.println(obj1 instanceof Object);     // true (every ObjectDemo IS-A Object!)
```

Both evaluate to `true` because `ObjectDemo` sits underneath `Object` in the inheritance tree. That makes `instanceof` essential right before casting inside `equals(Object obj)`.

### 2. `getClass()` (`final` Method & Heap Metadata)

```java
System.out.println(obj1.getClass().getName()); // e.g., ObjectDemo (or package.ObjectDemo)
```

Notice two special details about `getClass()`:
- Look at its declaration inside `java.lang.Object`: **`public final native Class<?> getClass()`**. Because it is marked **`final`** (Lesson 1.10!), **you cannot override `getClass()`**—Java guarantees no class can lie about its true runtime class!
- It returns the `Class` metadata object stored on the heap describing that class (constructors, fields, methods, package name), which powers Java **Reflection**.

### 3. Quick Recap: `toString()` & `finalize()`

| Method on `Object` | What It Does | Key Reminder from Module 01 |
| --- | --- | --- |
| **`toString()`** | Returns a `String` representation of the object (`ClassName@HexHashCode` by default). | Automatically invoked by `System.out.println(obj)` (`1.5`, `1.10`); override with `@Override`. |
| **`finalize()`** | Cleanup hook called once by the Garbage Collector before reclaiming an unreachable object. | **Deprecated since Java 9** (`1.4`); never rely on it for closing files or resources (use `try-with-resources`, Lesson `3.1`). |

:::solution{title="Checkpoint: Why can't you override getClass(), even though you can override hashCode(), equals(), and toString()?"}
In `java.lang.Object`, `getClass()` is declared **`final`**. As you learned in Lesson 1.10, `final` methods cannot be overridden by subclasses—ensuring runtime type checks and reflection always report the object's genuine class.
:::

---

## 05. Quick Check

1. What does `Object.equals(Object obj)` do if you **forget** to override it in your class?
2. Given `ObjectDemo d = new ObjectDemo(5, 9.1f);`, why do *both* `d instanceof ObjectDemo` and `d instanceof Object` return `true`?

:::solution{title="Check Your Answers"}
1. It falls back to `this == obj`, comparing whether both reference variables point to the exact same heap object rather than comparing their field values.
2. Because `ObjectDemo` implicitly extends `java.lang.Object`, an `ObjectDemo` instance satisfies the IS-A relationship for both its own class and its superclass `Object`.
:::

---

## 06. What Comes Next?

With **Lesson 1.13**, you now understand how `java.lang.Object` sits at the root of every Java class and gives every object built-in tools like `hashCode()`, `equals()`, and `getClass()`.

Remember back in Lessons `1.9` and `1.11` when we saw that **Abstraction** hides implementation behind clean contracts and that **Interfaces** solve Java's multiple-inheritance limit? Now let's build both **Abstract Classes** and **Interfaces** from scratch—starting with **Abstract Classes, Constructors & Rules** in **Lesson 1.14**.

---

## 07. References & Official Docs

- [Oracle Java 21 API — `java.lang.Object`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html)
- [Oracle Java 21 API — `Object.hashCode()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode())
- [Oracle Java 21 API — `Object.equals(Object)`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object))
- [Oracle Java 21 API — `Object.getClass()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#getClass())
- [Oracle Java Tutorials — Type Comparison Operator `instanceof`](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/op2.html)

---

## 08. Glossary

| Term | Plain Meaning |
| --- | --- |
| **`java.lang.Object`** | The implicit root superclass of every class in Java. |
| **`hashCode()`** | Returns an integer hash value generated for an object (not a raw memory address). |
| **`equals(Object)`** | Method used to test logical content equality between two objects (defaults to `==` unless overridden). |
| **`==` (on objects)** | Reference comparison operator checking whether two variables point to the exact same object in heap memory. |
| **`instanceof`** | Runtime operator returning `true` if an object is an instance of the specified class or any of its subclasses. |
| **`getClass()`** | A `final` method on `Object` returning the runtime `Class` metadata object used for reflection and type inspection. |
