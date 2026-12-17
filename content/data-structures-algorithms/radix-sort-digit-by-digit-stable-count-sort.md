---
title: "Radix Sort Deep Dive: Digit-by-Digit Counting, Prefix Sums, Stability & O(d · (N + B)) Analysis"
description: "Fix Count Sort's large-integer memory bottleneck: build Radix Sort step-by-step from LSD to MSD, extract any digit via (arr[i] / exp) % 10, derive cumulative prefix sums & reverse placement for stability, dry-run [29, 83, 471, 36, 91, 8], and analyze O(d · (N + B)) tradeoffs."
subject: "data-structures-algorithms"
topic: "Radix Sort"
published: true
publishDate: "2026-12-17"
updatedDate: "2026-12-17"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "sorting", "radix-sort", "count-sort", "arrays", "time-complexity", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-05"
  moduleName: "Sorting"
  lesson: "5.6"
---

In [Lesson 5.5](/notes/count-sort-non-comparison-sorting-array-hashmap), Count Sort sorted small integers in `O(N + M)` without comparisons — **until `max` grew large**, turning `new int[max + 1]` into an `OutOfMemoryError`.

**Radix Sort** solves Count Sort's biggest flaw with one brilliant shift: instead of counting by the *entire* number (`0 .. max`), we sort **digit by digit** using base-10 place values (`1s → 10s → 100s → ...`). Because any single decimal digit only ever falls between **`0` and `9`**, Count Sort's bucket array never exceeds **size `10`** — even when sorting numbers in the millions or billions!

---

## 01. Interactive Solution Buildup: Deriving Radix Sort Live

Walk through the 5 exact steps an interviewer expects when building Radix Sort from Count Sort:

1. **Step 1 — Spot Why Raw Count Sort Breaks & Shrink the Range (`B = 10`):**
   If `arr = [29, 83, 471, 36, 91, 8]`, `max = 471` forces `countArray[472]`. What if `arr` contains `10⁹`? Instead, extract one base-10 digit at a time. Each digit is `0..9`, so `new int[10]` always suffices!
2. **Step 2 — Which Direction Should Digits Run (`1s → 10s → 100s`)?**
   Start from the **least significant digit** (`exp = 1`, ones place) and multiply **`exp *= 10`** until `max` runs out of digits (**`max / exp > 0`**). When `max = 471`:
   - `exp = 1`: `471 / 1 = 471 > 0` ✓ (ones place)
   - `exp = 10`: `471 / 10 = 47 > 0` ✓ (tens place)
   - `exp = 100`: `471 / 100 = 4 > 0` ✓ (hundreds place)
   - `exp = 1000`: `471 / 1000 = 0` → stops after `d = 3` passes!
3. **Step 3 — Extract Any Digit Cleanly (`(arr[i] / exp) % 10`):**
   To read the tens digit (`exp = 10`) of `471`:
   - Divide by `exp` to chop off digits to the right: `471 / 10 = 47`.
   - Take `% 10` to isolate the rightmost digit: `47 % 10 = 7`!
   - And for `8` when `exp = 10`: `(8 / 10) % 10 = 0 % 10 = 0` (implicitly zero-padded as `008`!).
4. **Step 4 — Why Raw `count[i]--` Loops Break Radix Sort (And How Prefix Sums Fix It):**
   In Lesson 5.5, we just emitted index `i` itself (`arr[index++] = i`). **In Radix Sort, we CANNOT emit digit `7` — we must place the original number `471`!**
   By converting `count[0..9]` into **cumulative prefix sums** (`count[i] += count[i - 1]`), `count[d]` now tells us the **exact 1-based ending slot** in `output[n]` for elements whose current digit is `d`!
5. **Step 5 — Why Must We Iterate Backwards (`i = n - 1` down to `0`)?**
   Suppose Pass 1 ordered `[471, 91]` before `29`. If two numbers tie on a later digit (e.g., `8` and `29` both have hundreds digit `0`), **Stability** requires keeping their relative order from previous passes (`8` stays before `29`!).
   Because `count[d]` points to the **end** of digit `d`'s bucket and decrements (`count[d]--`) each time we write into `output[count[d] - 1]`, scanning `arr` **from right to left (`n - 1` down to `0`)** drops later elements into higher indices and earlier elements into lower indices — keeping Radix Sort **100% stable**!

---

## 02. Interactive Dry Run on `[29, 83, 471, 36, 91, 8]`

First find **`max = 471`** (`3` digits → `exp = 1, 10, 100`).

### Pass 1: Ones Place (`exp = 1`)

Digits `(arr[i] / 1) % 10`: `29→9`, `83→3`, `471→1`, `36→6`, `91→1`, `8→8`.

1. **Raw frequency `count[0..9]`:** `[0, 2, 0, 1, 0, 0, 1, 0, 1, 1]`
2. **Cumulative prefix sum `count[i] += count[i - 1]`:** `[0, 2, 2, 3, 3, 3, 4, 4, 5, 6]`
3. **Place elements right-to-left (`i = 5` down to `0`):**
   - `i = 5` (`8`, digit `8`): `count[8] = 5` → `output[4] = 8`, `count[8]` becomes `4`
   - `i = 4` (`91`, digit `1`): `count[1] = 2` → `output[1] = 91`, `count[1]` becomes `1`
   - `i = 3` (`36`, digit `6`): `count[6] = 4` → `output[3] = 36`, `count[6]` becomes `3`
   - `i = 2` (`471`, digit `1`): `count[1] = 1` → `output[0] = 471`, `count[1]` becomes `0` *(notice `471` stays before `91`!)*
   - `i = 1` (`83`, digit `3`): `count[3] = 3` → `output[2] = 83`, `count[3]` becomes `2`
   - `i = 0` (`29`, digit `9`): `count[9] = 6` → `output[5] = 29`, `count[9]` becomes `5`
4. **After Pass 1 (`exp = 1`):** **`[471, 91, 83, 36, 8, 29]`**

![Cumulative Prefix Sums and Reverse Placement for Stability](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.6_radix-prefix-sum-stability.svg)

### Pass 2: Tens Place (`exp = 10`) on `[471, 91, 83, 36, 8, 29]`

Digits `(arr[i] / 10) % 10`: `471→7`, `91→9`, `83→8`, `36→3`, `8→0`, `29→2`.
- Prefix sums `count[0..9]`: `[1, 1, 2, 3, 3, 3, 3, 4, 5, 6]`.
- Reverse placement checks `8` (`0→idx 0`), `29` (`2→idx 1`), `36` (`3→idx 2`), `471` (`7→idx 3`), `83` (`8→idx 4`), `91` (`9→idx 5`).
- **After Pass 2 (`exp = 10`):** **`[8, 29, 36, 471, 83, 91]`**

### Pass 3: Hundreds Place (`exp = 100`) on `[8, 29, 36, 471, 83, 91]`

Digits `(arr[i] / 100) % 10`: `8→0`, `29→0`, `36→0`, `471→4`, `83→0`, `91→0`.
- Prefix sums place all five `0`-hundreds items in indices `0..4` **preserving their already-sorted tens/ones order** (`8, 29, 36, 83, 91`), and place `471` (`digit 4`) at index `5`.
- **After Pass 3 (`exp = 100`):** **`[8, 29, 36, 83, 91, 471]`** — completely sorted!
- Next iteration `exp = 1000`: `max / exp = 471 / 1000 = 0` → loop terminates.

![Radix Sort Digit-by-Digit Passes on 29, 83, 471, 36, 91, 8](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.6_radix-digit-by-digit-passes.svg)

---

## 03. Complete Java Implementation (`RadixSort.java`)

```java
import java.util.Arrays;

public class RadixSort {

    public static void radixSort(int[] arr) {
        if (arr == null || arr.length <= 1) {
            return;
        }

        int max = Arrays.stream(arr).max().getAsInt();

        // Run stable Count Sort for every digit place: 1s, 10s, 100s, ...
        for (int exp = 1; max / exp > 0; exp *= 10) {
            countSort(arr, exp);
        }
    }

    private static void countSort(int[] arr, int exp) {
        int n = arr.length;
        int[] output = new int[n];
        int[] count = new int[10]; // Base 10 digits: 0 .. 9

        // 1. Frequency of each digit at place 'exp'
        for (int i = 0; i < n; i++) {
            count[(arr[i] / exp) % 10]++;
        }

        // 2. Cumulative prefix sums -> ending 1-based position in output[]
        for (int i = 1; i < 10; i++) {
            count[i] += count[i - 1];
        }

        // 3. Build output[] right-to-left to preserve stability
        for (int i = n - 1; i >= 0; i--) {
            int digit = (arr[i] / exp) % 10;
            output[count[digit] - 1] = arr[i];
            count[digit]--;
        }

        // 4. Copy sorted pass back into original array
        System.arraycopy(output, 0, arr, 0, n);
    }

    public static void main(String[] args) {
        int[] arr = {29, 83, 471, 36, 91, 8};
        radixSort(arr);
        System.out.println(Arrays.toString(arr)); // [8, 29, 36, 83, 91, 471]
    }
}
```

---

## 04. Complexity & Practical Tradeoffs

Let **`N`** = array length, **`B = 10`** = base (number of digit buckets `0..9`), and **`d`** = number of digits in `max`:

- **Time Complexity:** **`O(d · (N + B))`**
  - Each `countSort(arr, exp)` pass scans `N` elements twice plus `B = 10` buckets → `O(N + B)`.
  - There are `d` passes (`d = ⌊log₁₀(max)⌋ + 1`).
  - When `d` is bounded by a small constant (e.g., 32-bit integers where `d ≤ 10`), Radix Sort beats `O(N log N)` comparison sorts on large datasets!
- **Space Complexity:** **`O(N + B)`** for `output[N]` and `count[10]`.

![Radix Sort Complexity and Practical Tradeoffs](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.6_radix-complexity-and-tradeoffs.svg)

> **When to Avoid Radix Sort:**
> - **Small arrays (`N` is tiny):** Higher constant overhead than Insertion Sort or Quick Sort.
> - **Unbounded / huge digit lengths or floats:** Complexity scales linearly with `d`, and sorting negative integers or floating-point numbers requires sign/offset preprocessing.

---

## 05. Check Your Understanding

1. **In `countSort(arr, exp)`, what breaks if you loop forward (`for (int i = 0; i < n; i++)`) instead of backward (`i = n - 1` down to `0`) when building `output[]`?**

:::solution{title="Click to reveal answer"}
Walking forward **reverses the relative order** of elements that share the same digit! Because `count[digit]` holds the *ending* index of that bucket and decrements (`count[digit]--`) on each write, the first element visited lands at the **back** of the bucket and the last lands at the **front**. On Pass 2 (`exp = 10`), ties on the tens digit (like `83` vs `85`) would flip out of the ones-digit order established in Pass 1, breaking the sort!
:::

2. **What happens if `arr` contains an element `>= 10⁹` (`1,000,000,000`) inside `for (int exp = 1; max / exp > 0; exp *= 10)` using 32-bit Java `int`?**

:::solution{title="Click to reveal answer"}
On `exp = 1,000,000,000`, multiplying `exp *= 10` overflows 32-bit signed `int` (`2,147,483,647`), wrapping `exp` negative (`1410065408` → negative)! Using `long exp = 1` prevents `exp *= 10` from overflowing when `max` approaches `Integer.MAX_VALUE`.
:::

3. **Why does `(arr[i] / exp) % 10` handle shorter numbers like `8` alongside 3-digit numbers like `471` without any special `if` check?**

:::solution{title="Click to reveal answer"}
Java integer division truncates toward zero: when `exp = 10` or `exp = 100`, `8 / 10 == 0` and `0 % 10 == 0`. So shorter numbers automatically behave as if left-padded with leading zeros (`008`)!
:::

---

## 06. Practice Action Plan

1. Implement `RadixSort.java` and print `count[]` (both raw and cumulative) plus `output[]` at each `exp` pass on `[29, 83, 471, 36, 91, 8]` to see stability in action.
2. Upgrade `exp` to `long exp = 1` and test an edge array containing `Integer.MAX_VALUE` (`2147483647`) to confirm no `exp *= 10` overflow occurs.
3. Review all 6 sorting paradigms in **Module 05 (`Sorting`)** (`Cyclic`, `Bubble`, `Selection`, `Insertion`, `Count`, `Radix`) alongside `Merge Sort` & `Quick Sort` in Module 01 so you can justify the exact algorithm for any constraint in interviews!
