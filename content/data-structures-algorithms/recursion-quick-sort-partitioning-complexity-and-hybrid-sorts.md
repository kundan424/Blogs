---
title: "Quick Sort Using Recursion: Pivot Partitioning, Complexity, Merge Sort Comparison & Hybrid Sorts"
slug: recursion-quick-sort-partitioning-complexity-and-hybrid-sorts
subject: data-structures-algorithms
abstract: Master Quick Sort with recursion—understanding what pivot partitioning achieves before how two-pointer violation swaps implement it, tracing low/high vs. s/e across [5, 4, 3, 2, 1] and already-sorted arrays, deriving O(N log N) best case vs. O(N²) worst case recurrences, comparing Quick Sort vs. Merge Sort across arrays, linked lists, and stability, and exploring TimSort & Java's Dual-Pivot Quicksort.
tags:
  - dsa
  - recursion
  - quick-sort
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
  lesson: "1.6"
---

# Quick Sort Using Recursion: Pivot Partitioning, Complexity, Merge Sort Comparison & Hybrid Sorts

In [Lesson 1.5](/notes/recursion-merge-sort-divide-and-conquer-in-place), we built Merge Sort (`O(N log N)` time) and noticed one remaining limitation: even the in-place index version still allocates a temporary `mix` array of size `O(N)` during merging, and still splits and merges every level even when the input array is **already sorted**.

**Quick Sort** solves both problems—sorting arrays completely in place (`O(1)` auxiliary heap space) and skipping unnecessary swaps on sorted inputs. Because interviews frequently test Quick Sort's algorithm, complexity edge cases, and comparison against Merge Sort, let us separate **what** Quick Sort does from **how** it does it first.

---

## 01. *What* Quick Sort Does (Before *How* It Does It)

Compare the invariant of every sorting algorithm we have studied so far:
- **Bubble Sort & Selection Sort ([Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort)):** After each pass, the **largest element** settles at the end.
- **Merge Sort ([Lesson 1.5](/notes/recursion-merge-sort-divide-and-conquer-in-place)):** Divides the array in half, sorts each half recursively, and merges them.
- **Quick Sort:** Picks a reference element called the **pivot** (note: this is just any chosen element, completely different from the peak/pivot in a rotated array). After one partition pass:
  1. **Every element smaller than `pivot`** sits on the **left** of `pivot`.
  2. **Every element greater than `pivot`** sits on the **right** of `pivot`.
  3. Therefore, **`pivot` itself is now in its exact final sorted position!**

For example, suppose `nums = [5, 4, 3, 2, 1]` and we pick `pivot = 4`. After partitioning around `4`, the array looks something like `[1, 3, 2, 4, 5]`. Notice `[1, 3, 2]` is not sorted yet—but **`4` is already in its exact final index**, every item on its left is `< 4`, and every item on its right is `> 4`!

Now recursion simply repeats the exact same job on the left partition (`[1, 3, 2]`) and the right partition (`[5]`—already 1 element, done!), modifying the **single shared Heap array** in place (`void` return type, just as in [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search)).

---

## 02. Interactive Solution Buildup: Deriving Quick Sort Step by Step

Instead of memorizing the finished loop, walk through the exact 6 decisions an interviewer expects to hear as you build `sort(nums, low, high)` from scratch:

1. **Step 1 — Define the Slice & Base Case (`low`, `high`):**
   We want to sort `nums` in place, so each recursive call receives the **closed window `[low .. high]`** (`0` to `arr.length - 1`).
   - *When is a window already sorted?* When it has `0` or `1` element: **`if (low >= high) return;`**.

2. **Step 2 — Freeze `(low, high)` and Create Local Pointers (`s`, `e`):**
   We need two scanning pointers starting at the left and right edges to fix out-of-place elements.
   - *Why not move `low` and `high` directly?* Because after partitioning, we still need the **original** `low` and `high` boundaries to recurse on the left half `[low .. e]` and right half `[s .. high]`! So we keep `(low, high)` frozen as arguments and initialize local `int s = low; int e = high;`.

3. **Step 3 — Pick `pivot` & Scan Violations with Strict `<` and `>`:**
   Pick the middle element `int m = s + (e - s) / 2; int pivot = nums[m];` (so already-sorted inputs split evenly in `O(N log N)` instead of `O(N²)`).
   - Advance `s++` while `nums[s] < pivot` (left side wants values `< pivot`; stop at the first `>= pivot` violation).
   - Retreat `e--` while `nums[e] > pivot` (right side wants values `> pivot`; stop at the first `<= pivot` violation).
   - *Why strict `<` and `>` instead of `<=` and `>=`?* First, because `pivot` sits inside `[low .. high]`, strict `<` / `>` guarantees `s` and `e` **stop on `pivot` itself** and never run out of array bounds (`ArrayIndexOutOfBoundsException`)! Second, on duplicate elements equal to `pivot`, stopping and swapping keeps partitions balanced (`N / 2`) rather than collapsing to `O(N²)`.

4. **Step 4 — Guard the Swap with `if (s <= e)` & Advance Past Swapped Elements:**
   Even inside `while (s <= e)`, the two inner loops (`s++` and `e--`) can push `s` past `e` (`s > e`) *before* the outer `while` re-evaluates!
   - Guarding with **`if (s <= e)`** ensures we never undo a valid crossing by swapping backward.
   - After swapping `nums[s] ↔ nums[e]`, advance **`s++; e--;`** — otherwise if both equal `pivot`, the next iteration would re-stop at the exact same `(s, e)` in an infinite loop!

5. **Step 5 — Recurse on `(low, e)` and `(s, high)` (Not `(low, m - 1)` and `(m + 1, high)`):**
   Because elements equal to or swapping past `m` can move the pivot *value* away from index `m`, `pivot` is not pinned to `m`. When `while (s <= e)` exits (`e < s`), `e` sits at the end of the `<= pivot` region and `s` sits at the start of the `>= pivot` region:
   - Left half: `sort(nums, low, e);`
   - Right half: `sort(nums, s, high);`

Now look at the complete code — every single line traces back to one of those 5 decisions:

```java title="QuickSort.java"
import java.util.Arrays;

public class QuickSort {
    public static void main(String[] args) {
        int[] arr = {5, 4, 3, 2, 1};
        sort(arr, 0, arr.length - 1);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 5]
    }

    static void sort(int[] nums, int low, int high) {
        if (low >= high) {
            return;
        }

        int s = low;
        int e = high;
        int m = s + (e - s) / 2;
        int pivot = nums[m];

        while (s <= e) {
            // Also a reason why if its already sorted it will not swap
            while (nums[s] < pivot) {
                s++;
            }
            while (nums[e] > pivot) {
                e--;
            }

            if (s <= e) {
                int temp = nums[s];
                nums[s] = nums[e];
                nums[e] = temp;
                s++;
                e--;
            }
        }

        // Now pivot is at the correct position; sort the two halves
        sort(nums, low, e);
        sort(nums, s, high);
    }
}
```

![Quick Sort Partitioning Two-Pointer Violation Swaps on [5, 4, 3, 2, 1]](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.6_quicksort-partition-dryrun.svg)

---

## 03. Interactive Dry Runs: State Transitions Step by Step

### Dry Run A: Reverse-Sorted `sort({5, 4, 3, 2, 1}, 0, 4)`

Watch every pointer transition from the root call down to the base cases:

| Call `(low, high)` | `m` / `pivot` | Inner Scan (`s` & `e` Stop) | `s <= e` Action | Array State After Step | Next `s, e` / Recursive Calls |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `(0, 4)` | `m=2` / **`3`** | `s=0` (`5>=3`), `e=4` (`1<=3`) | Swap `nums[0] ↔ nums[4]` (`5 ↔ 1`) | `[1, 4, 3, 2, 5]` | `s=1, e=3` |
| `(0, 4)` | `pivot=3` | `s=1` (`4>=3`), `e=3` (`2<=3`) | Swap `nums[1] ↔ nums[3]` (`4 ↔ 2`) | `[1, 2, 3, 4, 5]` | `s=2, e=2` |
| `(0, 4)` | `pivot=3` | `s=2` (`3>=3`), `e=2` (`3<=3`) | Self-swap `nums[2] ↔ nums[2]` | `[1, 2, 3, 4, 5]` | `s=3, e=1` → loop ends! Calls **`sort(0, 1)`** & **`sort(3, 4)`** |
| **`(0, 1)`** `[1, 2]` | `m=0` / **`1`** | `s=0` (`1>=1`), `e`: `1→0` (`1<=1`) | Self-swap `(0, 0)` | `[1, 2, 3, 4, 5]` | `s=1, e=-1` → `(0, -1)` & `(1, 1)` hit `low >= high`! |
| **`(3, 4)`** `[4, 5]` | `m=3` / **`4`** | `s=3` (`4>=4`), `e`: `4→3` (`4<=4`) | Self-swap `(3, 3)` | `[1, 2, 3, 4, 5]` | `s=4, e=2` → `(3, 2)` & `(4, 4)` hit `low >= high`! |

### Dry Run B: Already-Sorted `sort({1, 2, 3, 4, 5}, 0, 4)`

| Call `(low, high)` | `pivot` | Inner Scan (`s` & `e`) | Swap? | Next `s, e` & Subcalls |
| :--- | :--- | :--- | :--- | :--- |
| `(0, 4)` | `3` | `s` skips `1, 2` → stops at `2`; `e` skips `5, 4` → stops at `2` | Trivial `(2, 2)` | `s=3, e=1` → **`sort(0, 1)`**, **`sort(3, 4)`** |
| `(0, 1)` / `(3, 4)` | `1` / `4` | No out-of-order elements found | Zero data movement | Base cases return immediately! |

*(Out of `[1, 2, 4, 5]`, **zero elements are ever moved** on an already-sorted array!)*

### Dry Run C: Duplicates `sort({4, 1, 3, 4, 2}, 0, 4)` (Why Strict `<` / `>` Matters)

- **Root `(0, 4)`:** `m = 2 → pivot = 3`.
  1. `s=0` (`4>=3`), `e=4` (`2<=3`) → **Swap `4 ↔ 2`** → `[2, 1, 3, 4, 4]`, `s=1, e=3`.
  2. `s` skips `1` (`1 < 3`) and stops at `s=2` (`3`); `e` skips `4` (`4 > 3`) and stops at `e=2` (`3`) → self-swap `(2, 2)`, `s=3, e=1` → exits!
- **Left `(0, 1)` `[2, 1]`:** `m=0 → pivot=2` → `s=0, e=1` → **Swap `2 ↔ 1`** → `[1, 2, 3, 4, 4]`, `s=1, e=0` → base cases return.
- **Right `(3, 4)` `[4, 4]`:** `m=3 → pivot=4` → both `4`s fail `< 4` and `> 4` immediately → `s=3, e=3` swaps `(3, 3)` and advances `s=4, e=2` — **zero infinite loops** on duplicate pivots!
- Final array: **`[1, 2, 3, 4, 4]`**.

---

## 04. Pivot Selection, Recurrence Relations & Complexity Analysis

How should you pick `pivot`? Common choices are a **random element**, a **corner element** (first or last), or the **middle element** (`nums[mid]`). That choice determines the recurrence relation!

Suppose partitioning an array of size `N` leaves `k` elements on the left, `1` pivot element, and `N - k - 1` elements on the right. Because scanning `[low .. high]` with `s` and `e` touches each element once, partitioning takes `O(N)` work:

:::formula{title="Quick Sort General Recurrence"}
T(N) = T(k) + T(N - k - 1) + O(N)
:::

### Worst Case: `O(N²)`
- Happens when the chosen pivot is always the **smallest** or **largest** element (`k = 0`), leaving one partition empty (for example, always picking the last element on an already-sorted array!).
- The recurrence collapses to a **Linear Recurrence** ([Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations)):
  `T(N) = T(N - 1) + O(N)  ⇒  O(N²)`

### Best Case & Average Case: `O(N log N)`
- Happens when the pivot splits the array cleanly in half (`k = N / 2`, such as picking `mid` on sorted/balanced data):
  `T(N) = 2 · T(N / 2) + O(N)  ⇒  O(N log N)` (the exact same Divide & Conquer recurrence proved in [Lesson 1.5](/notes/recursion-merge-sort-divide-and-conquer-in-place)!).

### Space Complexity
- **Auxiliary Heap Space:** **`O(1)`** (no temporary `mix` array!).
- **Call Stack Space:** `O(log N)` in the best/average case, up to `O(N)` in the worst case.

---

## 05. Quick Sort vs. Merge Sort & Hybrid Production Sorts

![Quick Sort vs. Merge Sort & Hybrid Production Sorts](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.6_quicksort-vs-mergesort.svg)

| Dimension | Quick Sort | Merge Sort |
| :--- | :--- | :--- |
| **Time Complexity (Best / Avg / Worst)** | `O(N log N)` / `O(N log N)` / `O(N²)` | `O(N log N)` / `O(N log N)` / `O(N log N)` |
| **Extra Heap Space** | **`O(1)`** (truly in place) | `O(N)` (temporary `mix` array) |
| **Stability** | **Not stable** (swaps can reorder equal keys) | **Stable** (preserves relative order of equals) |
| **Best Data Structure** | **Arrays** (contiguous memory, fast in-place swaps) | **Linked Lists** (non-contiguous memory; no random indexing needed) |

### What Do Real Languages Use Under the Hood? (Hybrid Sorting)

Production standard libraries rarely rely on one pure algorithm—they combine algorithms into **Hybrid Sorts** to get the best of every case:
- **TimSort (Python's `sorted()` / `list.sort()` and Java's `Arrays.sort(Object[])`):** Combines **Merge Sort + Insertion Sort**, because Insertion Sort is extraordinarily fast on small or **partially sorted** runs, and Merge Sort scales cleanly (`O(N log N)`) while preserving stability.
- **Dual-Pivot Quicksort (Java's `Arrays.sort(int[])` by Vladimir Yaroslavskiy):** Uses two pivots for primitive arrays, switching to **Insertion Sort** on tiny subarrays and **Heap Sort** if recursion gets too deep—delivering faster-than-1-pivot `O(N log N)` performance!

---

## 06. Check Your Understanding

1. **Why does `sort(nums, low, high)` recurse on `(low, e)` and `(s, high)` instead of `(low, m - 1)` and `(m + 1, high)`?**

:::solution{title="Click to reveal answer"}
Because in Hoare-style two-pointer partitioning (`nums[mid]` chosen as pivot **value**), elements equal to or swapping past `m` mean `pivot` does **not** stay pinned at index `m`! Instead, when `while (s <= e)` finishes, `e` and `s` have crossed so that everything in `[low .. e]` is `<= pivot` and everything in `[s .. high]` is `>= pivot`. Using `(low, e)` and `(s, high)` guarantees both halves are strictly partitioned around `pivot`.
:::

2. **Why is Merge Sort preferred over Quick Sort when sorting a Linked List?**

:::solution{title="Click to reveal answer"}
Linked Lists store nodes in **non-contiguous memory** connected by `next` pointers—there is no `O(1)` random index access like `nums[mid]` or jumping backward with `e--`. Merge Sort only needs sequential pointer traversal and `O(1)` pointer relinking to split and merge linked nodes cleanly!
:::

---

## 07. Practice Action Plan Before the Next Lesson

- [ ] Step through **`QuickSort.sort({5, 4, 3, 2, 1}, 0, 4)`** in your IDE debugger and watch how `s` and `e` cross before recursing into `(low, e)` and `(s, high)`.
- [ ] Run **`sort({1, 2, 3, 4, 5}, 0, 4)`** and confirm why the `if (s <= e)` guard prevents needless swaps on already-sorted arrays.
- [ ] Practice explaining the **Quick Sort vs. Merge Sort** comparison table (extra space, stability, arrays vs. linked lists, and TimSort / Dual-Pivot Quicksort) out loud before moving into [Lesson 1.7: Recursion with Strings, Subsets & Subsequences](/notes/recursion-strings-subsets-and-subsequences)!
