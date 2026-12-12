---
title: "Recursion with Arrays: Sorted Check, Linear Search, Returning ArrayLists & Rotated Binary Search"
slug: recursion-with-arrays-arraylist-and-rotated-binary-search
subject: data-structures-algorithms
abstract: Learn how arrays and ArrayList object references behave across recursive stack frames, solve sorted-array verification and forward/backward Linear Search, compare passing an ArrayList in arguments vs. creating a fresh ArrayList in every frame and merging ansFromBelowCalls on unwind, and master Rotated Binary Search with recursion.
tags:
  - dsa
  - recursion
  - arrays
  - arraylist
  - binary-search
  - java
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 25m read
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
  lesson: "1.3"
---

# Recursion with Arrays: Sorted Check, Linear Search, Returning ArrayLists & Rotated Binary Search

In [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations), you learned how recursive frames live on the Call Stack and how to place variables into **arguments**, **function body**, and **return types**. In [Lesson 1.2](/notes/recursion-level-1-easy-problems-and-patterns), you practiced stack unwinding (`funRev`), helper functions (`rev2`), and bubbling values up from the base case (`CountZeros`).

Now we bring those exact skills to **arrays and `ArrayList`s**—and uncover one of the most important concepts in the entire recursion series: **how object references behave across stack frames, and how to collect and return an `ArrayList` even when you cannot pass it as a parameter.**

:::callout{type="info" title="Why This Lesson Unlocks Strings, Subsets & Backtracking"}
In this lesson, Section 04 (*Returning an `ArrayList` Without Passing It in Arguments*) introduces a pattern where each frame builds its own local answer and merges `ansFromBelowCalls` while the stack unwinds. That exact technique is the backbone of upcoming lessons on **Strings**, **Subsets / Subsequences**, **Permutations**, and **Backtracking**!
:::

---

## 01. Check If an Array Is Sorted (`Sorted.java`) + Reference Semantics

**Problem:** Given an integer array `arr`, return `true` if it is sorted in ascending order, or `false` otherwise.
- `{1, 2, 4, 8, 9, 12}` → `true`
- `{1, 2, 4, 3, 8, 9}` → `false` (because `4` is not `< 3`)

### Breaking It Down Recursively

Think about how you check this iteratively: start an index pointer `i = 0`, check `arr[i] < arr[i + 1]`, and advance `i` until you reach the last index (`arr.length - 1`). When you reach the last element with no violations, there is nothing left to compare—so the array is sorted!

Now express that exact thought recursively:
1. **Local check:** Is `arr[index] < arr[index + 1]`?
2. **Sub-problem:** Ask recursion whether the *remaining* array starting at `index + 1` is sorted: `sorted(arr, index + 1)`.
3. **Base condition:** If `index == arr.length - 1` (we reached the very last element), `return true;`! *(This also guarantees `arr[index + 1]` never goes out of bounds.)*

```java title="Sorted.java"
public class Sorted {
    public static void main(String[] args) {
        int[] arr1 = {1, 2, 4, 8, 9, 12};
        int[] arr2 = {1, 2, 4, 3, 8, 9};
        System.out.println(sorted(arr1, 0)); // true
        System.out.println(sorted(arr2, 0)); // false
    }

    static boolean sorted(int[] arr, int index) {
        // Base condition: reached the last element, no pairs left to check
        if (index == arr.length - 1) {
            return true;
        }

        // Check current adjacent pair AND ask recursion for the remaining subarray
        return arr[index] < arr[index + 1] && sorted(arr, index + 1);
    }
}
```

### Complete Dry Run: `{1, 2, 4, 8, 9, 12}` vs. `{1, 2, 4, 3, 8, 9}`

**Case A (`arr1 = {1, 2, 4, 8, 9, 12}`):**
1. `sorted(arr1, 0)`: `1 < 2` (`true`) `&& sorted(arr1, 1)`
2. `sorted(arr1, 1)`: `2 < 4` (`true`) `&& sorted(arr1, 2)`
3. `sorted(arr1, 2)`: `4 < 8` (`true`) `&& sorted(arr1, 3)`
4. `sorted(arr1, 3)`: `8 < 9` (`true`) `&& sorted(arr1, 4)`
5. `sorted(arr1, 4)`: `9 < 12` (`true`) `&& sorted(arr1, 5)`
6. `sorted(arr1, 5)`: `index == 5 == arr1.length - 1` → **Base case returns `true`**!
7. Unwind: `true && true` → `true` all the way back to `main()`.

**Case B (`arr2 = {1, 2, 4, 3, 8, 9}`):**
1. `sorted(arr2, 0)`: `1 < 2` (`true`) `&& sorted(arr2, 1)`
2. `sorted(arr2, 1)`: `2 < 4` (`true`) `&& sorted(arr2, 2)`
3. `sorted(arr2, 2)`: **`4 < 3` is `false`!** Because Java's `&&` operator **short-circuits**, it does **not** even call `sorted(arr2, 3)`—it immediately returns `false` back to `sorted(arr2, 1)` (`true && false` → `false`) and `sorted(arr2, 0)` (`true && false` → `false`)!

### Critical Concept: How `int[] arr` Is Passed Across Recursive Calls

Look at `sorted(arr, index + 1)`:
- Each recursive call gets a new Stack frame with its own `index` primitive (`0`, `1`, `2`...) and its own reference variable named `arr`.
- **Does Java copy the array in Heap memory for each call?** **NO!** Every frame's `arr` reference points to the **exact same single array object** in Heap memory (just as we saw in [Java Core Lesson 1.3](/notes/java-oop-primitives-wrapper-classes-and-pass-by-value)).
- **Important consequence:** Because every call points to the same array object, if *any* recursive call mutates `arr[i] = ...`, **that change is visible to every other recursive frame** (both deeper calls and earlier frames waiting on the stack).

---

## 02. Recursive Linear Search: Boolean, Index & Searching From the Back (`Find.java`)

**Problem:** Given an unsorted array `arr = {2, 3, 1, 4, 4, 5}` and a `target`, search for `target` recursively:
1. `find(arr, target, index)` → returns `true` / `false`.
2. `findIndex(arr, target, index)` → returns first index (or `-1` if not found).
3. `findIndexLast(arr, target, index)` → searches from the **back** (`arr.length - 1` down to `0`).

```java title="Find.java"
public class Find {
    public static void main(String[] args) {
        int[] arr = {2, 3, 1, 4, 4, 5};
        System.out.println(find(arr, 4, 0));                        // true
        System.out.println(findIndex(arr, 4, 0));                   // 3
        System.out.println(findIndexLast(arr, 4, arr.length - 1));  // 4
        System.out.println(findIndex(arr, 99, 0));                  // -1
    }

    static boolean find(int[] arr, int target, int index) {
        if (index == arr.length) {
            return false;
        }
        return arr[index] == target || find(arr, target, index + 1);
    }

    static int findIndex(int[] arr, int target, int index) {
        if (index == arr.length) {
            return -1;
        }
        if (arr[index] == target) {
            return index;
        }
        return findIndex(arr, target, index + 1);
    }

    // Search backwards starting from index = arr.length - 1
    static int findIndexLast(int[] arr, int target, int index) {
        if (index == -1) {
            return -1;
        }
        if (arr[index] == target) {
            return index;
        }
        return findIndexLast(arr, target, index - 1);
    }
}
```

Notice the base conditions:
- Moving **forward** (`index + 1`), we only know the target is missing once `index` steps **past the last element** (`index == arr.length`).
- Moving **backward** (`index - 1`), we step **past index `0`**, so the out-of-bounds base condition is `index == -1`.

---

## 03. Finding All Indices: External List vs. Passing `ArrayList` as an Argument

What if `target = 4` appears multiple times in `arr = {2, 3, 1, 4, 4, 5}` and we want **all matching indices** (`[3, 4]`)?

### Approach A: External `static ArrayList`

Just like `sum` in Lesson 1.2's `ReverseWay1`, we can declare a `static ArrayList<Integer> list = new ArrayList<>();` outside the function, call `list.add(index)` whenever `arr[index] == target`, and return `void`.

### Approach B: Passing `ArrayList<Integer> list` in the Argument (Preferred)

Instead of relying on external global state, pass `list` into the function parameters and return `list` from the base case:

```java title="FindAllArg.java"
import java.util.ArrayList;

public class FindAllArg {
    public static void main(String[] args) {
        int[] arr = {2, 3, 1, 4, 4, 5};
        ArrayList<Integer> ans = findAllIndex(arr, 4, 0, new ArrayList<>());
        System.out.println(ans); // [3, 4]
    }

    static ArrayList<Integer> findAllIndex(int[] arr, int target, int index, ArrayList<Integer> list) {
        if (index == arr.length) {
            return list;
        }
        if (arr[index] == target) {
            list.add(index);
        }
        return findAllIndex(arr, target, index + 1, list);
    }
}
```

### Why Approach B Works (Connect Back to Lesson 1.2's `CountZeros` + Java References!)

1. **Only ONE `ArrayList` object is created** in Heap memory (`new ArrayList<>()` inside `main`).
2. Each recursive call creates a new Stack frame with its own `list` **reference variable** pointing to that **exact same single Heap object**.
3. When `index = 3` runs `list.add(3)` and `index = 4` runs `list.add(4)`, both frames mutate the shared object (`[3, 4]`).
4. When `index == 6` (`arr.length`) hits the base condition, `return list;` sends that reference back up every `return findAllIndex(...)` line—so `ans` in `main()` receives `[3, 4]`.

---

## 04. Returning an `ArrayList` WITHOUT Passing It in Arguments (`findAllIndex2`)

Now comes the **most important problem in this lesson**:

> **Constraint:** Return `ArrayList<Integer>` containing all matching indices, **without** passing `ArrayList` in the arguments and **without** using any external `static` list!

Your function signature is locked to:
```java
static ArrayList<Integer> findAllIndex2(int[] arr, int target, int index)
```

### Why Is This Challenging?

Remember the **Body Variable Rule** from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations):
If you write `ArrayList<Integer> list = new ArrayList<>();` inside the function body, **every single recursive call creates its own brand-new, isolated `ArrayList` object**!
- Frame `index = 3` adds `3` to *its* local list `[3]`. Frame `index = 4` cannot see it!
- Frame `index = 4` adds `4` to *its* local list `[4]`.
- Frame `index = 5` has `[]`, and base case `index = 6` returns an empty `[]`.

### The Solution: Collect Answers While Unwinding (`ansFromBelowCalls`)

Think about what each frame knows right as the deeper call returns to it:
1. Its own local `list` holds **only the match found at the current `index`** (e.g., `[3]` or `[]`).
2. The deeper call `findAllIndex2(arr, target, index + 1)` **returns `ansFromBelowCalls`**—the `ArrayList` containing **all matches found at `index + 1` and beyond**!

So before returning to the caller above, simply **merge the answers from below into the current frame's `list`** using `list.addAll(ansFromBelowCalls);`!

```java title="FindAllNoArg.java"
import java.util.ArrayList;

public class FindAllNoArg {
    public static void main(String[] args) {
        int[] arr = {2, 3, 1, 4, 4, 5};
        System.out.println(findAllIndex2(arr, 4, 0)); // [3, 4]
    }

    static ArrayList<Integer> findAllIndex2(int[] arr, int target, int index) {
        // New list created specifically for THIS function call
        ArrayList<Integer> list = new ArrayList<>();

        if (index == arr.length) {
            return list; // Empty []
        }

        // Contains answer for THIS function call only
        if (arr[index] == target) {
            list.add(index);
        }

        // Collect all answers returned from deeper calls
        ArrayList<Integer> ansFromBelowCalls = findAllIndex2(arr, target, index + 1);

        // Merge below answers into this frame's list and return upward
        list.addAll(ansFromBelowCalls);

        return list;
    }
}
```

![ArrayList Passed in Argument: Shared Heap Object](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.3_arraylist-in-argument.svg)

![ArrayList Created in Body and Merged via addAll on Unwind](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.3_arraylist-in-body-merge.svg)

### Complete Step-by-Step Dry Run: `findAllIndex2({2, 3, 1, 4, 4, 5}, 4, 0)`

| Step | Active Frame | `arr[index] == 4`? | Local `list` (Before Call) | `ansFromBelowCalls` | Merged Return Value (`list.addAll(...)`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `index = 0` (`2`) | No | `[]` | Waits on `index = 1` | `[] + [3, 4]` → **`[3, 4]`** to `main()` |
| **2** | `index = 1` (`3`) | No | `[]` | Waits on `index = 2` | `[] + [3, 4]` → **`[3, 4]`** |
| **3** | `index = 2` (`1`) | No | `[]` | Waits on `index = 3` | `[] + [3, 4]` → **`[3, 4]`** |
| **4** | `index = 3` (`4`) | **Yes!** | `[3]` | Waits on `index = 4` | `[3] + [4]` → **`[3, 4]`** |
| **5** | `index = 4` (`4`) | **Yes!** | `[4]` | Waits on `index = 5` | `[4] + []` → **`[4]`** |
| **6** | `index = 5` (`5`) | No | `[]` | Waits on `index = 6` | `[] + []` → **`[]`** |
| **7** | `index = 6` (Base) | `—` | `[]` | `—` | Returns **`[]`** |

:::callout{type="tip" title="Performance vs. Pattern Tradeoff"}
Notice that `findAllIndex2` creates a brand-new `ArrayList` on **every single frame**, so **Approach B** (passing `list` in the argument) is more memory-efficient for array search. Still, mastering `ansFromBelowCalls` + `addAll` here is **mandatory**—many upcoming **Subset, Permutation, and String** problems rely on this exact bottom-up merging pattern!
:::

---

## 05. Rotated Binary Search with Recursion (`RBS.java`)

**Problem:** You are given a sorted array that has been **rotated** at an unknown pivot—for example `arr = {5, 6, 7, 8, 9, 1, 2, 3}` (or `{5, 6, 1, 2, 3, 4}`)—and a `target`. Return the index of `target`, or `-1` if it does not exist, in `O(log N)` time using recursion.

### The Core Observation: One Half Is Always Sorted!

Pick any window `[s .. e]` and compute `m = s + (e - s) / 2`. Even though the full array is rotated, **at least one of the two halves `[s .. m]` or `[m .. e]` is guaranteed to be completely sorted**:

1. **Case 1 — Left half `[s .. m]` is sorted (`arr[s] <= arr[m]`):**
   - Check if `target` lies inside that sorted range: `target >= arr[s] && target <= arr[m]`.
     - If **yes**, discard the right half and search left: `return search(arr, target, s, m - 1);`
     - If **no**, discard the sorted left half and search right: `return search(arr, target, m + 1, e);`
2. **Case 2 — Left half is NOT sorted (`arr[s] > arr[m]`), so right half `[m .. e]` MUST be sorted:**
   - Check if `target` lies inside that sorted right range: `target >= arr[m] && target <= arr[e]`.
     - If **yes**, search right: `return search(arr, target, m + 1, e);`
     - If **no**, search left: `return search(arr, target, s, m - 1);`

```java title="RBS.java"
public class RBS {
    public static void main(String[] args) {
        int[] arr = {5, 6, 7, 8, 9, 1, 2, 3};
        System.out.println(search(arr, 8, 0, arr.length - 1));  // 3
        System.out.println(search(arr, 2, 0, arr.length - 1));  // 6
        System.out.println(search(arr, 99, 0, arr.length - 1)); // -1

        int[] arr2 = {5, 6, 1, 2, 3, 4};
        System.out.println(search(arr2, 6, 0, arr2.length - 1)); // 1 (Case 2!)
    }

    static int search(int[] arr, int target, int s, int e) {
        if (s > e) {
            return -1;
        }

        int m = s + (e - s) / 2;
        if (arr[m] == target) {
            return m;
        }

        // Case 1: Left half [s .. m] is sorted
        if (arr[s] <= arr[m]) {
            if (target >= arr[s] && target <= arr[m]) {
                return search(arr, target, s, m - 1);
            } else {
                return search(arr, target, m + 1, e);
            }
        }

        // Case 2: Right half [m .. e] is sorted
        if (target >= arr[m] && target <= arr[e]) {
            return search(arr, target, m + 1, e);
        }

        return search(arr, target, s, m - 1);
    }
}
```

![Rotated Binary Search Recursive Decision Cases](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.3_rotated-binary-search.svg)

### Complete Dry Runs

#### Dry Run A: `arr = {5, 6, 7, 8, 9, 1, 2, 3}`, `target = 2`

| Call | `s` | `e` | `m` | `arr[m]` | Sorted Half Check | Target Range Check | Next Call / Return |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `0` | `7` | `3` | `8` | `arr[0]=5 <= arr[3]=8` → Left `[5..8]` sorted | `2` in `[5..8]`? **No** | `search(arr, 2, 4, 7)` |
| **2** | `4` | `7` | `5` | `1` | `arr[4]=9 > arr[5]=1` → Right `[1..3]` sorted | `2` in `[1..3]`? **Yes** | `search(arr, 2, 6, 7)` |
| **3** | `6` | `7` | `6` | `2` | `arr[6] == 2 == target`! | Found! | Returns **`6`** → bubbles to `main()` |

#### Dry Run B: `arr2 = {5, 6, 1, 2, 3, 4}`, `target = 6` (Testing Case 2's `else` branch)

| Call | `s` | `e` | `m` | `arr2[m]` | Sorted Half Check | Target Range Check | Next Call / Return |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `0` | `5` | `2` | `1` | `arr2[0]=5 > arr2[2]=1` → Right `[1..4]` sorted | `6` in `[1..4]`? **No** | `search(arr2, 6, 0, 1)` |
| **2** | `0` | `1` | `0` | `5` | `arr2[0]=5 <= arr2[0]=5` → Left `[5..5]` sorted | `6` in `[5..5]`? **No** | `search(arr2, 6, 1, 1)` |
| **3** | `1` | `1` | `1` | `6` | `arr2[1] == 6 == target`! | Found! | Returns **`1`** → bubbles to `main()` |

**Complexity:** Just like standard Binary Search from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations), every recursive step does `O(1)` comparisons and halves the search space (`T(N) = O(1) + T(N / 2)`), giving **`O(log N)`** time and **`O(log N)`** stack space.

---

## 06. Summary & Check Your Understanding

| Technique | When to Use | Key Takeaway |
| :--- | :--- | :--- |
| **Shared Heap Array/List (`arr`, `list` in args)** | Searching, mutating in place, or collecting multiple items cleanly | Every stack frame holds its own reference variable pointing to the **same** Heap object; no extra allocations |
| **Local `ArrayList` + `ansFromBelowCalls`** | When the signature forbids passing `list` in arguments | Create `list` locally, call recursion, merge `list.addAll(ansFromBelowCalls)` while unwinding |
| **Rotated Binary Search (`RBS`)** | Sorted array rotated at a pivot | Check `arr[s] <= arr[m]` to find which half is sorted, test if `target` sits inside that range, and halve `[s .. e]` |

1. **Why does `if (index == arr.length - 1) return true;` in `Sorted.java` throw `ArrayIndexOutOfBoundsException` if the input array is empty `{}`?**

:::solution{title="Click to reveal answer"}
If `arr.length == 0`, then `arr.length - 1 == -1`. Starting at `index = 0` skips `index == -1` and evaluates `arr[0] < arr[1]`, crashing immediately! In production or interview code, guard empty arrays upfront with `if (arr.length <= 1) return true;` (or `if (index >= arr.length - 1) return true;`).
:::

2. **In `FindAllNoArg.java`, what order do indices appear in the returned list if `arr[index] == target` adds `index` AFTER `list.addAll(ansFromBelowCalls)` instead of BEFORE it?**

:::solution{title="Click to reveal answer"}
They appear in **reverse order (`[4, 3]`)**! Because `list.addAll(ansFromBelowCalls)` copies `[4]` first and `list.add(3)` appends `3` afterward, reversing the two lines flips the order to descending (`[4, 3]`) while unwinding.
:::

---

## 07. Practice Action Plan Before the Next Lesson

- [ ] Trace **`findAllIndex2({2, 3, 1, 4, 4, 5}, 4, 0)`** in your IDE debugger and inspect the object IDs of `list` in the Stack pane—compare them against **`findAllIndex(..., new ArrayList<>())`**, where every frame shares the exact same Heap ID.
- [ ] Trace **`RBS.search({5, 6, 7, 8, 9, 1, 2, 3}, 99, 0, 7)`** on pen and paper to confirm how `s > e` returns `-1`.
- [ ] Keep the `list.addAll(ansFromBelowCalls)` pattern fresh—continue directly to [Lesson 1.4: Recursion Patterns, Bubble Sort & Selection Sort](/notes/recursion-patterns-bubble-sort-and-selection-sort), and then onward to Merge/Quick Sort, Strings, and Subsets!
