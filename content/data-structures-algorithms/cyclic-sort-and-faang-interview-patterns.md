---
title: "Cyclic Sort Deep Dive: Sort in O(N) & Solve 6 Amazon, Google & Microsoft Questions (Including LeetCode Hard)"
description: "Master the Cyclic Sort pattern: whenever numbers fall in range [1..N] or [0..N], sort in-place in O(N) time and O(1) space—then solve Missing Number, Find All Missing, Find Duplicate, All Duplicates, Set Mismatch, and First Missing Positive (LC #41 Hard) with the same 6-line core."
subject: "data-structures-algorithms"
topic: "Cyclic Sort Pattern"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "sorting", "cyclic-sort", "arrays", "interview-questions", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-05"
  moduleName: "Sorting"
  lesson: "5.1"
---

Sorting algorithms like Bubble Sort, Selection Sort, and Insertion Sort take `O(N²)` time, while Merge Sort and Quick Sort take `O(N log N)`. So how can you sort an array in **`O(N)` linear time** and **`O(1)` extra space**?

Whenever a problem gives you **numbers in the range `1` to `N`** (or `0` to `N`) — or asks you to find missing/duplicate positive numbers starting from `1` — you have an instant pattern trigger:

> **Rule of Thumb:** When given numbers from range **`1` to `N`** (or `0` to `N`) → **Use Cyclic Sort**.

Once you master this **6-line core**, you will see that **Amazon**, **Google**, and **Microsoft** interview questions — including **`LeetCode #41 (First Missing Positive — Hard)`** — are minor variations of the exact same template.

---

## 01. The Intuition & Core Algorithm (`O(N)` Time, `O(1)` Space)

Suppose you are given an unsorted array of `N = 5` numbers from `1` to `5`:

```text
arr = [3, 5, 2, 1, 4]
idx =  0  1  2  3  4
```

In the sorted version `[1, 2, 3, 4, 5]`, notice where every element lives:
- `1` is at index `0` (`1 - 1`)
- `2` is at index `1` (`2 - 1`)
- `3` is at index `2` (`3 - 1`)
- In general, **`correctIndex = value - 1`** (because arrays are `0`-indexed while values start at `1`).

### The 3-Step Loop (`Check → Swap → Move`)

Start at `i = 0`:
1. Compute `correct = arr[i] - 1`.
2. **If `arr[i] != arr[correct]`:** swap `arr[i]` with `arr[correct]`. **Do NOT increment `i`** — the newly arrived element at index `i` might also be in the wrong place!
3. **Else (`arr[i] == arr[correct]`):** `arr[i]` is already at its home index (or is a duplicate of the value already there) → **advance `i++`**.

![Cyclic Sort Trace on 3, 5, 2, 1, 4](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.1_cyclic-sort-swap-dryrun.svg)

### Why Worst-Case Complexity Is Strictly `O(N)`

Even though `i` stays still during swaps, each swap places **at least one unique number** into its final resting index, and `N - 1` numbers placed correctly automatically forces the `N`-th number into its right spot:
- **Maximum swaps:** `N - 1`
- **Verification checks (`i++`):** `N`
- **Total worst-case operations:** `(N - 1) + N = 2N - 1` → **`O(N)` Time**, **`O(1)` Space**.

### Core Java Template (`CyclicSort.java`)

```java
import java.util.Arrays;

public class CyclicSort {

    public static void sort(int[] arr) {
        int i = 0;
        while (i < arr.length) {
            int correct = arr[i] - 1;
            if (arr[i] != arr[correct]) {
                swap(arr, i, correct);
            } else {
                i++;
            }
        }
    }

    private static void swap(int[] arr, int first, int second) {
        int temp = arr[first];
        arr[first] = arr[second];
        arr[second] = temp;
    }

    public static void main(String[] args) {
        int[] arr = {3, 5, 2, 1, 4};
        sort(arr);
        System.out.println(Arrays.toString(arr)); // [1, 2, 3, 4, 5]
    }
}
```

---

## 02. The Two Index-Mapping Rules (`[1..N]` vs. `[0..N]`)

Before solving any Cyclic Sort interview problem, check whether the input range starts at **`1`** or **`0`**:

![The Two Index-Mapping Rules for Cyclic Sort](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.1_0-to-n-vs-1-to-n-rules.svg)

---

## 03. Solving 6 FAANG Interview Questions with Cyclic Sort

### Problem 1: Missing Number (`LeetCode #268` — Amazon)

**Prompt:** Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is missing, in `O(N)` time and `O(1)` space.

**Dry Run on `[4, 0, 2, 1]` (`n = 4`):**
- Range is `[0..n]`, so **`correct = arr[i]`** (not `arr[i] - 1`).
- Value `4` (`== n`) has no index `4` in a length-`4` array → **ignore it** (`if (arr[i] < arr.length)`).
- After Cyclic Sort: `[0, 1, 2, 4]`.
- Scan `0..n-1`: index `3` holds `4 != 3` → return **`3`**.
- **Case 2:** If all indices `0..n-1` match (e.g., `[0, 1, 2, 3]`), then `n` itself is missing → return **`arr.length` (`4`)**.

```java
public int missingNumber(int[] arr) {
    int i = 0;
    while (i < arr.length) {
        int correct = arr[i];
        if (arr[i] < arr.length && arr[i] != arr[correct]) {
            swap(arr, i, correct);
        } else {
            i++;
        }
    }

    for (int index = 0; index < arr.length; index++) {
        if (arr[index] != index) {
            return index;
        }
    }

    return arr.length;
}
```

---

### Problem 2: Find All Numbers Disappeared in an Array (`LeetCode #448` — Google)

**Prompt:** Given an array `nums` of `n` integers where `nums[i]` is in `[1, n]`, return all integers in `[1, n]` that do not appear in `nums`.

**Dry Run on `[4, 3, 2, 7, 8, 2, 3, 1]`:**
- Range is `[1..n]`, so `correct = nums[i] - 1`.
- Because `nums[i] != nums[correct]` refuses to swap when a duplicate is already sitting at `correct`, duplicates are skipped automatically!
- After Cyclic Sort: `[1, 2, 3, 4, 3, 2, 7, 8]`.
- Scan indices `0..7`:
  - `idx = 4` holds `3 != 5` → missing **`5`**
  - `idx = 5` holds `2 != 6` → missing **`6`**
- Return `[5, 6]`.

```java
import java.util.ArrayList;
import java.util.List;

public List<Integer> findDisappearedNumbers(int[] nums) {
    int i = 0;
    while (i < nums.length) {
        int correct = nums[i] - 1;
        if (nums[i] != nums[correct]) {
            swap(nums, i, correct);
        } else {
            i++;
        }
    }

    List<Integer> ans = new ArrayList<>();
    for (int index = 0; index < nums.length; index++) {
        if (nums[index] != index + 1) {
            ans.add(index + 1);
        }
    }
    return ans;
}
```

---

### Problem 3: Find the Duplicate Number (`LeetCode #287` — Amazon & Microsoft)

**Prompt:** Given an array `nums` containing `n + 1` integers where each integer is in `[1, n]`, return the single repeated number.

**Key Insight:** During Cyclic Sort, if `arr[i] != i + 1` (the element is at the wrong index), there are only two possibilities:
1. `arr[i] != arr[correct]` → swap it to its correct home.
2. `arr[i] == arr[correct]` → its correct home *already* holds the same value! That means **`arr[i]` is the duplicate** — return `arr[i]` immediately.

```java
public int findDuplicate(int[] arr) {
    int i = 0;
    while (i < arr.length) {
        if (arr[i] != i + 1) {
            int correct = arr[i] - 1;
            if (arr[i] != arr[correct]) {
                swap(arr, i, correct);
            } else {
                return arr[i];
            }
        } else {
            i++;
        }
    }
    return -1;
}
```

---

### Problem 4: Find All Duplicates in an Array (`LeetCode #442` — Amazon & Microsoft)

**Prompt:** Given `nums` of length `n` with integers in `[1, n]` where each integer appears once or twice, return all integers that appear twice.

**Why Not Early-Return?** If you return on the first duplicate collision, you miss the remaining duplicates! Whenever a problem says **"Find ALL..."**, run the full Cyclic Sort first, then scan for every index where `arr[index] != index + 1` and collect **`arr[index]`** (the duplicate value sitting in the wrong slot).

```java
public List<Integer> findDuplicates(int[] arr) {
    int i = 0;
    while (i < arr.length) {
        int correct = arr[i] - 1;
        if (arr[i] != arr[correct]) {
            swap(arr, i, correct);
        } else {
            i++;
        }
    }

    List<Integer> ans = new ArrayList<>();
    for (int index = 0; index < arr.length; index++) {
        if (arr[index] != index + 1) {
            ans.add(arr[index]);
        }
    }
    return ans;
}
```

---

### Problem 5: Set Mismatch (`LeetCode #645`)

**Prompt:** A set `[1..n]` had one number duplicated and one number lost. Return `[duplicate, missing]`.

**Why It's Just Problems 1 + 3 Combined:**
After Cyclic Sort on `[1..n]`, every unique number is in its right spot except **one** index `index` where `arr[index] != index + 1`:
- **Duplicate number:** `arr[index]` (the extra value stuck in the wrong slot)
- **Missing number:** `index + 1` (the value that *should* have been in that slot)

```java
public int[] findErrorNums(int[] arr) {
    int i = 0;
    while (i < arr.length) {
        int correct = arr[i] - 1;
        if (arr[i] != arr[correct]) {
            swap(arr, i, correct);
        } else {
            i++;
        }
    }

    for (int index = 0; index < arr.length; index++) {
        if (arr[index] != index + 1) {
            return new int[] { arr[index], index + 1 };
        }
    }
    return new int[] { -1, -1 };
}
```

---

### Problem 6: First Missing Positive (`LeetCode #41` — Amazon **Hard**)

**Prompt:** Given an unsorted integer array `nums` (which can include negatives, `0`, and huge integers), return the smallest missing **positive** integer in `O(N)` time and `O(1)` space.

**Why This "Hard" Problem Is Literally Missing Number (`Problem 1`):**
You are checking for the smallest missing integer starting from **`1, 2, 3, ..., N`**. Any number `<= 0` or `> N` can never be the first missing positive in an array of size `N`!
So we simply ignore `arr[i] <= 0` and `arr[i] > arr.length`, run Cyclic Sort for `[1..N]`, and return the first `index + 1` where `arr[index] != index + 1` (or `arr.length + 1` if `1..N` are all present).

![First Missing Positive LC 41 Trace](/images/content/data-structures-algorithms/sorting/data-structures-algorithms_sorting_mod-05_lesson-5.1_first-missing-positive-hard.svg)

```java
public int firstMissingPositive(int[] arr) {
    int i = 0;
    while (i < arr.length) {
        int correct = arr[i] - 1;
        if (arr[i] > 0 && arr[i] <= arr.length && arr[i] != arr[correct]) {
            swap(arr, i, correct);
        } else {
            i++;
        }
    }

    for (int index = 0; index < arr.length; index++) {
        if (arr[index] != index + 1) {
            return index + 1;
        }
    }

    return arr.length + 1;
}
```

---

## 04. Master Cheat Sheet: All 6 Problems Side by Side

| Problem | Range | Ignore Condition | `correct` | What to Return on Mismatch | Fallback |
|---|---|---|---|---|---|
| **Cyclic Sort** | `[1..N]` | — | `arr[i] - 1` | — | Sorted array |
| **LC #268 Missing Number** | `[0..N]` | `arr[i] == N` | `arr[i]` | `index` | `arr.length` |
| **LC #448 All Missing** | `[1..N]` | — | `arr[i] - 1` | `ans.add(index + 1)` | `ans` |
| **LC #287 Find Duplicate** | `[1..N]` | — | `arr[i] - 1` | `arr[i]` on swap collision | `-1` |
| **LC #442 All Duplicates** | `[1..N]` | — | `arr[i] - 1` | `ans.add(arr[index])` | `ans` |
| **LC #645 Set Mismatch** | `[1..N]` | — | `arr[i] - 1` | `{ arr[index], index + 1 }` | `{ -1, -1 }` |
| **LC #41 First Missing Positive** | Any `int` | `<= 0` or `> N` | `arr[i] - 1` | `index + 1` | `arr.length + 1` |

---

## 05. Check Your Understanding

1. **Why must we NOT increment `i` inside the `if (arr[i] != arr[correct])` swap branch?**

:::solution{title="Click to reveal answer"}
Swapping places `arr[i]` at its correct destination `correct`, **but the element swapped back into index `i` is still unchecked**. Advancing `i++` prematurely would skip that newly arrived element and leave it unsorted.
:::

2. **In `LeetCode #442 (All Duplicates)` vs. `LeetCode #448 (All Missing)`, both run the exact same Cyclic Sort and check `arr[index] != index + 1`. What is the only difference in the final loop?**

:::solution{title="Click to reveal answer"}
- **`#448 (All Missing)`** collects **`index + 1`** (what *should* have been at that index).
- **`#442 (All Duplicates)`** collects **`arr[index]`** (the duplicate value *actually sitting* at that wrong index).
:::

3. **Why is `arr[i] <= arr.length` safe as the upper bound in `LeetCode #41 (First Missing Positive)`?**

:::solution{title="Click to reveal answer"}
An array of length `N` can hold at most `N` distinct positive integers. Even if it holds `[1, 2, ..., N]`, the smallest missing positive is `N + 1` — never larger. Any value `> N` cannot occupy a `[0..N-1]` slot and can be safely ignored.
:::

---

## 06. Practice Action Plan

1. Write `CyclicSort.java` from memory and dry-run `[3, 5, 2, 1, 4]` to verify `2N - 1` worst-case operations.
2. Solve all 6 LeetCode problems in order: [`#268`](https://leetcode.com/problems/missing-number/), [`#448`](https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/), [`#287`](https://leetcode.com/problems/find-the-duplicate-number/), [`#442`](https://leetcode.com/problems/find-all-duplicates-in-an-array/), [`#645`](https://leetcode.com/problems/set-mismatch/), and [`#41`](https://leetcode.com/problems/first-missing-positive/).
3. Notice how **every single one** runs in `O(N)` time and `O(1)` auxiliary space without sorting in `O(N log N)` or allocating a `HashSet`.
