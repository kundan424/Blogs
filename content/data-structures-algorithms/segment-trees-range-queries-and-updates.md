---
title: "Segment Trees Deep Dive: Range Queries & O(log N) Updates in Java"
description: "Why naive O(N) range scans fail dynamic update workloads, building a Full Binary Segment Tree in O(N), the 3 query overlap cases with full dry runs of query(2, 6) and update(3, 14), complete SegmentTree.java implementation, and adapting for Range Max/Min/Product."
subject: "data-structures-algorithms"
topic: "Segment Trees"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "segment-tree", "binary-trees", "range-queries", "recursion", "data-structures", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.3"
---

In [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst) and [Lesson 3.2](/notes/avl-trees-rotations-and-self-balancing-bst), we mastered Binary Trees, Binary Search Trees, and self-balancing AVL rotations. Now we turn to one of the highest-leverage specialized trees for both **coding interviews** and **competitive programming**: the **Segment Tree**.

Suppose an array changes frequently while you repeatedly answer questions over arbitrary index ranges `[L, R]` — sum, maximum, minimum, product, or average. A plain loop takes `O(N)` per query; a Segment Tree answers **both** range queries **and** point updates in **`O(log N)`** time!

---

## 01. When & Why Do We Need Segment Trees?

Imagine you are given an array:

```text
arr = [1, 6, 8, 2, 7, 16]
idx =  0  1  2  3  4   5
```

Someone asks: *"Find the sum of all elements from index `2` to index `5` (`8 + 2 + 7 + 16 = 33`)."*

- **Naive approach:** Start a loop at index `2` and walk to index `5`, adding elements one by one.
  - **Best case** (single element, e.g. `[2, 2]`): `O(1)`.
  - **Worst case** (entire array `[0, N - 1]`): **`O(N)`**.
- **What about Prefix Sums?** Prefix sums answer static sum queries in `O(1)`, **but** the moment a single array element changes (`arr[3] = 99`), rebuilding the prefix array costs **`O(N)`** (and prefix sums don't even work for Range Max/Min!).

Whenever an interviewer gives you an array problem with **both**:
1. **Range Queries** on `[L, R]` (`sum`, `max`, `min`, `product`, `average`, `GCD`, `XOR`), **and**
2. **Dynamic Updates** to array elements, requiring better than `O(N)` per operation,

your brain should immediately trigger: **Segment Tree (`O(log N)` query + `O(log N)` update, at the cost of `O(N)` extra tree space)**.

---

## 02. Segment Tree Structure & Full Binary Tree Property

A **Segment Tree** is a **Binary Tree** where **every node stores two pieces of information**:
1. **The index interval `[startInterval, endInterval]`** it is responsible for.
2. **The aggregate query value (`data`)** computed over that exact interval (for example, the sum of all elements from `startInterval` to `endInterval`).

Let's build one on the 8-element example:

```text
arr = [3, 8, 7, 6, -2, -8, 4, 9]
idx =  0  1  2  3   4   5  6  7
```

![Segment Tree Structure built on arr = [3, 8, 7, 6, -2, -8, 4, 9]](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.3_segment-tree-structure.svg)

Look at how the tree forms recursively:
- The **root node** covers the entire array `[0, 7]`, storing `sum = 27`.
- At each non-leaf node `[start, end]`, split at **`mid = (start + end) / 2`**:
  - Left child handles `[start, mid]` (`[0, 3]` with `sum = 24`).
  - Right child handles `[mid + 1, end]` (`[4, 7]` with `sum = 3`).
- Keep halving until **`start == end`** — a **leaf node** representing a single array element (`arr[start]`), which cannot be split further.

:::note{title="Full Binary Tree Node Count (Connecting Back to Lesson 3.1)"}
Notice that every internal node in a Segment Tree has **exactly 2 children**, making it a **Full Binary Tree** (from [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst)):
- **Leaf nodes:** `N` (here `8`)
- **Internal nodes:** `N - 1` (here `7`)
- **Total nodes:** `2N - 1` (here `15`)

Because building the tree computes each of those `2N - 1` nodes once bottom-up, **construction takes `O(N)` time and `O(N)` extra space**!
:::

---

## 03. Constructing the Tree (`constructTree` Dry Run)

Before reading the full class, let's trace how recursion wires `[3, 4, 9, 12, 7]` (`N = 5`) bottom-up:

1. Root calls `constructTree(arr, 0, 4)` → `mid = 2` → creates node `[0, 4]` and recurses left `(0, 2)`.
2. `constructTree(arr, 0, 2)` → `mid = 1` → creates node `[0, 2]` and recurses left `(0, 1)`.
3. `constructTree(arr, 0, 1)` → `mid = 0` → creates node `[0, 1]` and recurses left `(0, 0)`.
4. `constructTree(arr, 0, 0)` hits base case `start == end` → creates leaf `[0, 0]` with `data = arr[0] = 3` and returns it to `[0, 1].left`.
5. `[0, 1]` now calls right `(1, 1)` → returns leaf `[1, 1]` with `data = arr[1] = 4` to `[0, 1].right`.
6. Now `[0, 1]` has both children! It sets `node.data = node.left.data + node.right.data = 3 + 4 = 7`, and returns `[0, 1]` upward to `[0, 2].left`.

Every parent simply waits for its left and right subtrees to return, combines `left.data + right.data`, and returns itself up the call stack.

---

## 04. Range Query Algorithm (`O(log N)`): The 3 Cases

Now suppose someone asks `query(2, 6)` on our 8-element tree (`7 + 6 + (-2) + (-8) + 4 = 7`). No single node holds `[2, 6]` directly — `[2, 6]` is spread across multiple tree intervals (`[2, 3]`, `[4, 5]`, and `[6, 6]`).

When `query(node, qsi, qei)` visits any `node` covering `[start, end]`, only **three mutually exclusive situations** can happen:

![The 3 Range Query Cases in a Segment Tree](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.3_query-three-cases.svg)

1. **Case 1 — Node Completely Inside Query (`node.start >= qsi && node.end <= qei`):**
   Every array index inside this node is part of our requested `[qsi, qei]` range. **Return `node.data` directly** without going deeper!
2. **Case 2 — Node Completely Outside Query (`node.start > qei || node.end < qsi`):**
   This subtree shares **zero** indices with `[qsi, qei]`. Prune this branch immediately by returning the **identity value** of the operation:
   - Range Sum → return `0`
   - Range Max → return `Integer.MIN_VALUE`
   - Range Min → return `Integer.MAX_VALUE`
   - Range Product → return `1`
3. **Case 3 — Overlapping (Partial or Enclosing):**
   Neither completely inside nor completely outside — part of this subtree belongs to `[qsi, qei]` and part does not. **Ask both children** (`left` and `right`) and combine their results (`left + right` for sum, `Math.max(left, right)` for max, etc.).

### Dry Run: Tracing `query(2, 6)` Step by Step

![Dry Run of query(2, 6) on arr = [3, 8, 7, 6, -2, -8, 4, 9]](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.3_query-dry-run.svg)

Follow the calls top-down from root `[0, 7]`:
- **`[0, 7]` (Overlap):** Splits into `[0, 3]` and `[4, 7]`.
  - **`[0, 3]` (Overlap):** Splits into `[0, 1]` and `[2, 3]`.
    - **`[0, 1]` (Case 2 — Outside `[2, 6]`):** `end (1) < qsi (2)` → immediately returns **`0`** (leaves `[0, 0]` and `[1, 1]` untouched!).
    - **`[2, 3]` (Case 1 — Inside `[2, 6]`):** `2 >= 2 && 3 <= 6` → immediately returns cached **`13`**.
    - `[0, 3]` combines `0 + 13 =` **`13`**.
  - **`[4, 7]` (Overlap):** Splits into `[4, 5]` and `[6, 7]`.
    - **`[4, 5]` (Case 1 — Inside `[2, 6]`):** immediately returns cached **`-10`**.
    - **`[6, 7]` (Overlap):** Splits into `[6, 6]` and `[7, 7]`.
      - **`[6, 6]` (Case 1 — Inside):** returns **`4`**.
      - **`[7, 7]` (Case 2 — Outside):** `start (7) > qei (6)` → returns **`0`**.
      - `[6, 7]` returns `4 + 0 = 4`.
    - `[4, 7]` combines `-10 + 4 =` **`-6`**.
- **Root `[0, 7]`** combines `13 + (-6) =` **`7`**!

Even though `N = 8`, notice how `query(2, 6)` decomposed `[2, 6]` into just 3 cached blocks (`[2, 3]`, `[4, 5]`, `[6, 6]`) in **`O(log N)`** time!

---

## 05. Point Update Algorithm (`O(log N)`): `update(3, 14)`

Suppose we now want to change **`arr[3]`** from `6` to **`14`**. How do we keep all ancestor sums accurate without rebuilding the whole tree?

Look at **where index `3` appears** in the tree: because sibling intervals at any level are disjoint (`[0, 3]` vs `[4, 7]`, `[0, 1]` vs `[2, 3]`, `[2, 2]` vs `[3, 3]`), **any single index appears in at most ONE node per tree level**!

![Dry Run of update(3, 14) along a single O(log N) root-to-leaf path](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.3_point-update-trace.svg)

Follow the 3-step update rules on `update(node, index = 3, value = 14)`:
1. **Check if `index` lies inside `node`'s interval (`index >= node.start && index <= node.end`):**
   - If **NO** (e.g., `[4, 7]`, `[0, 1]`, `[2, 2]`): nothing inside this subtree changed — **return `node.data` unchanged** immediately!
2. **If YES and we reached the leaf (`index == node.start && index == node.end`):**
   - Update `node.data = value` (`6 → 14`) and return `14`.
3. **If YES and `node` is internal:**
   - Recurse into both `node.left` and `node.right`, then refresh `node.data = leftAns + rightAns` on the way back up:
     - `[2, 3]`: `7 + 14 = 21` (was `13`)
     - `[0, 3]`: `11 + 21 = 32` (was `24`)
     - `[0, 7]`: `32 + 3 = 35` (was `27`)

Total nodes updated = height of tree + 1 = **`O(log N)`**!

---

## 06. Complete Java Implementation (`SegmentTree.java` & `Main.java`)

Here is the complete, clean, object-oriented Java implementation matching every walkthrough above:

```java
// File: SegmentTree.java
public class SegmentTree {

    private static class Node {
        int data;
        int startInterval;
        int endInterval;
        Node left;
        Node right;

        public Node(int startInterval, int endInterval) {
            this.startInterval = startInterval;
            this.endInterval = endInterval;
        }
    }

    private Node root;

    public SegmentTree(int[] arr) {
        if (arr == null || arr.length == 0) {
            throw new IllegalArgumentException("Input array must not be empty");
        }
        this.root = constructTree(arr, 0, arr.length - 1);
    }

    // O(N) one-time construction
    private Node constructTree(int[] arr, int start, int end) {
        if (start == end) {
            Node leaf = new Node(start, end);
            leaf.data = arr[start];
            return leaf;
        }

        Node node = new Node(start, end);
        int mid = start + (end - start) / 2;

        node.left = constructTree(arr, start, mid);
        node.right = constructTree(arr, mid + 1, end);

        node.data = node.left.data + node.right.data;
        return node;
    }

    // Public O(log N) range query wrapper (keeps root private)
    public int query(int qsi, int qei) {
        return query(this.root, qsi, qei);
    }

    private int query(Node node, int qsi, int qei) {
        if (node.startInterval >= qsi && node.endInterval <= qei) {
            // Case 1: Node interval lies completely inside query interval
            return node.data;
        } else if (node.startInterval > qei || node.endInterval < qsi) {
            // Case 2: Node interval lies completely outside query interval
            return 0;
        } else {
            // Case 3: Overlapping -> combine answers from left and right subtrees
            return query(node.left, qsi, qei) + query(node.right, qsi, qei);
        }
    }

    // Public O(log N) point update wrapper
    public void update(int index, int value) {
        this.root.data = update(this.root, index, value);
    }

    private int update(Node node, int index, int value) {
        if (index >= node.startInterval && index <= node.endInterval) {
            if (index == node.startInterval && index == node.endInterval) {
                node.data = value;
                return node.data;
            } else {
                int leftAns = update(node.left, index, value);
                int rightAns = update(node.right, index, value);
                node.data = leftAns + rightAns;
                return node.data;
            }
        }
        // Index is completely outside this node's interval -> return unchanged value
        return node.data;
    }

    // Helper display to inspect tree wiring
    public void display() {
        display(this.root);
    }

    private void display(Node node) {
        String str = "";

        if (node.left != null) {
            str = str + "Interval=[" + node.left.startInterval + "-" + node.left.endInterval
                    + "] and data: " + node.left.data + " => ";
        } else {
            str = str + "No left child => ";
        }

        str = str + "Interval=[" + node.startInterval + "-" + node.endInterval
                + "] and data: " + node.data + " <= ";

        if (node.right != null) {
            str = str + "Interval=[" + node.right.startInterval + "-" + node.right.endInterval
                    + "] and data: " + node.right.data;
        } else {
            str = str + "No right child";
        }

        System.out.println(str + "\n");

        if (node.left != null) {
            display(node.left);
        }
        if (node.right != null) {
            display(node.right);
        }
    }
}
```

### Testing in `Main.java`

```java
// File: Main.java
public class Main {
    public static void main(String[] args) {
        int[] arr = {3, 8, 7, 6, -2, -8, 4, 9};
        SegmentTree tree = new SegmentTree(arr);

        // tree.display(); // Uncomment to inspect all 15 nodes

        System.out.println("Query [1, 6] = " + tree.query(1, 6)); // 8+7+6-2-8+4 = 15
        System.out.println("Query [2, 6] = " + tree.query(2, 6)); // 7+6-2-8+4   = 7

        tree.update(3, 14); // Changes arr[3] from 6 to 14
        System.out.println("After update(3, 14), Query [2, 6] = " + tree.query(2, 6)); // 15
        System.out.println("After update(3, 14), Query [0, 7] = " + tree.query(0, 7)); // 35
    }
}
```

:::tip{title="Adapting This Exact Template for Range Max, Min, or Product"}
To turn this Range Sum Segment Tree into a **Range Maximum**, **Range Minimum**, or **Range Product** Segment Tree, change just **3 lines**:
- **Combine line** in `constructTree` and `update`: replace `left + right` with `Math.max(left, right)` (or `Math.min`, or `*`).
- **Combine line** in `query` Case 3: use the same operator (`Math.max`, `Math.min`, or `*`).
- **Outside identity** in `query` Case 2: return `Integer.MIN_VALUE` (for Max), `Integer.MAX_VALUE` (for Min), or `1` (for Product).
:::

---

## 07. Complexity Summary

| Operation | Time Complexity | Space Complexity | Notes |
|---|---|---|---|
| **Build (`constructTree`)** | `O(N)` | `O(N)` tree nodes (`2N - 1`) | Computed once up front |
| **Range Query (`query`)** | **`O(log N)`** | `O(log N)` recursion stack | Visits at most `4` nodes per level |
| **Point Update (`update`)** | **`O(log N)`** | `O(log N)` recursion stack | Updates `1` node per level along `1` path |

---

## 08. Check Your Understanding

:::solution{title="Question 1: Why does `query(0, 3)` during `query(2, 6)` visit `[0, 1]` and stop, instead of splitting `[0, 1]` down to `[0, 0]` and `[1, 1]`?"}
At node `[0, 1]`, **Case 2** triggers immediately (`node.endInterval (1) < qsi (2)`). Because `[0, 1]` lies completely outside `[2, 6]`, we return `0` right away without recursing into its left or right children — pruning the entire subtree in `O(1)`.
:::

:::solution{title="Question 2: In a Range Maximum Segment Tree, what must Case 2 (completely outside) return instead of `0`?"}
Returning `0` would silently corrupt the answer whenever all elements inside the valid range are **negative** (for instance, `max(-2, -8) = -2`, but `Math.max(-2, 0)` would falsely return `0`!). Returning **`Integer.MIN_VALUE`** guarantees any outside branch loses to real array elements during `Math.max(left, right)`.
:::

:::solution{title="Question 3: Why does a Segment Tree on an `N`-element array always have `2N - 1` nodes?"}
Each of the `N` array indices becomes a leaf (`start == end`), and every non-leaf node splits `[start, end]` into two non-empty halves (`[start, mid]` and `[mid + 1, end]`). Any Full Binary Tree with `N` leaves has strictly `N - 1` internal nodes, so total nodes = `N + (N - 1) = 2N - 1`.
:::

---

## 09. Practice Action Plan

- [ ] Trace `constructTree` on `arr = [3, 4, 9, 12, 7]` on paper and verify every `[start, end]` interval and `data` sum.
- [ ] Run `Main.java` with `tree.display()` enabled and match each printed `[start-end]` line to the structure diagram above.
- [ ] Modify `SegmentTree.java` into a **Range Maximum Segment Tree** (`Math.max` + `Integer.MIN_VALUE`) and verify on `[-5, -2, -9, -1]`.
- [ ] Solve LeetCode **#307 (Range Sum Query - Mutable)** using this exact `SegmentTree` class, then continue to [Lesson 3.4: Binary Tree Interview Patterns (BFS & DFS)](/notes/binary-trees-bfs-dfs-interview-patterns)!
