---
title: "Recursion Permutations: Variable Function Calls, Returning Lists & Counting"
slug: recursion-permutations-variable-calls-and-counting
subject: data-structures-algorithms
abstract: Move beyond fixed 2-branch recursion to variable (p.length() + 1) recursive calls using a for loop—inserting characters at every substring slot to print all n! permutations of "abc", return an ArrayList<String> without passing a list parameter, and count permutations recursively.
tags:
  - dsa
  - recursion
  - permutations
  - strings
  - arraylist
  - java
published: true
publishDate: Dec 09, 2026
updatedDate: Dec 09, 2026
readTime: 20m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
learningPath:
  slug: data-structures-algorithms
  name: "Data Structures & Algorithms"
  module: "dsa-mod-01"
  moduleName: "Recursion"
  lesson: "1.8"
---

# Recursion Permutations: Variable Function Calls, Returning Lists & Counting

In [Lesson 1.7](/notes/recursion-strings-subsets-and-subsequences), we solved Subsets and Subsequences using the **Processed (`p`) vs. Unprocessed (`up`)** framework—where every character produced **2 fixed choices**: *take it* or *ignore it*.

Now we take the exact same `p / up` framework to **Permutations** (`"abc"` → `3! = 6` arrangements)—and encounter one major structural shift: **each recursive call no longer makes a fixed 1 or 2 child calls; it makes a *variable* number of calls depending on `p.length() + 1`!**

---

## 01. The Intuition: Inserting Into Every Available Slot

Suppose `up = "abc"` and `p = ""`. Unlike Subsets—where characters can be dropped and order stays fixed—every permutation must use **all characters**, in **every possible order**.

How can we build all arrangements of `"abc"` one character at a time?
- **Step 1 (`ch = 'a'`):** `p` is `""` (length `0`). There is only **1 slot** (`0 + 1 = 1`) to place `'a'`: `""` → **`"a"`** (`up` becomes `"bc"`).
- **Step 2 (`ch = 'b'`):** `p` is `"a"` (length `1`). How many slots exist around `"a"`? **2 slots** (`1 + 1 = 2`):
  - Before `'a'` → **`"ba"`** (`up` becomes `"c"`)
  - After `'a'` → **`"ab"`** (`up` becomes `"c"`)
- **Step 3 (`ch = 'c'`):** `p` has length `2` (say `"ba"`). How many slots exist around `"ba"`? **3 slots** (`2 + 1 = 3`):
  - Index `0` (before `'b'`): **`"cba"`**
  - Index `1` (between `'b'` and `'a'`): **`"bca"`**
  - Index `2` (after `'a'`): **`"bac"`**
  And the exact same 3 slots around `"ab"` produce **`"cab"`**, **`"acb"`**, **`"abc"`**!
- **Base condition:** Whenever `up.isEmpty()`, all characters have been placed—`p` is one complete permutation (`3! = 6` total)!

![Permutations Recursion Tree with Variable Function Calls on "abc"](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.8_permutations-variable-calls-tree.jpg)

---

## 02. Variable Recursive Calls (`for` Loop + `substring`)

Look at the branching factor in the tree above:
- Level 0 (`p = ""`, len 0) → **1** call
- Level 1 (`p = "a"`, len 1) → **2** calls
- Level 2 (`p = "ba"`, len 2) → **3** calls
- General rule: at any node, the number of recursive calls is **`p.length() + 1`**.

Whenever a recursive node needs a **variable number of calls**, wrap the recursive call inside a **`for` loop** (`for (int i = 0; i <= p.length(); i++)`):
- Take the first unprocessed character: `char ch = up.charAt(0);`
- Split `p` at slot `i`:
  - Prefix before slot `i`: `String f = p.substring(0, i);`
  - Suffix from slot `i` to end: `String s = p.substring(i, p.length());`
- Recurse with **`f + ch + s`** as the new `p`, and `up.substring(1)` as the new `up`!

Verify on `p = "ab"` (`length = 2`) and `ch = 'c'`:
- `i = 0`: `p.substring(0, 0) + 'c' + p.substring(0, 2)` = `"" + 'c' + "ab"` = **`"cab"`**
- `i = 1`: `p.substring(0, 1) + 'c' + p.substring(1, 2)` = `"a" + 'c' + "b"` = **`"acb"`**
- `i = 2`: `p.substring(0, 2) + 'c' + p.substring(2, 2)` = `"ab" + 'c' + ""` = **`"abc"`**

---

## 03. Three Ways to Write `Permutations.java`

Using the exact **Body Variable vs. Return Merging** rules from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search) and [Lesson 1.7](/notes/recursion-strings-subsets-and-subsequences), we can:
1. **`permutations(p, up)` (`void`):** Print each leaf when `up.isEmpty()`.
2. **`permutationsList(p, up)` (`ArrayList<String>`):** Create a local `ArrayList<String> ans = new ArrayList<>();` in the function body, aggregate every loop iteration with `ans.addAll(permutationsList(...))`, and `return ans;`.
3. **`permutationsCount(p, up)` (`int`):** Return `1` at every base leaf, keep a local `int count = 0;`, add `count += permutationsCount(...)` across the loop, and `return count;`.

```java title="Permutations.java"
import java.util.ArrayList;

public class Permutations {
    public static void main(String[] args) {
        permutations("", "abc");

        ArrayList<String> ans = permutationsList("", "abc");
        System.out.println(ans); // [cba, bca, bac, cab, acb, abc]

        System.out.println(permutationsCount("", "abc"));  // 6
        System.out.println(permutationsCount("", "abcd")); // 24
    }

    static void permutations(String p, String up) {
        if (up.isEmpty()) {
            System.out.println(p);
            return;
        }

        char ch = up.charAt(0);
        for (int i = 0; i <= p.length(); i++) {
            String f = p.substring(0, i);
            String s = p.substring(i, p.length());
            permutations(f + ch + s, up.substring(1));
        }
    }

    static ArrayList<String> permutationsList(String p, String up) {
        if (up.isEmpty()) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }

        char ch = up.charAt(0);
        // Local answer list specific to THIS recursive frame
        ArrayList<String> ans = new ArrayList<>();

        for (int i = 0; i <= p.length(); i++) {
            String f = p.substring(0, i);
            String s = p.substring(i, p.length());
            ans.addAll(permutationsList(f + ch + s, up.substring(1)));
        }

        return ans;
    }

    static int permutationsCount(String p, String up) {
        if (up.isEmpty()) {
            return 1;
        }

        int count = 0;
        char ch = up.charAt(0);

        for (int i = 0; i <= p.length(); i++) {
            String f = p.substring(0, i);
            String s = p.substring(i, p.length());
            count = count + permutationsCount(f + ch + s, up.substring(1));
        }

        return count;
    }
}
```

![Collecting Permutations Lists and Counts via Local Loop Aggregation](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.8_permutations-list-and-count-merge.jpg)

---

## 04. Complete Dry Run: `permutationsList("", "abc")` & `permutationsCount("", "abc")`

Trace the exact DFS Call Stack execution and bottom-up unwinding:

1. `("", "abc")` (`i = 0`) → calls `("a", "bc")`
2. `("a", "bc")` (`i = 0`) → calls `("ba", "c")`
3. `("ba", "c")` runs `i = 0, 1, 2`:
   - `i = 0`: `("cba", "")` → returns `["cba"]` / count `1`
   - `i = 1`: `("bca", "")` → returns `["bca"]` / count `1`
   - `i = 2`: `("bac", "")` → returns `["bac"]` / count `1`
   - `("ba", "c")` merges/sums and returns **`["cba", "bca", "bac"]`** / **`3`** back to `("a", "bc")`!
4. `("a", "bc")` moves to `i = 1` → calls `("ab", "c")`:
   - `("ab", "c")` runs `i = 0, 1, 2` → returns **`["cab", "acb", "abc"]`** / **`3`**!
5. `("a", "bc")` merges both (`["cba", "bca", "bac", "cab", "acb", "abc"]`) / sums `3 + 3 = 6`, returns to `("", "abc")`, which returns **`["cba", "bca", "bac", "cab", "acb", "abc"]`** (size `6`) to `main()`.

**Complexity:** For a string of length `N`, there are `N!` permutations (`O(N · N!)` work to construct strings of length `N`), and the maximum Call Stack depth is `N` (`O(N)` stack frames).

---

## 05. Check Your Understanding & What Comes Next

:::solution{title="Question 1: Why does the loop condition use `i <= p.length()` instead of `i < p.length()`?"}
A string of length `L` has **`L + 1` insertion positions**: indices `0, 1, ..., L - 1` *plus* after the final character at index `L`! Using `i < p.length()` would miss appending `ch` at the end (`p + ch`), producing only `(L)` branches instead of `(L + 1)` and dropping permutations like `"abc"` and `"ab"`!
:::

:::solution{title="Question 2: In `permutationsCount`, could we also pass `count` in the arguments like `CountZeros` (Lesson 1.2)?"}
Wait—think carefully! In [Lesson 1.2](/notes/recursion-level-1-easy-problems-and-patterns)'s `CountZeros`, each frame made **only 1** recursive call, so passing `c` down in arguments hit the base case once. Here, each frame branches into **multiple sibling calls** inside a `for` loop (`i = 0 .. p.length()`), and primitives in Java are pass-by-value—so passing an `int count` down wouldn't accumulate across sibling branches! Summing `count += permutationsCount(...)` in the **function body** (or returning and adding each child's count) is the clean, bug-free way when a frame makes multiple recursive calls.
:::

**What Comes Next:** Now that you have mastered **variable-loop recursion** (`for` loop inside `p / up`), we apply this exact pattern in [Lesson 1.9: Phone Keypad & Dice Throw Combinations](/notes/recursion-phone-keypad-and-dice-combinations)—solving **Letter Combinations of a Phone Number** and **Number of Dice Rolls With Target Sum**—before diving into **Backtracking** (Maze, N-Queens, N-Knights, Sudoku Solver)!

---

## 06. Practice Action Plan Before the Next Lesson

- [ ] Trace **`permutationsList("", "abc")`** in your IDE debugger and watch `ans` grow at `("ba", "c")` and `("a", "bc")` while each frame preserves its own `p` and `up`.
- [ ] Trace **`permutationsCount("", "abcd")`** on pen and paper to verify why `1 × 2 × 3 × 4 = 24` counts unwind cleanly to `main()`.
- [ ] Rewrite `permutationsList` using an `ArrayList<String> ans` **passed in the arguments** (Approach B from Lesson 1.3) and compare how both versions feel.
