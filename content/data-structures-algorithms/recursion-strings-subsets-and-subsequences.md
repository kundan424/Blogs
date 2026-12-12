---
title: "Recursion with Strings, Subsets & Subsequences (Take-It-or-Ignore-It Pattern)"
slug: recursion-strings-subsets-and-subsequences
subject: data-structures-algorithms
abstract: Master string recursion using the Processed (p) vs. Unprocessed (up) framework—skipping characters, words, and conditional substrings, applying the Take-It-or-Ignore-It Subset & Subsequence recursion tree on "abc", merging ArrayLists upward without an argument, handling 3-branch ASCII subsequences, converting subset recursion into an O(N · 2^N) iterative loop, and eliminating duplicates on [1, 2, 2].
tags:
  - dsa
  - recursion
  - strings
  - subsets
  - subsequences
  - arraylist
  - java
published: true
publishDate: Dec 09, 2026
updatedDate: Dec 09, 2026
readTime: 26m read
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
  lesson: "1.7"
---

# Recursion with Strings, Subsets & Subsequences (Take-It-or-Ignore-It Pattern)

Everything we practiced in [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations) through [Lesson 1.6](/notes/recursion-quick-sort-partitioning-complexity-and-hybrid-sorts)—passing values in arguments vs. creating local variables in the function body, returning `ArrayList`s from below calls, and converting recursion into iteration—now converges on one of the most heavily tested interview patterns: **Strings, Subsets, and Subsequences**.

This lesson sets up the **Processed (`p`) vs. Unprocessed (`up`)** mental model that will carry you straight through **Permutations**, **Combinations**, and **Backtracking** ahead.

---

## 01. String Recursion: Skipping Characters & Words (`Stream.java`)

### Problem 1: Remove All `'a'` Characters from `"baccad"` → `"bccd"`

Remember the **two choices** from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search) whenever you build an answer recursively:
1. **Pass the answer in the arguments (`p` = processed, `up` = unprocessed):**
   - Start with `p = ""` (processed answer so far) and `up = "baccad"` (remaining string).
   - Inspect `char ch = up.charAt(0);`:
     - If `ch == 'a'`: skip it → `skip(p, up.substring(1))`
     - Else: append it → `skip(p + ch, up.substring(1))`
   - Base case: when `up.isEmpty()`, `p` holds the final answer (`"bccd"`).
2. **Create the answer in the function body & return `String` upward (`skip(String up)`):**
   - Base case: `if (up.isEmpty()) return "";`
   - Inspect `char ch = up.charAt(0);`:
     - If `ch == 'a'`: `return skip(up.substring(1));`
     - Else: `return ch + skip(up.substring(1));`

*(Note: Because Java `String` objects are immutable, `p + ch` and `up.substring(1)` allocate new `String` objects at every step—which is clean for teaching and recursion trees, while in production or tight loops you can also optimize with `StringBuilder`.)*

### Problem 2: Skip `"apple"` & Conditional `"app"` (`skipApple`, `skipAppNotApple`)

What if we want to skip an entire substring `"apple"`—or skip `"app"` **only when it is NOT `"apple"`**?
- **`skipApple("bccappledh")` → `"bccdh"`:** If `up.startsWith("apple")`, jump forward 5 characters with `up.substring(5)`! Otherwise keep `up.charAt(0)` and advance `up.substring(1)`.
- **`skipAppNotApple("bacapplcdah")` → `"baccdah"` vs. `"bacapplecdah"` → `"bacapplecdah"`:** Check `up.startsWith("app") && !up.startsWith("apple")` and jump 3 characters with `up.substring(3)`.

```java title="Stream.java"
public class Stream {
    public static void main(String[] args) {
        skip("", "baccad");                                   // bccd
        System.out.println(skip("baccad"));                   // bccd
        System.out.println(skipApple("bccappledh"));          // bccdh
        System.out.println(skipAppNotApple("bacapplcdah"));   // baccdah
        System.out.println(skipAppNotApple("bacapplecdah"));  // bacapplecdah
    }

    // Approach 1: Pass processed answer (p) in arguments
    static void skip(String p, String up) {
        if (up.isEmpty()) {
            System.out.println(p);
            return;
        }

        char ch = up.charAt(0);
        if (ch == 'a') {
            skip(p, up.substring(1));
        } else {
            skip(p + ch, up.substring(1));
        }
    }

    // Approach 2: Return String from body without passing p
    static String skip(String up) {
        if (up.isEmpty()) {
            return "";
        }

        char ch = up.charAt(0);
        if (ch == 'a') {
            return skip(up.substring(1));
        } else {
            return ch + skip(up.substring(1));
        }
    }

    static String skipApple(String up) {
        if (up.isEmpty()) {
            return "";
        }

        if (up.startsWith("apple")) {
            return skipApple(up.substring(5));
        } else {
            return up.charAt(0) + skipApple(up.substring(1));
        }
    }

    static String skipAppNotApple(String up) {
        if (up.isEmpty()) {
            return "";
        }

        if (up.startsWith("app") && !up.startsWith("apple")) {
            return skipAppNotApple(up.substring(3));
        } else {
            return up.charAt(0) + skipAppNotApple(up.substring(1));
        }
    }
}
```

### Complete Dry Run: `skip("baccad")` (Approach 2) & `skipApple("bccappledh")`

**Trace `skip("baccad")`:**
1. `skip("baccad")`: `'b' != 'a'` → `'b' + skip("accad")`
2. `skip("accad")`: `'a' == 'a'` → `skip("ccad")`
3. `skip("ccad")`: `'c' != 'a'` → `'c' + skip("cad")`
4. `skip("cad")`: `'c' != 'a'` → `'c' + skip("ad")`
5. `skip("ad")`: `'a' == 'a'` → `skip("d")`
6. `skip("d")`: `'d' != 'a'` → `'d' + skip("")`
7. `skip("")`: base case returns `""`
8. Unwind: `'d' + "" = "d"` → `'c' + "d" = "cd"` → `'c' + "cd" = "ccd"` → `'b' + "ccd" =` **`"bccd"`**.

**Complexity:** Every character is inspected once (`O(N)` calls, where `N` is the string length).

---

## 02. The Subset Pattern: Take It or Ignore It (`SubSeq.java`)

### Terminology: Subsets vs. Subsequences

- **Subsets** apply to sets/arrays like `[3, 5, 9]`: you may pick any non-adjacent or adjacent combination (`[]`, `[3]`, `[5]`, `[9]`, `[3, 5]`, `[3, 9]`, `[5, 9]`, `[3, 5, 9]`), keeping original relative order.
- **Subsequences** apply to strings like `"abc"`: `"abc"`, `"ab"`, `"ac"`, `"a"`, `"bc"`, `"b"`, `"c"`, `""` (`2³ = 8` total). Notice `"ca"` is **not** a subsequence of `"abc"` because you cannot reverse order (that would be a *permutation*, covered in the next lesson!).

:::callout{type="important" title="The Universal Subset Pattern"}
**The pattern of taking some elements and ignoring/removing others is the Subset Pattern.**
At every character `ch = up.charAt(0)`, you always have **2 choices**:
1. **Take it:** `subseq(p + ch, up.substring(1))`
2. **Ignore it:** `subseq(p, up.substring(1))`

When `up` becomes empty (`up.isEmpty()`), `p` holds one complete subsequence!
:::

![Subsequence Recursion Tree on "abc"](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.7_subsequence-take-ignore-tree.svg)

### Complete Recursion Tree Dry Run for `subseq("", "abc")`

Trace the exact Call Stack order (left branch runs completely before right branch—just like `fibo(4)` in [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations)):
1. `("", "abc")` (`ch = 'a'`) → takes `'a'`: `("a", "bc")` → takes `'b'`: `("ab", "c")` → takes `'c'`: `("abc", "")` → **prints `"abc"`** & pops!
2. Returns to `("ab", "c")` (notice `p` and `up` are automatically `"ab"` and `"c"` again in this stack frame!) → skips `'c'`: `("ab", "")` → **prints `"ab"`** & pops!
3. Returns to `("a", "bc")` → skips `'b'`: `("a", "c")` → takes `'c'`: `("ac", "")` → **prints `"ac"`**, skips `'c'`: `("a", "")` → **prints `"a"`**!
4. Returns all the way to `("", "abc")` → skips `'a'`: `("", "bc")` → repeats for `"b"` and `"c"` → **prints `"bc"`, `"b"`, `"c"`, `""`**!

---

## 03. Returning `ArrayList<String>` Without Passing a List + ASCII Variant

Now apply the exact `ansFromBelowCalls` technique from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search) to `subseq`:
- **Base case (`up.isEmpty()`):** Create a local `ArrayList<String> list = new ArrayList<>();`, `list.add(p);`, and `return list;`.
- **Recursive step:**
  - `ArrayList<String> left = subseqRet(p + ch, up.substring(1));`
  - `ArrayList<String> right = subseqRet(p, up.substring(1));`
  - Combine them: `left.addAll(right); return left;`

And for **Subsequences with ASCII Values** (`subseqAsciiRet`), simply add a **3rd branch** for `(ch + 0)` and merge `first.addAll(second); first.addAll(third);`!

```java title="SubSeq.java"
import java.util.ArrayList;

public class SubSeq {
    public static void main(String[] args) {
        subseq("", "abc");
        System.out.println(subseqRet("", "abc"));      // [abc, ab, ac, a, bc, b, c, ]
        System.out.println(subseqAsciiRet("", "ab"));  // [ab, a, a98, b, , 98, 97b, 97, 9798]
    }

    static void subseq(String p, String up) {
        if (up.isEmpty()) {
            System.out.println(p);
            return;
        }
        char ch = up.charAt(0);
        subseq(p + ch, up.substring(1)); // Take it
        subseq(p, up.substring(1));      // Ignore it
    }

    static ArrayList<String> subseqRet(String p, String up) {
        if (up.isEmpty()) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        char ch = up.charAt(0);
        ArrayList<String> left = subseqRet(p + ch, up.substring(1));
        ArrayList<String> right = subseqRet(p, up.substring(1));

        left.addAll(right);
        return left;
    }

    static ArrayList<String> subseqAsciiRet(String p, String up) {
        if (up.isEmpty()) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        char ch = up.charAt(0);
        ArrayList<String> first = subseqAsciiRet(p + ch, up.substring(1));
        ArrayList<String> second = subseqAsciiRet(p, up.substring(1));
        ArrayList<String> third = subseqAsciiRet(p + (ch + 0), up.substring(1));

        first.addAll(second);
        first.addAll(third);
        return first;
    }
}
```

---

## 04. Iterative Subsets (`SubSet.java`) & Handling Duplicates (`[1, 2, 2]`)

Just as we previewed in [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations), every recursive tree can also be converted into an **iterative loop** (the exact skill used in Dynamic Programming!):

### Iterative Subsets on `[1, 2, 3]`

Start with `outer = [ [] ]`. For each `num` in `arr`:
- Loop over every existing subset `outer.get(i)` (`i = 0 .. n - 1`).
- **Make a copy** (`List<Integer> internal = new ArrayList<>(outer.get(i));`), append `num`, and add `internal` to `outer`!
- Each element doubles the number of subsets: `1 → 2 → 4 → 8` (`2^N` total subsets).

**Time & Space Complexity:**
- **Time Complexity:** `O(N · 2^N)` (`N` elements processed, doubling up to `2^N` copies across levels).
- **Space Complexity:** `O(N · 2^N)` (`2^N` total subsets stored, each up to length `N`).

### Handling Duplicate Elements (`[1, 2, 2]`)

If the array contains duplicates (`[1, 2, 2]`), naive doubling copies `[2]` and `[1, 2]` **twice**!

**How to eliminate duplicate subsets cleanly:**
1. **Sort the array first (`Arrays.sort(arr);`)** so duplicate elements are always adjacent!
2. Maintain `start = 0` and `end = 0`.
3. Before looping over `outer` for `arr[i]`:
   - Reset `start = 0;`.
   - **If `i > 0 && arr[i] == arr[i - 1]` (duplicate!):** set `start = end + 1;` so we append `arr[i]` **ONLY to the subsets newly created in the previous step**!
   - Update `end = outer.size() - 1;` right before starting the inner `for (int j = start; j < n; j++)` loop.

```java title="SubSet.java"
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class SubSet {
    public static void main(String[] args) {
        int[] arr = {1, 2, 3};
        System.out.println(subset(arr));
        // [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]

        int[] dup = {1, 2, 2};
        System.out.println(subsetDuplicate(dup));
        // [[], [1], [2], [1, 2], [2, 2], [1, 2, 2]]
    }

    static List<List<Integer>> subset(int[] arr) {
        List<List<Integer>> outer = new ArrayList<>();
        outer.add(new ArrayList<>());

        for (int num : arr) {
            int n = outer.size();
            for (int i = 0; i < n; i++) {
                List<Integer> internal = new ArrayList<>(outer.get(i));
                internal.add(num);
                outer.add(internal);
            }
        }
        return outer;
    }

    static List<List<Integer>> subsetDuplicate(int[] arr) {
        Arrays.sort(arr); // Step 1: Group duplicates adjacent to each other
        List<List<Integer>> outer = new ArrayList<>();
        outer.add(new ArrayList<>());

        int start = 0;
        int end = 0;

        for (int i = 0; i < arr.length; i++) {
            start = 0;
            // If current and previous element are same, start from previous end + 1
            if (i > 0 && arr[i] == arr[i - 1]) {
                start = end + 1;
            }
            end = outer.size() - 1;

            int n = outer.size();
            for (int j = start; j < n; j++) {
                List<Integer> internal = new ArrayList<>(outer.get(j));
                internal.add(arr[i]);
                outer.add(internal);
            }
        }
        return outer;
    }
}
```

![Iterative Subsets Doubling on [1, 2, 3]](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.7_iterative-subsets-doubling.svg)

![Duplicate Subset Handling on [1, 2, 2]](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.7_duplicate-subsets-start-end.svg)

### Dry Run: `subsetDuplicate({1, 2, 2})`

1. Sorted array: `[1, 2, 2]`. `outer = [ [] ]`, `start = 0`, `end = 0`.
2. **`i = 0` (`arr[0] = 1`):** `start = 0`, `end = 0`, `n = 1`. Copies index `0` (`[]`) → adds `[1]`. `outer = [ [], [1] ]`.
3. **`i = 1` (`arr[1] = 2 != 1`):** `start = 0`, `end = 1`, `n = 2`. Copies indices `0, 1` (`[]`, `[1]`) → adds `[2]`, `[1, 2]`. `outer = [ [], [1], [2], [1, 2] ]`.
4. **`i = 2` (`arr[2] = 2 == arr[1]`):** Duplicate! `start = end + 1 = 2`, `end = 3`, `n = 4`. Loops `j = 2 .. 3` (**skipping indices `0` and `1`!**), copies `[2]` and `[1, 2]` → adds `[2, 2]` and `[1, 2, 2]`.
5. Final unique subsets (6 total): **`[[], [1], [2], [1, 2], [2, 2], [1, 2, 2]]`**.

---

## 05. Check Your Understanding & What Comes Next

:::solution{title="Question 1: In `SubSeq.java`, why does `if (up.isEmpty())` create a NEW `ArrayList<String>` inside `subseqRet` instead of adding to a shared list?"}
Because `subseqRet` takes **no `list` parameter** (`subseqRet(p, up)`). Each leaf hits `up.isEmpty()`, creates a 1-element list `[p]`, and returns it upward—where every parent merges its two subtrees via `left.addAll(right)`. If you wanted a shared list instead, you could pass `ArrayList<String> ans` in the arguments just like `FindAllArg` in [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search).
:::

:::solution{title="Question 2: In `subsetDuplicate`, what happens if the input array `{2, 1, 2}` is NOT sorted first?"}
If `{2, 1, 2}` is not sorted, `arr[2] == arr[1]` (`2 == 1`) is `false`, so the duplicate check never fires! Both `2`s would copy `[]` and `[1]`, producing duplicate subsets `[2]`, `[1, 2]` and `[2]`, `[2, 1]`! Sorting first guarantees all equal elements sit next to each other.
:::

**What Comes Next:** Now that you have mastered the **Processed (`p`) vs. Unprocessed (`up`)** framework and `left.addAll(right)` bottom-up merging, continue directly to [Lesson 1.8: Recursion Permutations](/notes/recursion-permutations-variable-calls-and-counting) (where each frame branches into a *variable* number of calls instead of 2 fixed branches!), followed by **Backtracking** (**N-Queens**, **N-Knights**, **Sudoku Solver**).

---

## 06. Practice Action Plan Before the Next Lesson

- [ ] Trace **`subseq("", "abc")`** in your IDE debugger and watch how `p` and `up` in `("a", "bc")` remain untouched when returning from `("abc", "")`.
- [ ] Trace **`subseqRet("", "abc")`** on pen and paper showing `left.addAll(right)` at every node in the tree.
- [ ] Dry run **`subsetDuplicate({2, 1, 2, 2})`** by hand (remember to sort first!) to verify how `start = end + 1` skips every earlier duplicate branch.
