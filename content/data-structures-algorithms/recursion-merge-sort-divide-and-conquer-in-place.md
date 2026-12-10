---
title: "Merge Sort Using Recursion: Array Copying vs. In-Place Index Merging & O(N log N) Analysis"
slug: recursion-merge-sort-divide-and-conquer-in-place
subject: data-structures-algorithms
abstract: Master Merge Sort with recursion from first principles—dividing arrays into halves, merging sorted halves with two pointers, tracing every split and merge on [5, 4, 3, 2, 1], deriving O(N log N) time and O(N) space complexity from the recursion tree and recurrence relation, and implementing in-place index-range merging without copyOfRange allocations.
tags:
  - dsa
  - recursion
  - merge-sort
  - divide-and-conquer
  - sorting
  - time-complexity
  - java
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 24m read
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
  lesson: "1.5"
---

# Merge Sort Using Recursion: Array Copying vs. In-Place Index Merging & `O(N log N)` Analysis

In [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort), we implemented Bubble Sort and Selection Sort recursively—both taking `O(N²)` time because every pass scans almost the entire remaining prefix.

Now we apply the **Divide and Conquer** recurrence mindset from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations) and the array-recursion mechanics from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search) to build **Merge Sort**—dropping sorting complexity from `O(N²)` down to **`O(N log N)`**!

---

## 01. The 3-Step Merge Sort Intuition

Suppose you are given an unsorted array like `[8, 3, 4, 12, 5, 6]`. How do you sort it using Divide and Conquer?

1. **Divide the array into two halves:** Split at `mid = arr.length / 2` (`[8, 3, 4]` and `[12, 5, 6]`).
2. **Get both parts sorted via recursion:** Trust recursion to sort the left half (`[3, 4, 8]`) and the right half (`[5, 6, 12]`).
3. **Merge the two sorted parts:** Combine the two sorted arrays into one sorted array (`[3, 4, 5, 6, 8, 12]`).

### How Merging Two Sorted Arrays Works (Two Pointers)

Assume recursion already handed you two sorted halves:
- `first = [3, 5, 9]` (pointer `i = 0`)
- `second = [4, 6, 8]` (pointer `j = 0`)

Create a new array `mix` of size `first.length + second.length` (pointer `k = 0`):
1. While `i < first.length && j < second.length`:
   - Compare `first[i]` and `second[j]`.
   - Copy the **smaller** element into `mix[k]` and advance its pointer (`i++` or `j++`) along with `k++`.
   - Trace: `3 < 4` → `mix[0] = 3` (`i=1`); `5 > 4` → `mix[1] = 4` (`j=1`); `5 < 6` → `mix[2] = 5` (`i=2`); `9 > 6` → `mix[3] = 6` (`j=2`); `9 > 8` → `mix[4] = 8` (`j=3`).
2. **One array runs out first!** Here `j == 3 == second.length`, so the main loop stops while `9` is still left in `first`.
3. Copy any remaining elements from `first` (with `while (i < first.length)`) and any remaining elements from `second` (with `while (j < second.length)`): `mix[5] = 9`. Only **one** of those two cleanup loops ever runs!

---

## 02. Approach 1: Returning a New Array (`Arrays.copyOfRange`)

In Approach 1, `mergeSort(int[] arr)` splits the array into two physical copies using `Arrays.copyOfRange(arr, from, to)` (`from` inclusive, `to` exclusive), recursively sorts each copy, and returns the merged `int[]`:

- **Base condition:** If `arr.length == 1`, an array of 1 element is already sorted—simply `return arr;`.
- **Important reference nuance (from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search)):** Because `Arrays.copyOfRange` and `merge` create **new array objects** on every call, the original `arr` inside `main()` is **NOT modified**! You must capture the returned sorted array (`arr = mergeSort(arr);` or `int[] ans = mergeSort(arr);`).

```java title="MergeSort.java"
import java.util.Arrays;

public class MergeSort {
    public static void main(String[] args) {
        int[] arr = {5, 4, 3, 2, 1};
        int[] sorted = mergeSort(arr);
        System.out.println("Original: " + Arrays.toString(arr));    // [5, 4, 3, 2, 1]
        System.out.println("Sorted:   " + Arrays.toString(sorted)); // [1, 2, 3, 4, 5]
    }

    static int[] mergeSort(int[] arr) {
        if (arr.length == 1) {
            return arr;
        }

        int mid = arr.length / 2;

        int[] left = mergeSort(Arrays.copyOfRange(arr, 0, mid));
        int[] right = mergeSort(Arrays.copyOfRange(arr, mid, arr.length));

        return merge(left, right);
    }

    private static int[] merge(int[] first, int[] second) {
        int[] mix = new int[first.length + second.length];

        int i = 0; // Pointer for first
        int j = 0; // Pointer for second
        int k = 0; // Pointer for mix

        while (i < first.length && j < second.length) {
            if (first[i] < second[j]) {
                mix[k] = first[i];
                i++;
            } else {
                mix[k] = second[j];
                j++;
            }
            k++;
        }

        // Copy whichever half still has remaining elements
        while (i < first.length) {
            mix[k] = first[i];
            i++;
            k++;
        }

        while (j < second.length) {
            mix[k] = second[j];
            j++;
            k++;
        }

        return mix;
    }
}
```

### Complete Dry Run on `[5, 4, 3, 2, 1]`

![Merge Sort Recursion Tree on [5, 4, 3, 2, 1] and O(N log N) Proof](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.5_merge-sort-tree-and-complexity.jpg)

Remember from [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations): the **entire `left` call completes** before `right` begins! Trace the exact execution order on `{5, 4, 3, 2, 1}`:

| Step | Active Frame | `mid` | Action / Sub-calls | Returned Array |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `mergeSort([5, 4, 3, 2, 1])` | `2` | Calls `left = mergeSort([5, 4])` first | Waits |
| **2** | `mergeSort([5, 4])` | `1` | Calls `left = mergeSort([5])` | Waits |
| **3** | `mergeSort([5])` | `—` | Base case `length == 1` | Returns **`[5]`** |
| **4** | `mergeSort([4])` (right of `[5, 4]`) | `—` | Base case `length == 1` | Returns **`[4]`** |
| **5** | `[5, 4]` resumes → `merge([5], [4])` | `—` | `4 < 5` → `[4, 5]` | Returns **`[4, 5]`** to root's `left` |
| **6** | Root calls `right = mergeSort([3, 2, 1])` | `1` | Calls `left = mergeSort([3])` | Base case returns **`[3]`** |
| **7** | `[3, 2, 1]` calls `right = mergeSort([2, 1])` | `1` | Splits `[2]` (`[2]`) and `[1]` (`[1]`) → `merge([2], [1])` | Returns **`[1, 2]`** |
| **8** | `[3, 2, 1]` resumes → `merge([3], [1, 2])` | `—` | `1 < 3`, `2 < 3`, remaining `3` | Returns **`[1, 2, 3]`** to root's `right` |
| **9** | Root resumes → `merge([4, 5], [1, 2, 3])` | `—` | `1, 2, 3` from `right`, then remaining `4, 5` from `left` | Returns **`[1, 2, 3, 4, 5]`** to `main()` |

---

## 03. Time & Space Complexity Proof (`O(N log N)` & `O(N)`)

### Method 1: Counting Work Per Level in the Recursion Tree

Look at the right panel of the diagram above:
- **At Level 0:** `1` merge over `N` total elements → **`N`** operations.
- **At Level 1:** `2` merges, each over `N / 2` elements → `2 × (N / 2)` = **`N`** operations.
- **At Level 2:** `4` merges, each over `N / 4` elements → `4 × (N / 4)` = **`N`** operations.
- ...
- **At Level `k` (the base cases):** Subarray size reaches `N / 2^k = 1`, which means `2^k = N` → **`k = log₂(N)` levels**.

Since **every level performs `O(N)` work** and there are **`log₂(N)` levels**:
- **Time Complexity (Best, Average, and Worst Case):** `O(N) × log₂(N)` = **`O(N log N)`**
- **Auxiliary Space Complexity:** **`O(N)`** (for the temporary `mix` arrays and copies along the active call path, plus `O(log N)` recursion stack depth).

### Method 2: Recurrence Relation (Akra–Bazzi Preview)

At each step on an array of size `N`, Merge Sort makes two recursive calls of size `N / 2` and performs at most `N - 1` comparisons during `merge`:

:::formula{title="Merge Sort Divide & Conquer Recurrence"}
T(N) = 2 · T(N / 2) + (N - 1)   ⇒   Θ(N log N)
:::

Using the Akra–Bazzi theorem (`a₁ = 2`, `b₁ = 1/2`, so `p = 1` because `2 · (1/2)^1 = 1`), integrating `(u - 1) / u²` from `1` to `N` produces `N · (log N + 1/N - 1)`, which simplifies directly to **`O(N log N)`**!

---

## 04. Approach 2: In-Place Index-Range Merge Sort (`mergeSortInPlace`)

In Approach 1, `Arrays.copyOfRange` allocated new array slices at every split. Can we avoid copying subarrays on every split and sort the **original array directly**?

Yes! Just like Binary Search in [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations) and [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search), pass **`s` (start)** and **`e` (end)** bounds over the single Heap array `arr`!

### Careful Half-Open Bounds: `[s, e)`

Notice how clean the math becomes when we use **half-open bounds** (`s` inclusive, `e` exclusive—starting with `mergeSortInPlace(arr, 0, arr.length)`):
- **Subarray length:** `e - s`
- **Base condition:** `if (e - s == 1) return;` (a slice of length `1` is already sorted)
- **Midpoint:** `int mid = (s + e) / 2;`
- **Left half `[s, mid)`:** `mergeSortInPlace(arr, s, mid);`
- **Right half `[mid, e)`:** `mergeSortInPlace(arr, mid, e);`
- **Merge in place:** `mergeInPlace(arr, s, mid, e)` merges `[s .. mid - 1]` (`i < m`) and `[mid .. e - 1]` (`j < e`) into `mix` of size `e - s`, and then copies `mix` back into the original array starting at offset `s`:
  ```java
  for (int l = 0; l < mix.length; l++) {
      arr[s + l] = mix[l];
  }
  ```

Why `arr[s + l]` instead of `arr[l]`? Because `mix` is `0`-indexed (`0 .. mix.length - 1`), whereas the slice being merged sits in `arr` starting at index **`s`**!

```java title="MergeSortInPlace.java"
import java.util.Arrays;

public class MergeSortInPlace {
    public static void main(String[] args) {
        int[] arr = {5, 4, 3, 2, 1};
        mergeSortInPlace(arr, 0, arr.length);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 5] (original array sorted!)
    }

    static void mergeSortInPlace(int[] arr, int s, int e) {
        if (e - s == 1) {
            return;
        }

        int mid = (s + e) / 2;

        mergeSortInPlace(arr, s, mid);
        mergeSortInPlace(arr, mid, e);

        mergeInPlace(arr, s, mid, e);
    }

    private static void mergeInPlace(int[] arr, int s, int m, int e) {
        int[] mix = new int[e - s];

        int i = s;
        int j = m;
        int k = 0;

        while (i < m && j < e) {
            if (arr[i] < arr[j]) {
                mix[k] = arr[i];
                i++;
            } else {
                mix[k] = arr[j];
                j++;
            }
            k++;
        }

        while (i < m) {
            mix[k] = arr[i];
            i++;
            k++;
        }

        while (j < e) {
            mix[k] = arr[j];
            j++;
            k++;
        }

        // Write merged slice back into arr starting at offset s
        for (int l = 0; l < mix.length; l++) {
            arr[s + l] = mix[l];
        }
    }
}
```

![In-Place Index-Range Merge Sort Mechanics](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.5_in-place-merge-indices.jpg)

### Complete Dry Run of `mergeSortInPlace({5, 4, 3, 2, 1}, 0, 5)`

| Step | Merge Call `(s, m, e)` | Left Slice `[s..m)` | Right Slice `[m..e)` | `mix` Created | `arr` After `arr[s + l] = mix[l]` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `(0, 1, 2)` | `[5]` | `[4]` | `[4, 5]` | `[`**`4, 5`**`, 3, 2, 1]` |
| **2** | `(3, 4, 5)` | `[2]` | `[1]` | `[1, 2]` | `[4, 5, 3, `**`1, 2`**`]` |
| **3** | `(2, 3, 5)` | `[3]` | `[1, 2]` | `[1, 2, 3]` | `[4, 5, `**`1, 2, 3`**`]` |
| **4** | `(0, 2, 5)` | `[4, 5]` | `[1, 2, 3]` | `[1, 2, 3, 4, 5]` | `[`**`1, 2, 3, 4, 5`**`]` |

---

## 05. Check Your Understanding & What Comes Next

:::solution{title="Question 1: Why does `mergeSortInPlace` have `if (e - s == 1) return;` instead of `if (s >= e) return;`?"}
Because `e` is **exclusive** (`[s, e)` starts at `[0, arr.length)`):
- When the slice holds 1 element (e.g., `[2, 3)`), `e - s == 3 - 2 == 1`!
- Using `mid = (s + e) / 2` on `[2, 3)` gives `mid = 2`, which would split into `[2, 2)` (empty!) and `[2, 3)` (infinite recursion!) if we did not stop at `e - s == 1`. Stopping at `e - s <= 1` (or `e - s == 1`) safely handles 1-element slices and avoids empty splits.
:::

:::solution{title="Question 2: What happens if you pass an empty array `{}` (`arr.length == 0`) to either `mergeSort` or `mergeSortInPlace`?"}
If `arr.length == 0`:
- `if (arr.length == 1)` is `false` (`0 != 1`), `mid = 0`, and `Arrays.copyOfRange(arr, 0, 0)` keeps recursing on `{}` forever until `StackOverflowError`!
- In `mergeSortInPlace`, `e - s == 0 != 1`, causing infinite recursion on `(0, 0)`!
Fix both cleanly by checking **`if (arr.length <= 1) return arr;`** and **`if (e - s <= 1) return;`**.
:::

**What Comes Next:** `mergeSortInPlace` eliminated split copies, yet `mergeInPlace` still allocates a temporary `mix` array (`O(N)` auxiliary space). Continue directly to [Lesson 1.6: Quick Sort Using Recursion](/notes/recursion-quick-sort-partitioning-complexity-and-hybrid-sorts) to achieve `O(1)` auxiliary heap space partitioning and compare Quick Sort vs. Merge Sort!

---

## 06. Practice Action Plan Before the Next Lesson

- [ ] Trace **`mergeSort({5, 4, 3, 2, 1})`** in your IDE debugger and watch why `arr` inside `main()` remains `[5, 4, 3, 2, 1]` while `sorted` becomes `[1, 2, 3, 4, 5]`.
- [ ] Trace **`mergeSortInPlace({5, 4, 3, 2, 1}, 0, 5)`** on pen and paper, writing out `s`, `m`, `e`, `mix`, and `arr[s + l] = mix[l]` at every merge step.
- [ ] Verify the level-by-level complexity tree for `N = 8` (`3` levels × `8` work = `24 ≈ 8 log₂ 8`) so the `O(N log N)` bound feels intuitive before we analyze **Quick Sort** next.
