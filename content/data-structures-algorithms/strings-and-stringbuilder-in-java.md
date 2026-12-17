---
title: "Strings & StringBuilder Deep Dive: String Pool, Immutability, == vs .equals(), Operators & Palindrome"
description: "Master Java Strings from first principles: Stack vs. Heap & String Pool internals, why immutability exists for security, == vs. .equals(), println/valueOf/toString internals, printf formatting, + operator overloading, why String loops degrade to O(N²), StringBuilder in O(N), essential String methods, and Palindrome Check."
subject: "data-structures-algorithms"
topic: "Strings and StringBuilder"
published: true
publishDate: "2026-12-15"
updatedDate: "2026-12-15"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "strings", "stringbuilder", "data-structures", "memory", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-06"
  moduleName: "Data Structures"
  lesson: "6.1"
---

Every `String` you create in Java is an **object** backed by a `final class String` (`String.java`) — not a primitive like `int` (`int a = 10` on the Stack). Just like `int[] arr = {2, 3, 5, 4, 19}` stores a reference variable in **Stack memory** pointing to an object in **Heap memory**, `String name = "Kunal Kushwaha";` stores a reference variable `name` in the Stack pointing to a `String` object in the Heap.

Unlike arrays, however, Strings obey **two special JVM rules** that every Java & DSA developer must know cold: the **String Pool** and **Immutability**.

---

## 01. String Pool & Immutability

Suppose you write:

```java
String a = "Kunal";
String b = "Kunal";
```

Does Java allocate two separate `"Kunal"` objects in Heap memory, or just one?

### Concept 1: The String Pool (Memory Optimization)

Java maintains a special memory region inside the Heap called the **String Pool**. When you declare identical String literals, Java checks the pool first: if `"Kunal"` already exists, **`b` points to the exact same object** instead of wasting Heap memory duplicating identical Strings!

### Concept 2: Immutability (Security)

Remember how arrays work: if two reference variables point to the same `int[]`, mutating through `a` mutates the array seen by `b`. **Why doesn't modifying `a` corrupt `b` in Strings?**

Because **Strings are immutable** in Java — once `"Kunal"` is created, it **cannot be changed**. When you write:

```java
String a = "Kunal";
a = "Kushwaha";
```

You are **NOT** mutating `"Kunal"`. Java allocates a brand-new `"Kushwaha"` object and repoints `a` to it, while `b` continues pointing safely to `"Kunal"` (and unreferenced pool/heap objects are cleaned up by Garbage Collection).

**Why did Java make Strings immutable?** **Security.** Imagine 4 user records sharing the String literal `"Kunal"`. If one user updates their name to `"Karan"` and Strings were mutable in-place, all 4 users' names (or shared usernames/URLs/database keys) would silently change!

![String Pool in Heap and Immutability on Reassignment](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.1_string-pool-and-immutability.svg)

---

## 02. Comparing Strings: `==` vs. `.equals()`

How can you prove whether two reference variables point to the **same** object or **different** objects?

- **`==` (Comparator):** Checks whether both reference variables point to the **same object in memory** (same reference + value).
- **`.equals()` (Method):** Checks **only the character values**, ignoring whether the two variables point to the same Heap location or different ones.

### Creating Separate Objects Outside the Pool (`new String(...)`)

You can bypass the String Pool optimization by calling the `new` keyword explicitly:

```java
String a = "Kunal";
String b = "Kunal";
System.out.println(a == b); // true (both point to same object in String Pool)

String name1 = new String("Kunal");
String name2 = new String("Kunal");
System.out.println(name1 == name2);      // false (two separate Heap objects outside pool!)
System.out.println(name1.equals(name2)); // true  (character values match)
```

Also note: unlike arrays (`arr[0]`), you cannot index a `String` directly with brackets (`name1[0]` fails to compile). Use **`name1.charAt(0)`** (`'K'`).

![Comparing String References with == vs Values with .equals()](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.1_equals-vs-double-equals.svg)

---

## 03. How `System.out.println(...)` Works & Pretty Printing (`printf`)

### Inside `println()` (`valueOf` → `toString`)

`System.out` is a reference variable of type `PrintStream`, and `println(...)` is **function-overloaded** for `int`, `String`, `Object`, etc. No matter what type you pass:
1. `println(obj)` calls **`String.valueOf(obj)`**.
2. If `obj == null`, it safely returns `"null"` (avoiding `null.toString()`, which would throw `NullPointerException`).
3. Otherwise it calls **`obj.toString()`** — turning integers (`Integer.toString(56)`), arrays (`Arrays.toString(...)`, which **overrides** `Object`'s default `ClassName@hashCode` format), and custom objects into a printable `String`.

### Pretty Printing with Placeholders (`System.out.printf`)

When you need formatted decimals or inline substitutions, use **`System.out.printf`** (which also rounds floating-point values automatically):

```java
float a = 453.1274f;
System.out.printf("Formatted number is %.2f%n", a);         // 453.13
System.out.printf("Pie: %.3f%n", Math.PI);                  // 3.142
System.out.printf("Hello my name is %s and I am %s%n", "Kunal", "Cool");
```

Common placeholders include `%s` (`String`), `%d` (decimal integer), `%f` (float/double), `%c` (`char`), `%o` (octal), `%x` (hex), and `%n` (newline).

---

## 04. Operators & String Concatenation (`+` Operator Overloading)

Watch what Java's `+` operator does across `char`, `int`, `String`, and objects:

| Expression | Output | What Happens Internally |
| :--- | :--- | :--- |
| `'a' + 'b'` | `195` | Converts both `char`s to ASCII/Unicode `int` (`97 + 98`) and adds |
| `(char) ('a' + 3)` | `'d'` | `97 + 3 = 100`, explicitly cast back to `char` |
| `"a" + "b"` | `"ab"` | String concatenation (creates a new `"ab"` String object) |
| `"a" + 1` | `"a1"` | `1` converts to wrapper `Integer` → calls `.toString()` → `"a" + "1"` |
| `"Kunal" + new ArrayList<>()` | `"Kunal[]"` | Calls `ArrayList.toString()` → concatenates `"[]"` |
| `new Integer(56) + new ArrayList<>()` | **Compile Error!** | `+` cannot add two non-primitive, non-`String` objects directly |
| `new Integer(56) + "" + new ArrayList<>()` | `"56[]"` | Adding an empty `" "` satisfies the rule: result is `String`! |

> **Java Operator Rule:** Unlike C++ or Python, Java **forbids custom operator overloading**. `+` is the **only** intentionally overloaded built-in operator in Java — and it only works on **primitives** OR expressions containing **at least one `String`** (`-` does not work on Strings at all!).

---

## 05. String Performance (`O(N²)`) vs. `StringBuilder` (`O(N)`)

Consider building `"abcdefghijklmnopqrstuvwxyz"` in a loop using `String` concatenation:

```java
String series = "";
for (int i = 0; i < 26; i++) {
    char ch = (char) ('a' + i);
    series = series + ch;
}
System.out.println(series);
```

Because `String` is **immutable**, every `series + ch` iteration allocates a **brand-new `String` object**, copies all previous characters (`"a"`, `"ab"`, `"abc"`, ...), appends `ch`, and leaves the old `String` unreferenced in memory!

- Total characters copied: `1 + 2 + 3 + ... + N = N(N + 1) / 2` → **`O(N²)` Time** and **`O(N²)` wasted garbage memory**!

### The Solution: `StringBuilder` (`O(N)`)

`StringBuilder` is a **mutable** character sequence. Appending `N` characters modifies **one single object** in-place without creating abandoned intermediate Strings:

```java
StringBuilder builder = new StringBuilder();
for (int i = 0; i < 26; i++) {
    char ch = (char) ('a' + i);
    builder.append(ch);
}
System.out.println(builder.toString()); // abcdefghijklmnopqrstuvwxyz
builder.reverse();                      // zyxwvutsrqponmlkjihgfedcba
builder.deleteCharAt(0);
```

![String O(N²) Concatenation vs StringBuilder O(N)](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.1_string-vs-stringbuilder-performance.svg)

---

## 06. Essential `String` Methods in Java

Remember that calling methods like `.toLowerCase()` or `.strip()` on an immutable `String` returns a **new `String`** — the original variable remains unchanged unless reassigned:

```java
String name = "Kunal Kushwaha";
System.out.println(Arrays.toString(name.toCharArray())); // [K, u, n, a, l,  , K, u, s, h, w, a, h, a]
System.out.println(name.toLowerCase());                  // kunal kushwaha (new String!)
System.out.println(name);                                // Kunal Kushwaha (unchanged)
System.out.println(name.indexOf('a'));                   // 3
System.out.println("   Kunal   ".strip());               // "Kunal"
System.out.println(Arrays.toString("Kunal Kushwaha Hello World".split(" ")));
```

*(Also note the subtle syntax difference: arrays expose a `.length` **field** (`arr.length`), while `String` exposes a `.length()` **method** (`str.length()`).)*

---

## 07. Classic Question: Palindrome Check (`Palindrome.java`)

**Prompt:** Return `true` if a string reads the same forward and backward (e.g., `"abcdcba"` or `"abba"`), ignoring case.

### Two-Pointer Approach (`O(N)` Time, `O(1)` Space)

1. Guard empty / null inputs upfront: **`if (str == null || str.length() == 0) return true;`** *(check `str == null` BEFORE `str.length()` to avoid `NullPointerException` — ask your interviewer whether `null` should return `true` or `false`).*
2. Normalize case: `str = str.toLowerCase();`.
3. Loop `i` from `0` to `str.length() / 2`, comparing `start = str.charAt(i)` against `end = str.charAt(str.length() - 1 - i)`. Return `false` on the first mismatch; return `true` after the loop finishes.

![Palindrome Two-Pointer Check](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.1_palindrome-two-pointers.svg)

```java
public class Palindrome {

    public static boolean isPalindrome(String str) {
        if (str == null || str.length() == 0) {
            return true;
        }
        str = str.toLowerCase();
        for (int i = 0; i <= str.length() / 2; i++) {
            char start = str.charAt(i);
            char end = str.charAt(str.length() - 1 - i);
            if (start != end) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome("abcdcba")); // true
        System.out.println(isPalindrome("abcda"));   // false
        System.out.println(isPalindrome("a"));       // true
        System.out.println(isPalindrome(""));        // true
        System.out.println(isPalindrome(null));      // true
    }
}
```

---

## 08. Check Your Understanding

1. **Why does `"Kunal" == "Kunal"` evaluate to `true`, while `new String("Kunal") == new String("Kunal")` evaluates to `false`?**

:::solution{title="Click to reveal answer"}
Both literals `"Kunal"` point to the **single shared object** inside the String Pool, so `==` sees identical references and returns `true`. Using `new String("Kunal")` explicitly forces Java to allocate **two distinct objects** in Heap memory outside the pool, so `==` compares two different references and returns `false` (use `.equals()` when comparing text values).
:::

2. **Why does `new Integer(56) + new ArrayList<>()` fail to compile, while `new Integer(56) + "" + new ArrayList<>()` works?**

:::solution{title="Click to reveal answer"}
In Java, the `+` operator is only defined for **primitives** OR expressions where **at least one operand is a `String`**. Inserting `""` triggers `String` concatenation, calling `.toString()` on both `Integer` and `ArrayList` to produce `"56[]"`.
:::

3. **In `isPalindrome(String str)`, why must `str == null` come BEFORE `str.length() == 0`?**

:::solution{title="Click to reveal answer"}
Java evaluates `||` left-to-right (short-circuit OR). If `str` is `null` and you tested `str.length() == 0` first, calling `.length()` on `null` would immediately throw `NullPointerException`.
:::

---

## 09. Practice Action Plan

1. Test `==` vs. `.equals()` with both pool literals and `new String(...)` in your IDE, plus `printf` placeholders (`%s`, `%d`, `%.2f`).
2. Benchmark or debug `series += ch` vs. `StringBuilder.append(ch)` in a loop to verify why `String` loops take `O(N²)`.
3. Implement `Palindrome.java` and test `null`, `""`, single-character, even-length, and odd-length strings — then check how [Lesson 1.7](/notes/recursion-strings-subsets-and-subsequences) applies strings inside recursion!
