---
title: "Bubble Sort Deep Dive: Intuition, Pass-by-Pass Dry Run, Early-Exit O(N) & Stability"
description: "Understand Bubble Sort (Sinking / Exchange Sort) from first principles: adjacent swaps, why the largest element sinks to the end every pass, shrinking inner bounds (N - i), O(N) best case via boolean swapped, O(N²) arithmetic proof, O(1) in-place space, and sorting stability."
subject: "data-structures-algorithms"
topic: "Bubble Sort"
published: true
publishDate: "2026-12-15"
updatedDate: "2026-12-15"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "sorting", "bubble-sort", "arrays", "time-complexity", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-05"
  moduleName: "Sorting"
  lesson: "5.2"
---

Why do we study sorting algorithms when Java already gives us `Arrays.sort()`? In coding interviews, interviewers rarely ask you to just call a built-in sort — they test whether you understand **how** sorting works internally, which sorting pattern fits a constraint, and how time, space, and stability trade off.

**Bubble Sort** (also known as **Sinking Sort** or **Exchange Sort**) is the simplest comparison-based sorting algorithm. Every sorting algorithm does something specific on each pass; Bubble Sort's rule is: **repeatedly compare adjacent elements and swap them if they are out of order**.

---

## 01. The Intuition: Why It's Called "Sinking Sort"

Suppose we want to sort `[3, 1, 5, 4, 2]` in **ascending** order (`1, 2, 3, 4, 5`).

Walk from left to right comparing adjacent pairs `(arr[j - 1], arr[j])`:
- If `arr[j] < arr[j - 1]`, **swap** them!
- Otherwise, leave them alone and move one step right.

Watch what happens on **Pass 1** (`[3, 1, 5, 4, 2]`):
1. Compare `3` and `1`: `1 < 3` → swap → **`[1, 3, 5, 4, 2]`**
2. Compare `3` and `5`: `5 > 3` → no swap → `[1, 3, 5, 4, 2]`
3. Compare `5` and `4`: `4 < 5` → swap → **`[1, 3, 4, 5, 2]`**
4. Compare `5` and `2`: `2 < 5` → swap → **`[1, 3, 4, 2, 5]`**

Look at the result after just 1 pass: **`5` (the largest element) has sunk all the way to the last index!**

- After **Pass 1 (`i = 0`)**: the **1st largest** element (`5`) is at `N - 1`.
- After **Pass 2 (`i = 1`)**: the **2nd largest** element (`4`) is at `N - 2`.
- After **Pass 3 (`i = 2`)**: the **3rd largest** element (`3`) is at `N - 3`.
- After **`N - 1` passes**: all `N - 1` largest elements are locked at the back, so the first element is automatically in place!

![Bubble Sort Pass-by-Pass Trace](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.2_bubble-sort-passes.svg)

---

## 02. Loop Bounds & Complete Dry Run

### Why Inner Loop `j` Shrinks (`j < arr.length - i`)

Because the last `i` elements are **already sorted** after `i` passes, comparing against them wastes work:
- **Outer loop (`i`):** counts the pass from `0` to `arr.length - 1` (at most `N - 1` passes actually swap).
- **Inner loop (`j`):** starts at `1` (so `j - 1` is `0`, never out of bounds!) and runs while `j < arr.length - i` (equivalently `j <= arr.length - i - 1`).

### Complete Dry Run on `[3, 1, 5, 4, 2]` (`N = 5`)

| Pass (`i`) | Inner Range (`j`) | Adjacent Comparisons & Swaps | Array After Pass |
| :--- | :--- | :--- | :--- |
| **`i = 0`** | `j = 1 .. 4` | `(3,1)→swap`, `(3,5)→ok`, `(5,4)→swap`, `(5,2)→swap` | `[1, 3, 4, 2, | 5]` |
| **`i = 1`** | `j = 1 .. 3` | `(1,3)→ok`, `(3,4)→ok`, `(4,2)→swap` | `[1, 3, 2, | 4, 5]` |
| **`i = 2`** | `j = 1 .. 2` | `(1,3)→ok`, `(3,2)→swap` | `[1, 2, | 3, 4, 5]` |
| **`i = 3`** | `j = 1 .. 1` | `(1,2)→ok` → **`swapped == false` → `break`!** | `[1, 2, 3, 4, 5]` |

---

## 03. The `boolean swapped` Optimization & Complexity Analysis

What happens if you pass an **already-sorted** array `[1, 2, 3, 4, 5]` to naive Bubble Sort? Without an early-exit check, it still runs all `N - 1` outer passes!

**Fix:** Initialize `boolean swapped = false;` at the start of every outer pass `i`. Set `swapped = true` whenever a swap happens. If a full pass completes with **`!swapped`**, **zero elements were out of order**, meaning the array is already sorted — `break` immediately!

![Bubble Sort Best Case O(N) vs Worst Case O(N²)](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.2_bubble-sort-complexity.svg)

### Time Complexity Proof

1. **Best Case (Already Sorted, e.g., `[1, 2, 3, 4, 5]`):**
   - Pass `i = 0` performs `N - 1` comparisons, makes `0` swaps (`swapped == false`), and breaks.
   - Total comparisons = `N - 1` → **`O(N)`**.
2. **Worst Case (Reverse Sorted, e.g., `[5, 4, 3, 2, 1]`):**
   - Pass `0` makes `N - 1` comparisons, Pass `1` makes `N - 2`, ..., Pass `N - 2` makes `1`.
   - Total = `(N - 1) + (N - 2) + ... + 1 = N(N - 1) / 2 = (N² - N) / 2`.
   - Ignoring constants and lower-order terms → **`O(N²)`**.

### Space Complexity: `O(1)` (In-Place)

Bubble Sort only uses loop counters (`i`, `j`), `swapped`, and one `temp` variable for swapping — **no auxiliary array copy** is created. Algorithms like this are called **In-Place Sorting Algorithms**.

---

## 04. Sorting Stability: Why `arr[j] < arr[j - 1]` Matters

An algorithm is **Stable** if, whenever two elements have the **same sorting key** (e.g., `20(black)` and `20(red)`), their **original relative order is preserved** in the sorted output.

Because Bubble Sort only swaps when `arr[j] < arr[j - 1]` (**strictly less than**, *not* `<=`), two equal elements never jump over each other — making Bubble Sort **Stable**.

![Stable vs Unstable Sorting](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.2_stable-vs-unstable-sort.svg)

---

## 05. Complete Java Implementation (`BubbleSort.java`)

```java
import java.util.Arrays;

public class BubbleSort {

    public static void bubble(int[] arr) {
        boolean swapped;

        // Run the steps N - 1 times
        for (int i = 0; i < arr.length; i++) {
            swapped = false;

            // For each pass, max item sinks to the last unsorted index (arr.length - i - 1)
            for (int j = 1; j < arr.length - i; j++) {
                if (arr[j] < arr[j - 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j - 1];
                    arr[j - 1] = temp;
                    swapped = true;
                }
            }

            // If no swaps occurred in this pass, the array is already sorted
            if (!swapped) {
                break;
            }
        }
    }

    public static void main(String[] args) {
        int[] arr = {3, 1, 5, 4, 2};
        bubble(arr);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 5]

        int[] negatives = {-1, 7, -32, 89, 0};
        bubble(negatives);
        System.out.println(Arrays.toString(negatives)); // [-32, -1, 0, 7, 89]
    }
}
```

---

## 06. Check Your Understanding

1. **What happens if you accidentally change `if (arr[j] < arr[j - 1])` to `if (arr[j] <= arr[j - 1])`?**

:::solution{title="Click to reveal answer"}
It still sorts values numerically, **but it breaks Stability** (equal elements like `20(black)` and `20(red)` would swap past each other) AND performs unnecessary swaps on duplicate elements, which can even prevent the `swapped` early-exit optimization from triggering on arrays with duplicates like `[1, 2, 2, 3]`!
:::

2. **Why does the inner loop start at `j = 1` instead of `j = 0`?**

:::solution{title="Click to reveal answer"}
Because we compare `arr[j]` with `arr[j - 1]`. Starting at `j = 0` would evaluate `arr[-1]` and throw `ArrayIndexOutOfBoundsException`. Starting at `j = 1` ensures the first comparison is `(arr[1], arr[0])`.
:::

3. **If `arr` has length `0` or `1` (empty or single element), does `bubble(arr)` crash?**

:::solution{title="Click to reveal answer"}
No! For `arr.length == 0`, the outer loop `i < 0` never runs. For `arr.length == 1`, `i = 0` enters, `j = 1 < 1` is false, `swapped` stays `false`, and `if (!swapped) break;` exits cleanly.
:::

---

## 07. Practice Action Plan

1. Implement `BubbleSort.java` from scratch and test it on: sorted (`[1, 2, 3, 4, 5]`), reverse-sorted (`[5, 4, 3, 2, 1]`), negative numbers (`[-1, 7, -32, 89, 0]`), and single-element (`[1]`) arrays.
2. Step through `bubble({3, 1, 5, 4, 2})` in your IDE debugger to watch `swapped` trigger `break` on pass `i = 3`.
3. Compare this iterative Bubble Sort with the recursive `(r, c)` version in [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort).
