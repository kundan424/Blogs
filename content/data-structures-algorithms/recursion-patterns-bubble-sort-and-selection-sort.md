---
title: "Recursion Patterns, Bubble Sort & Selection Sort"
slug: recursion-patterns-bubble-sort-and-selection-sort
subject: data-structures-algorithms
abstract: Learn how to convert nested-loop star triangle patterns into (row, col) recursive functions, reverse an inverted triangle into an upright triangle using stack unwinding, and apply that exact same 2D recursion blueprint to implement Bubble Sort and Selection Sort with recursion.
tags:
  - dsa
  - recursion
  - patterns
  - sorting
  - bubble-sort
  - selection-sort
  - java
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 22m read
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
  lesson: "1.4"
---

# Recursion Patterns, Bubble Sort & Selection Sort

In [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations), we noted that **any iterative loop solution can be converted into recursion—and vice versa**. That skill becomes crucial later in **Dynamic Programming**, where you first solve a problem recursively and then convert it into an iterative 2D table.

In this lesson, we bridge nested loops and recursion using **star triangle patterns**, and then discover a surprising connection: **recursive Bubble Sort and Selection Sort follow the exact same `(row, col)` blueprint as a triangle pattern!**

---

## 01. Pattern 1: Inverted Right-Angle Triangle (`triangle(r, c)`)

**Problem:** Print the following inverted triangle for `n = 4`:

```text
* * * *
* * *
* *
*
```

### Converting Nested Loops (`row`, `col`) into Recursive Arguments

Think about how you would print this with two loops:
- Outer loop tracks **rows (`r`)**, starting with `4` stars, then `3`, then `2`, then `1`.
- Inner loop tracks **columns (`c`)**, printing `* ` while `c < r`. Once `c == r`, it prints a newline and moves to the next row.

Because **both `r` and `c` change from call to call**, both belong in the **function arguments**:
1. **Return type:** `void` (we are only printing).
2. **Base condition:** If `r == 0`, stop (`return;`).
3. **Within the current row (`c < r`):** Print `* ` (without a newline) and advance the column: `triangle(r, c + 1);`.
4. **End of current row (`c == r`):** Print a newline (`System.out.println();`) and start the next shorter row from column `0`: `triangle(r - 1, 0);`.

```java title="TrianglePatterns.java"
public class TrianglePatterns {
    public static void main(String[] args) {
        triangle(4, 0);
        triangle2(4, 0);
    }

    // Pattern 1: Inverted triangle (prints BEFORE recursive call)
    static void triangle(int r, int c) {
        if (r == 0) {
            return;
        }
        if (c < r) {
            System.out.print("* ");
            triangle(r, c + 1);
        } else {
            System.out.println();
            triangle(r - 1, 0);
        }
    }

    // Pattern 2: Upright triangle (prints AFTER recursive call while unwinding)
    static void triangle2(int r, int c) {
        if (r == 0) {
            return;
        }
        if (c < r) {
            triangle2(r, c + 1);
            System.out.print("* ");
        } else {
            triangle2(r - 1, 0);
            System.out.println();
        }
    }
}
```

### Complete Dry Run: `triangle(4, 0)`

| Call Sequence | Condition | Console Output Added |
| :--- | :--- | :--- |
| `(4,0) → (4,1) → (4,2) → (4,3)` | `c < r` (4 times) | `* * * * ` |
| `(4,4)` | `c == r` | `\n` → calls `(3,0)` |
| `(3,0) → (3,1) → (3,2)` | `c < r` (3 times) | `* * * ` |
| `(3,3)` | `c == r` | `\n` → calls `(2,0)` |
| `(2,0) → (2,1)` | `c < r` (2 times) | `* * ` |
| `(2,2)` | `c == r` | `\n` → calls `(1,0)` |
| `(1,0)` | `c < r` (1 time) | `* ` |
| `(1,1)` | `c == r` | `\n` → calls `(0,0)` |
| `(0,0)` | `r == 0` (Base Case) | Returns and unwinds silently |

---

## 02. Pattern 2: Upright Triangle via Stack Unwinding (`triangle2`)

Now compare `triangle` and `triangle2` side-by-side—it is the **exact same stack-unwinding principle** from `fun` vs. `funRev` in [Lesson 1.2](/notes/recursion-level-1-easy-problems-and-patterns)!

In `triangle2(4, 0)`:
1. **Going down the stack:** Nothing prints! Frames push all the way from `(4,0)` down to `(1,1) → (0,0)`.
2. **Base case `(0,0)` pops** and returns to `(1,1)`.
3. **Coming back up (unwinding):**
   - `(1,1)` resumes after `triangle2(0, 0)` and prints `\n`.
   - `(1,0)` resumes after `triangle2(1, 1)` and prints `* `.
   - `(2,2)` prints `\n`, then `(2,1)` and `(2,0)` print `* * `.
   - `(3,3)` prints `\n`, then `(3,2)..(3,0)` print `* * * `.
   - `(4,4)` prints `\n`, then `(4,3)..(4,0)` print `* * * * `.

Notice a subtle detail visible when you run `triangle2` in a debugger: because `(1,1)` pops **before** `(1,0)`, the newline runs right *before* each row's stars—so a leading blank line prints first, followed by `*`, `* *`, `* * *`, and `* * * *`!

![Pattern Grid (r, c) Recursion: Inverted vs. Upright Triangle](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.4_pattern-grid-recursion.svg)

![Bubble Sort with Recursion Using the (r, c) Grid](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.4_bubble-sort-recursion.svg)

---

## 03. Bubble Sort with Recursion (`BubbleSort.java`)

Look at `triangle(r, c)` again—and now think about **Bubble Sort** on an array of length `4`, such as `{4, 3, 2, 1}`:
- **Pass 1 (`r = 3`):** Compare `(0,1)`, `(1,2)`, `(2,3)` — **3 comparisons** (`c = 0, 1, 2`). Largest element `4` bubbles to index `3`!
- **Pass 2 (`r = 2`):** Compare `(0,1)`, `(1,2)` — **2 comparisons** (`c = 0, 1`). `3` bubbles to index `2`!
- **Pass 3 (`r = 1`):** Compare `(0,1)` — **1 comparison** (`c = 0`). `2` bubbles to index `1`!
- **Pass 4 (`r = 0`):** Base case (`r == 0`) — stop!

**It is literally the exact same `(r, c)` recursion grid as `triangle(arr.length - 1, 0)`!**

And just as we saw in [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search), because `arr` is an object reference pointing to the **same array in Heap memory**, swapping elements inside `bubble` modifies the original array in place—no return value is required (`void`).

```java title="BubbleSort.java"
import java.util.Arrays;

public class BubbleSort {
    public static void main(String[] args) {
        int[] arr = {4, 3, 2, 1};
        bubble(arr, arr.length - 1, 0);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4]
    }

    static void bubble(int[] arr, int r, int c) {
        if (r == 0) {
            return;
        }

        if (c < r) {
            if (arr[c] > arr[c + 1]) {
                // Swap adjacent elements
                int temp = arr[c];
                arr[c] = arr[c + 1];
                arr[c + 1] = temp;
            }
            bubble(arr, r, c + 1);
        } else {
            // Pass complete: largest element in [0..r] is now at index r
            bubble(arr, r - 1, 0);
        }
    }
}
```

### Complete Dry Run: `bubble({4, 3, 2, 1}, 3, 0)`

| Call | `c < r`? | Comparison (`arr[c] > arr[c+1]`) | Array After Step | Next Call |
| :--- | :--- | :--- | :--- | :--- |
| `(r=3, c=0)` | `0 < 3` | `4 > 3` → **Swap** | `[3, 4, 2, 1]` | `bubble(arr, 3, 1)` |
| `(r=3, c=1)` | `1 < 3` | `4 > 2` → **Swap** | `[3, 2, 4, 1]` | `bubble(arr, 3, 2)` |
| `(r=3, c=2)` | `2 < 3` | `4 > 1` → **Swap** | `[3, 2, 1, 4]` | `bubble(arr, 3, 3)` |
| `(r=3, c=3)` | `3 < 3` (No) | Pass 1 done (`4` locked!) | `[3, 2, 1, 4]` | `bubble(arr, 2, 0)` |
| `(r=2, c=0)` | `0 < 2` | `3 > 2` → **Swap** | `[2, 3, 1, 4]` | `bubble(arr, 2, 1)` |
| `(r=2, c=1)` | `1 < 2` | `3 > 1` → **Swap** | `[2, 1, 3, 4]` | `bubble(arr, 2, 2)` |
| `(r=2, c=2)` | `2 < 2` (No) | Pass 2 done (`3` locked!) | `[2, 1, 3, 4]` | `bubble(arr, 1, 0)` |
| `(r=1, c=0)` | `0 < 1` | `2 > 1` → **Swap** | `[1, 2, 3, 4]` | `bubble(arr, 1, 1)` |
| `(r=1, c=1)` | `1 < 1` (No) | Pass 3 done (`2` locked!) | `[1, 2, 3, 4]` | `bubble(arr, 0, 0)` |
| `(r=0, c=0)` | Base Case | `r == 0` | **`[1, 2, 3, 4]`** | Returns & unwinds |

---

## 04. Selection Sort with Recursion (`SelectionSort.java`)

How does **Selection Sort** differ from Bubble Sort?
Instead of swapping on every out-of-order adjacent pair, Selection Sort:
1. Scans the current unsorted prefix `[0 .. r - 1]` to find the **index of the maximum element (`max`)**.
2. **Swaps only ONCE** at the end of the row (`c == r`): swapping `arr[max]` with the last element of that unsorted prefix (`arr[r - 1]`).
3. Shrinks the prefix (`r - 1`), resets `c = 0` and `max = 0`, and repeats!

### Why `max` MUST Be Passed in the Function Arguments

Ask the **Variable Placement question** from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations):
- As `c` advances across `0 → 1 → 2 → 3 → ...`, each recursive call needs to know **which index currently holds the maximum element seen so far**.
- If `max` were a local variable inside the body, the next call `(r, c + 1)` would forget it!
- Therefore, **`max` must go in the function arguments**: `selection(int[] arr, int r, int c, int max)`.

Note the clean indexing when starting `r = arr.length`:
- `c` scans valid indices `0, 1, ..., r - 1` (`while c < r`).
- When `c == r`, the last valid index of the unsorted range is `r - 1`—so we swap `arr[max]` with `arr[r - 1]` and call `selection(arr, r - 1, 0, 0)`.

```java title="SelectionSort.java"
import java.util.Arrays;

public class SelectionSort {
    public static void main(String[] args) {
        int[] arr = {4, 3, 2, 8, 1};
        selection(arr, arr.length, 0, 0);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 8]
    }

    static void selection(int[] arr, int r, int c, int max) {
        if (r == 0) {
            return;
        }

        if (c < r) {
            if (arr[c] > arr[max]) {
                // Found a larger element: pass c as the new max index
                selection(arr, r, c + 1, c);
            } else {
                // Keep existing max index
                selection(arr, r, c + 1, max);
            }
        } else {
            // Row scan complete: swap max element with last index of [0 .. r-1]
            int temp = arr[max];
            arr[max] = arr[r - 1];
            arr[r - 1] = temp;

            // Start next pass on smaller prefix [0 .. r-2], resetting c=0, max=0
            selection(arr, r - 1, 0, 0);
        }
    }
}
```

![Selection Sort with Recursion: Tracking max Index Across Arguments](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.4_selection-sort-max-tracking.svg)

### Complete Dry Run: `selection({4, 3, 2, 8, 1}, 5, 0, 0)`

| Pass (`r`) | Calls (`c = 0 .. r - 1`) | `max` Index Updates | Swap at `c == r` (`arr[max]` ↔ `arr[r-1]`) | Array After Pass |
| :--- | :--- | :--- | :--- | :--- |
| **`r = 5`** | `c=0..4` over `[4, 3, 2, 8, 1]` | `0 → 0 → 0 →` **`3`** (since `8 > 4`) `→ 3` | `arr[3] (8)` ↔ `arr[4] (1)` | `[4, 3, 2, 1, 8]` |
| **`r = 4`** | `c=0..3` over `[4, 3, 2, 1]` | `0 → 0 → 0 → 0` | `arr[0] (4)` ↔ `arr[3] (1)` | `[1, 3, 2, 4, 8]` |
| **`r = 3`** | `c=0..2` over `[1, 3, 2]` | `0 →` **`1`** (since `3 > 1`) `→ 1` | `arr[1] (3)` ↔ `arr[2] (2)` | `[1, 2, 3, 4, 8]` |
| **`r = 2`** | `c=0..1` over `[1, 2]` | `0 →` **`1`** (since `2 > 1`) | `arr[1] (2)` ↔ `arr[1] (2)` | `[1, 2, 3, 4, 8]` |
| **`r = 1`** | `c=0` over `[1]` | `0` | `arr[0] (1)` ↔ `arr[0] (1)` | `[1, 2, 3, 4, 8]` |
| **`r = 0`** | Base Case (`r == 0`) | `—` | Returns & unwinds | **`[1, 2, 3, 4, 8]`** |

*(Optimization note: once `r == 1`, a 1-element prefix is already sorted—so stopping at `if (r <= 1) return;` saves the final trivial self-swap!)*

---

## 05. Complexity & Connecting to Upcoming Sorting Lessons

Both Bubble Sort and Selection Sort perform `N + (N - 1) + ... + 1` comparisons across the `(r, c)` grid, so:
- **Time Complexity:** `O(N²)`
- **Auxiliary Stack Space:** `O(N²)` total stack depth in this direct `(r, c)` recursive formulation (making iterative loops strictly better in practice for `O(N²)` sorts—whereas our goal here was mastering 2D recursion state!).

Next up in our sorting progression, we apply the **Divide & Conquer** mindset from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations) to arrays in [Lesson 1.5: Merge Sort Using Recursion](/notes/recursion-merge-sort-divide-and-conquer-in-place)—dropping sorting time from `O(N²)` down to **`O(N log N)`**!

---

## 06. Check Your Understanding

:::solution{title="Question 1: In BubbleSort.java, why do we start with r = arr.length - 1, whereas in SelectionSort.java we start with r = arr.length?"}
Because of what each pass compares!
- In **`bubble`**, when `c < r`, we access **`arr[c + 1]`**. If `r` started at `arr.length`, `c = arr.length - 1` would evaluate `arr[arr.length]` and throw `ArrayIndexOutOfBoundsException`! Starting `r` at `arr.length - 1` guarantees `c + 1 <= arr.length - 1`.
- In **`selection`**, when `c < r`, we only access **`arr[c]`** (and at `c == r`, we swap with `arr[r - 1]`). So starting `r = arr.length` scans indices `0 .. arr.length - 1` cleanly!
:::

:::solution{title="Question 2: How would you change SelectionSort.java to sort in DESCENDING order?"}
Flip a single comparison from `>` to `<` (or rename `max` to `extreme` / `min`)—Wait: if `selection` places the **minimum** element at `arr[r - 1]` on each pass (`if (arr[c] < arr[min])`), then the smallest elements fill the right end from index `n - 1` down to `0`, sorting the entire array in **descending** order!
:::

---

## 07. Practice Action Plan Before the Next Lesson

- [ ] Trace **`triangle2(3, 0)`** in your IDE debugger and watch the Call Stack build down to `(0, 0)` before printing a single character on the console.
- [ ] Run **`bubble({4, 3, 2, 1}, 3, 0)`** on pen and paper and verify why each `r` locks the next largest element into `arr[r]`.
- [ ] Write **`selection(arr, arr.length, 0, 0)`** from scratch without looking—making sure you understand why `max` must be passed in the arguments rather than declared inside the method body.
