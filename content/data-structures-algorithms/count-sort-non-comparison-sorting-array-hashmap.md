---
title: "Count Sort Deep Dive: Non-Comparison Sorting in O(N + M) Using Frequency Arrays & HashMaps"
description: "Break past O(N log N) comparison sorting for small integer ranges: build Count Sort step-by-step using a frequency array countArray[max + 1] and a HashMap + [min..max] variant, walk through complete dry runs, analyze O(N + M) complexity, and weigh advantages vs. disadvantages (Radix Sort setup)."
subject: "data-structures-algorithms"
topic: "Count Sort"
published: true
publishDate: "2026-12-17"
updatedDate: "2026-12-17"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "sorting", "count-sort", "hashmap", "arrays", "time-complexity", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-05"
  moduleName: "Sorting"
  lesson: "5.5"
---

Every algorithm we covered earlier in Module 05 — Bubble Sort, Selection Sort, Insertion Sort — as well as Merge Sort and Quick Sort, are **comparison-based sorting algorithms**: they compare elements (`arr[a] < arr[b]`) to decide order, which hits an `O(N log N)` comparison barrier.

**Count Sort** is different: it is a **non-comparison sorting algorithm**. As the name suggests, you simply **count how many times each number appears**, and because array indices are *already* ordered (`0, 1, 2, ...`), emitting each index according to its count sorts the entire array without comparing a single pair of elements!

---

## 01. Interactive Solution Buildup: Deriving Count Sort Live

Suppose an interviewer asks: *"Sort `[3, 4, 1, 3, 2, 5, 2, 8]` faster than `O(N log N)`."* Here is how to build the algorithm step by step out loud:

1. **Step 1 — Guard Edge Cases First:**
   Before allocating any helper structure, check **`if (arr == null || arr.length <= 1) return;`**. An empty or `1`-element array is already sorted, and checking `arr == null` first avoids a `NullPointerException` on `arr.length` or `arr[0]`.
2. **Step 2 — Why Find `max` First (`max = 8`)?**
   We want to create a **frequency array** where **index = element value**. Since `8` is the largest value in `[3, 4, 1, 3, 2, 5, 2, 8]`, **every** other non-negative number in `arr` fits inside indices `0 .. max`!
3. **Step 3 — Why Size `max + 1` Instead of `max`?**
   Java arrays are `0`-indexed: an array of size `max` (`8`) only has indices `0 .. 7`, which would throw `ArrayIndexOutOfBoundsException` when accessing `countArray[8]`. Allocating **`new int[max + 1]`** guarantees index `max` exists!
4. **Step 4 — Tally Frequencies (`O(N)`):**
   Scan `for (int num : arr) countArray[num]++;`. Every element increments its matching bucket in `O(1)`.
5. **Step 5 — Rewrite `arr` in Sorted Order Using a Write Cursor (`index = 0`):**
   Walk `i` from `0` up to `max`. Whenever `countArray[i] > 0`, loop `while (countArray[i] > 0)`, write `arr[index] = i; index++;`, and decrement `countArray[i]--`. Because `i` increases monotonically (`0, 1, 2, ...`), `arr` is filled in sorted order!

---

## 02. Interactive Dry Run on `[3, 4, 1, 3, 2, 5, 2, 8]` (`N = 8`)

Watch every state transition step by step:

1. **Find `max`:** Scanning `arr` gives **`max = 8`**.
2. **Create `countArray[8 + 1]` (size `9`, initialized to all `0`s):**
   `[0, 0, 0, 0, 0, 0, 0, 0, 0]`
3. **Tally each element in `arr`:**
   - `3` → `countArray[3]` becomes `1`
   - `4` → `countArray[4]` becomes `1`
   - `1` → `countArray[1]` becomes `1`
   - `3` → `countArray[3]` becomes **`2`**
   - `2` → `countArray[2]` becomes `1`
   - `5` → `countArray[5]` becomes `1`
   - `2` → `countArray[2]` becomes **`2`**
   - `8` → `countArray[8]` becomes `1`
   - Final `countArray`: `[0, 1, 2, 2, 1, 1, 0, 0, 1]`
4. **Rebuild `arr` from `i = 0` to `8` (`index = 0`):**
   - `i = 0`: count `0` → skip
   - `i = 1`: count `1` → write `1` at `arr[0]` (`index = 1`)
   - `i = 2`: count `2` → write `2, 2` at `arr[1], arr[2]` (`index = 3`)
   - `i = 3`: count `2` → write `3, 3` at `arr[3], arr[4]` (`index = 5`)
   - `i = 4`: count `1` → write `4` at `arr[5]` (`index = 6`)
   - `i = 5`: count `1` → write `5` at `arr[6]` (`index = 7`)
   - `i = 6, 7`: count `0` → skip
   - `i = 8`: count `1` → write `8` at `arr[7]` (`index = 8`)
5. **Final `arr`:** **`[1, 2, 2, 3, 3, 4, 5, 8]`**.

![Count Sort Frequency Array on 3, 4, 1, 3, 2, 5, 2, 8](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.5_count-sort-frequency-array.svg)

---

## 03. Approach 2: Count Sort with `HashMap` + `[min .. max]`

What if we store frequencies in a **`HashMap<Integer, Integer>`** instead of `int[] countArray`?
- **Problem:** Unlike array indices (`0 .. max`), **keys inside a `HashMap` are NOT stored in sorted order!**
- **Solution:** Compute both **`min`** and **`max`** (`Arrays.stream(arr).min()` and `.max()`), populate `countMap.put(num, countMap.getOrDefault(num, 0) + 1)`, and then loop **`i` from `min` to `max`**:
  - Ask `int count = countMap.getOrDefault(i, 0);`.
  - Write `i` into `arr` `count` times!

*(Bonus: scanning `[min .. max]` naturally supports negative integers too, unlike raw `countArray[num]` without an offset! Alternatively, a `TreeMap` maintains sorted keys directly at `O(log K)` per operation, though the plain `countArray` remains the fastest and simplest option for small non-negative integers.)*

![Count Sort Using HashMap and min to max Range Walk](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.5_count-sort-hashmap-min-max.svg)

### Dry Run of `countSortHash` on `[6, 3, 10, 9, 2, 4, 9, 7]`
1. `min = 2`, `max = 10`.
2. `countMap` = `{ 6→1, 3→1, 10→1, 9→2, 2→1, 4→1, 7→1 }`.
3. Loop `i = 2 .. 10`:
   - `2 (1×)`, `3 (1×)`, `4 (1×)`, `5 (0× skip)`, `6 (1×)`, `7 (1×)`, `8 (0× skip)`, `9 (2×)`, `10 (1×)`.
4. Sorted result: **`[2, 3, 4, 6, 7, 9, 9, 10]`**.

---

## 04. Complete Java Implementation (`CountSort.java`)

```java
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

public class CountSort {

    public static void countSort(int[] arr) {
        if (arr == null || arr.length <= 1) {
            return;
        }

        // 1. Find maximum value to size the frequency array
        int max = arr[0];
        for (int num : arr) {
            if (num > max) {
                max = num;
            }
        }

        // 2. Count frequencies (size max + 1 so index max is valid)
        int[] countArray = new int[max + 1];
        for (int num : arr) {
            countArray[num]++;
        }

        // 3. Overwrite original array in sorted index order
        int index = 0;
        for (int i = 0; i <= max; i++) {
            while (countArray[i] > 0) {
                arr[index] = i;
                index++;
                countArray[i]--;
            }
        }
    }

    public static void countSortHash(int[] arr) {
        if (arr == null || arr.length <= 1) {
            return;
        }

        int max = Arrays.stream(arr).max().getAsInt();
        int min = Arrays.stream(arr).min().getAsInt();

        Map<Integer, Integer> countMap = new HashMap<>();
        for (int num : arr) {
            countMap.put(num, countMap.getOrDefault(num, 0) + 1);
        }

        int index = 0;
        for (int i = min; i <= max; i++) {
            int count = countMap.getOrDefault(i, 0);
            for (int j = 0; j < count; j++) {
                arr[index] = i;
                index++;
            }
        }
    }

    public static void main(String[] args) {
        int[] arr1 = {6, 3, 10, 9, 2, 4, 9, 7};
        countSort(arr1);
        System.out.println("Array Count Sort:   " + Arrays.toString(arr1)); // [2, 3, 4, 6, 7, 9, 9, 10]

        int[] arr2 = {6, 3, 10, 9, 2, 4, 9, 7};
        countSortHash(arr2);
        System.out.println("HashMap Count Sort: " + Arrays.toString(arr2)); // [2, 3, 4, 6, 7, 9, 9, 10]
    }
}
```

---

## 05. Complexity, Advantages & Disadvantages

Let **`N`** = number of elements in `arr`, and **`M`** = largest value `max` (or range size `max - min + 1`):

- **Time Complexity: `O(N + M)`**
  - Finding `max` + filling `countArray`: `O(N)`
  - Scanning `0 .. max` + writing back `N` elements total across the inner `while` loop: `O(N + M)`
- **Space Complexity:**
  - **`O(M)`** when overwriting `arr` in place (just the `countArray` / `HashMap`).
  - **`O(N + M)`** if returning a brand-new sorted output array.

![Count Sort Tradeoffs: Advantages vs Disadvantages](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.5_count-sort-tradeoffs.svg)

| Dimension | Count Sort Details |
| :--- | :--- |
| **Advantage: Speed** | Faster than `O(N log N)` comparison sorts whenever `M` is small |
| **Advantage: Stability** | Can be implemented **stably** (using cumulative prefix sums / right-to-left placement) |
| **Disadvantage: Huge Keys** | Fails on large integers (e.g., `max = 10⁹` allocates 4 GB!) → solved by **Radix Sort** next |
| **Disadvantage: Decimals** | Doesn't map floating-point values directly to integer array indices |
| **Disadvantage: Not In-Place** | Requires `O(M)` auxiliary memory (`countArray` or `HashMap`) |

---

## 06. Check Your Understanding

1. **Why is the inner loop `while (countArray[i] > 0)` NOT `O(N × M)` overall?**

:::solution{title="Click to reveal answer"}
Because across **every** `i` from `0` to `max`, the total sum of all counts equals `N` (the length of the input array)! Each element is written back **once**, so the outer `for (i = 0..max)` and inner `while` execute `M + N` total steps → **`O(N + M)`**, not `O(N × M)`.
:::

2. **What happens if you pass `[1, 1000000000]` (`N = 2`, `max = 10⁹`) to `countSort(arr)`?**

:::solution{title="Click to reveal answer"}
`new int[1000000001]` tries to allocate ~4 GB of Heap memory just to sort 2 numbers, throwing `OutOfMemoryError`! Even `countSortHash` would loop `i = 1 .. 10⁹` (`10⁹` iterations). That exact bottleneck motivates **Radix Sort** (sorting digit-by-digit using Count Sort with range `0..9`).
:::

3. **Why does basic `countSort(int[] arr)` fail on negative integers like `[-3, 5, -1]` while `countSortHash` handles them?**

:::solution{title="Click to reveal answer"}
`countArray[num]` directly uses `num` as a Java array index, so `-3` throws `ArrayIndexOutOfBoundsException`. In `countSortHash`, `min` is `-3` and `HashMap` accepts negative keys without crashing — or in an array implementation, you can shift indices by `-min` (`countArray[num - min]`, size `max - min + 1`).
:::

---

## 07. Practice Action Plan

1. Implement `CountSort.java` (both `countSort` and `countSortHash`) and dry-run `[3, 4, 1, 3, 2, 5, 2, 8]` on paper.
2. **Challenge upgrade:** Modify `countSort` so it supports negative numbers (e.g., `[-5, -1, 0, 3, -5]`) using `shift = -min` and `countArray[max - min + 1]` without needing a `HashMap`.
3. Get ready for **Radix Sort**, which applies Count Sort one digit at a time (`M = 10`) to handle huge integers efficiently!
