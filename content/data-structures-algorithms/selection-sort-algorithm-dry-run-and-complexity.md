---
title: "Selection Sort Deep Dive: Intuition, Max-Index Swapping, Complexity & Unstability"
description: "Master Selection Sort from first principles: selecting the maximum (or minimum) element and placing it at its correct index in N - 1 swaps, full dry run on [4, 5, 1, 2, 3], modular getMaxIndex() Java code, O(N²) Best & Worst case proof, why it is unstable, and when it outperforms Bubble Sort."
subject: "data-structures-algorithms"
topic: "Selection Sort"
published: true
publishDate: "2026-12-15"
updatedDate: "2026-12-15"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "sorting", "selection-sort", "arrays", "time-complexity", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-05"
  moduleName: "Sorting"
  lesson: "5.3"
---

In [Lesson 5.2](/notes/bubble-sort-algorithm-dry-run-and-stability), Bubble Sort pushed the largest element to the end using repeated adjacent swaps (`O(N²)` swaps in the worst case). **Selection Sort** takes a more direct route: as the name suggests, **select an element and put it directly at its correct index** with just **one swap per pass**.

---

## 01. The Intuition: Two Ways to Select & Place

Given an unsorted array, Selection Sort divides the array into an **unsorted region** and a growing **sorted region**. You can do this in either of two symmetric ways:

1. **Select Maximum & Place at the Back (used in code below):**
   - Scan the remaining unsorted prefix `[0 .. last]` (`last = arr.length - i - 1`), find the index of the **largest** element (`maxIndex`), and swap it with `last`.
2. **Select Minimum & Place at the Front:**
   - Scan `[i .. N - 1]`, find the index of the **smallest** element (`minIndex`), and swap it with `i`.

---

## 02. Step-by-Step Dry Run on `[4, 5, 1, 2, 3]`

Walk through max-selection on `arr = [4, 5, 1, 2, 3]` (`N = 5`):

1. **Pass `i = 0` (`last = 5 - 0 - 1 = 4`):**
   - Scan `[0 .. 4]`: maximum is **`5`** at `maxIndex = 1`.
   - Swap `arr[1]` and `arr[4]` → **`[4, 3, 1, 2 | 5]`**. (`5` is locked!)
2. **Pass `i = 1` (`last = 5 - 1 - 1 = 3`):**
   - Scan `[0 .. 3]`: maximum is **`4`** at `maxIndex = 0`.
   - Swap `arr[0]` and `arr[3]` → **`[2, 3, 1 | 4, 5]`**. (`4` is locked!)
3. **Pass `i = 2` (`last = 5 - 2 - 1 = 2`):**
   - Scan `[0 .. 2]`: maximum is **`3`** at `maxIndex = 1`.
   - Swap `arr[1]` and `arr[2]` → **`[2, 1 | 3, 4, 5]`**. (`3` is locked!)
4. **Pass `i = 3` (`last = 5 - 3 - 1 = 1`):**
   - Scan `[0 .. 1]`: maximum is **`2`** at `maxIndex = 0`.
   - Swap `arr[0]` and `arr[1]` → **`[1 | 2, 3, 4, 5]`**.
5. **Pass `i = 4` (`last = 0`):**
   - Only `1` element remains — already at its correct index! Sorted: **`[1, 2, 3, 4, 5]`**.

*(Just like Bubble Sort, once elements are locked in their final suffix, future passes ignore the sorted portion!)*

![Selection Sort Pass-by-Pass Trace](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.3_selection-sort-passes.svg)

---

## 03. Complexity Analysis: Best Case, Worst Case & Swaps

Look carefully at how many **comparisons** `getMaxIndex(arr, 0, last)` makes on an array of size `N`:
- Pass `0` (`last = N - 1`): checks `N - 1` pairs
- Pass `1` (`last = N - 2`): checks `N - 2` pairs
- ...
- Pass `N - 2` (`last = 1`): checks `1` pair
- Last element (`last = 0`): `0` comparisons

Summing the total comparisons:

```text
Total Comparisons = 0 + 1 + 2 + ... + (N - 1)
                  = N(N - 1) / 2
                  = (N² - N) / 2
```

Drop the constant `1 / 2` and the lower-order `-N` term → **`O(N²)`**.

### Key Difference vs. Bubble Sort

- **Best Case is STILL `O(N²)`!** Even if `[1, 2, 3, 4, 5]` is already sorted, Selection Sort has no `swapped` shortcut — it must still scan every unsorted element to verify which index holds the maximum.
- **Swaps = `O(N)` (`N - 1` writes):** Unlike Bubble Sort (which swaps up to `O(N²)` times), Selection Sort performs **only 1 swap per pass**. When writing to memory is expensive (e.g., EEPROM/Flash or large structs), Selection Sort minimizes writes.
- **Space Complexity = `O(1)`:** Sorts completely **in-place**.
- **Best Use Case:** Performs well on **small lists / arrays**.

![Selection Sort Complexity Breakdown](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.3_selection-sort-complexity.svg)

---

## 04. Stability: Why Selection Sort Is NOT Stable

Because Selection Sort performs **long-distance swaps**, it can jump an element right over an equal-valued element, destroying original relative order!

Trace min-selection on `[20(black), 20(red), 10]`:
- Pass `0` finds minimum `10` at index `2` and swaps it with index `0` (`20(black)`).
- Result: `[10, 20(red), 20(black)]`.
- Notice `20(black)` moved **after** `20(red)` — Selection Sort is **not stable**.

![Why Selection Sort Is Unstable](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.3_selection-sort-unstability.svg)

---

## 05. Complete Modular Java Implementation (`SelectionSort.java`)

```java
import java.util.Arrays;

public class SelectionSort {

    public static void selection(int[] arr) {
        for (int i = 0; i < arr.length; i++) {
            // Find the max item in the remaining unsorted array [0 .. last]
            int last = arr.length - i - 1;
            int maxIndex = getMaxIndex(arr, 0, last);
            swap(arr, maxIndex, last);
        }
    }

    private static int getMaxIndex(int[] arr, int start, int end) {
        int max = start;
        for (int i = start; i <= end; i++) {
            if (arr[max] < arr[i]) {
                max = i;
            }
        }
        return max;
    }

    private static void swap(int[] arr, int first, int second) {
        int temp = arr[first];
        arr[first] = arr[second];
        arr[second] = temp;
    }

    public static void main(String[] args) {
        int[] arr = {4, 5, 1, 2, 3};
        selection(arr);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 5]

        // Edge cases: negatives, single element, empty array
        int[] negatives = {-1, 7, -32, 89, 0};
        selection(negatives);
        System.out.println(Arrays.toString(negatives)); // [-32, -1, 0, 7, 89]
    }
}
```

---

## 06. Check Your Understanding

1. **Why is Selection Sort `O(N²)` even in the Best Case (when the input array is already sorted)?**

:::solution{title="Click to reveal answer"}
Because `getMaxIndex(arr, 0, last)` must scan every element in `[0 .. last]` to prove which element is the largest, regardless of whether the array is already sorted. When `arr` is sorted, `maxIndex` simply ends up equal to `last` on every pass, so it swaps `last` with itself and still runs `N(N - 1) / 2` comparisons.
:::

2. **Compare Bubble Sort vs. Selection Sort if swapping elements is very expensive (e.g., flash memory writes). Which is better?**

:::solution{title="Click to reveal answer"}
**Selection Sort!** Bubble Sort performs up to `N(N - 1) / 2` (`O(N²)`) swaps in the worst case, whereas Selection Sort performs at most **`N - 1` (`O(N)`) swaps** — strictly 1 swap per pass.
:::

3. **In `selection(int[] arr)`, what happens if `arr` is empty (`new int[]{}`)?**

:::solution{title="Click to reveal answer"}
The outer loop `for (int i = 0; i < arr.length; i++)` checks `0 < 0`, which is immediately `false`, so `getMaxIndex` and `swap` are never called and the method returns safely with zero errors.
:::

---

## 07. Practice Action Plan

1. Implement `SelectionSort.java` using separate `getMaxIndex` and `swap` helpers, then test all edge cases: sorted, reverse-sorted, duplicates, negatives, `1`-element, and empty `{}` arrays.
2. Rewrite `selection(int[] arr)` using **min-index selection** (find `getMinIndex(arr, i, arr.length - 1)` and swap with `i`) to confirm both versions behave identically.
3. Compare this iterative loop with the recursive `selection(arr, r, c, max)` implementation from [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort).
