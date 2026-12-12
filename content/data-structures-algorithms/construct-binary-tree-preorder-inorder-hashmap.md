---
title: "Construct Binary Tree from Preorder & Inorder Traversal (O(N) HashMap Optimization)"
description: "Level up from O(N²) array slicing to an O(N) single-pass tree reconstruction: combine Pre-Order root selection, In-Order partitioning via a HashMap<Integer, Integer>, (left, right) range pointers, and Java's int[] index = {0} cursor pattern for LeetCode #105."
subject: "data-structures-algorithms"
topic: "Advanced Binary Trees + HashMap"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary-trees", "hashmap", "tree-traversal", "recursion", "interview-questions", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.5"
---

In [Lesson 3.4](/notes/binary-trees-bfs-dfs-interview-patterns), we solved 25 core BFS and DFS interview questions using queues, recursion, and stacks alone. Now we step into **advanced tree interview questions** — problems where a Binary Tree is paired with a second data structure such as a **HashMap**, **Heap (Priority Queue)**, or **Sliding Window** to break past `O(N²)` bottlenecks.

Our first problem in this series is the `O(N)` optimal solution to **Construct Binary Tree from Preorder and Inorder Traversal (`LeetCode #105`)** — turning the `O(N²)` `Arrays.copyOfRange` approach from Lesson 3.4 into a clean, zero-copy `O(N)` algorithm using a `HashMap`.

---

## 01. Quick Refresher: Why This Is a General Binary Tree (Not a BST)

Before writing a single line of code, keep two facts clear:

1. **This is a general Binary Tree, NOT a Binary Search Tree (BST).** Values are not ordered by `left < root < right`. You cannot guess which subtree a value belongs to by comparing magnitudes.
2. **Traversal definitions do all the work:**
   - **Pre-Order (`Node → Left → Right`):** The **first** element of any Pre-Order segment is always the **root** of that subtree.
   - **In-Order (`Left → Node → Right`):** Once you locate that root inside the In-Order array, **everything to its left** belongs to the left subtree, and **everything to its right** belongs to the right subtree.
   - **Post-Order (`Left → Right → Node`):** Visits children before the parent (not needed here, though `Postorder + Inorder` uses the exact mirror logic from the back of `postorder`).

*(Need a refresher on tree traversals? Review [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst).)*

---

## 02. The Core Insight: Partitioning Without Copying Arrays

Consider this 9-node Binary Tree:

```text
preorder = [1, 2, 4, 8, 9, 5, 3, 6, 7]
inorder  = [8, 4, 9, 2, 5, 1, 6, 3, 7]
```

Walk through the first two steps:

1. `preorder[0]` is `1`, so **`1` is the root** of the entire tree.
2. Locate `1` inside `inorder` — it sits at **index `5`**:
   - **Left Subtree (`inorder[0..4]`):** `[8, 4, 9, 2, 5]` (5 nodes)
   - **Right Subtree (`inorder[6..8]`):** `[6, 3, 7]` (3 nodes)
3. Next in `preorder` is `2` (`preorder[1]`). Because `preorder` visits `Node → Left → Right`, `2` is guaranteed to be the root of the **left subtree** `[8, 4, 9, 2, 5]`.
4. Locate `2` inside `inorder` at **index `3`**:
   - Its left subtree is `[8, 4, 9]` (`inorder[0..2]`).
   - Its right subtree is `[5]` (`inorder[4..4]`).

![O(1) HashMap Partitioning for Pre-Order and In-Order](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.5_preorder-inorder-hashmap-partition.svg)

### Why the Naive Solution Takes `O(N²)`

If you linearly scan `inorder` to find each root (`O(N)` per node) **and** slice new subarrays with `Arrays.copyOfRange` (`O(N)` per node), a skewed tree of `N` nodes performs `O(N²)` work and allocates `O(N²)` extra memory.

### The Two-Part `O(N)` Optimization

We eliminate **both** bottlenecks at once:

1. **Replace Linear Search with a `HashMap<Integer, Integer>`:**
   Before recursion begins, loop through `inorder` once and store `map.put(inorder[i], i)`. Now finding any root's split index takes **`O(1)` average time**. *(Standard LC #105 guarantees all node values are unique.)*
2. **Replace Array Slicing with `(left, right)` Range Pointers:**
   Instead of creating new arrays, pass two integer indices `left` and `right` representing the active window inside `inorder`:
   - **Left child call:** `(left, inorderIndex - 1)`
   - **Right child call:** `(inorderIndex + 1, right)`

---

## 03. The Java Gotcha: Why `int[] index = {0}` Beats `int` and `static`

When implementing `helper(...)`, you need a cursor that advances through `preorder` (`0 → 1 → 2 → ... → 8`) in exact Pre-Order (`Node`, then full `Left` subtree, then full `Right` subtree).

Two common mistakes cause bugs here:

1. **Passing a primitive `int index` parameter:**
   Java passes primitives **by value**. If `node.left = helper(..., index + 1)` increments its local `index`, the parent frame's `index` stays unchanged! When execution returns to `node.right = helper(...)`, it reads stale elements from the left subtree again and quickly triggers an `ArrayIndexOutOfBoundsException`.
2. **Using a `static int index` class field:**
   A `static` variable persists across multiple test cases on LeetCode/judge runners. Unless manually reset every call, Test Case 2 starts where Test Case 1 ended.

### The Clean Fix: `int[] index = {0}`

Wrap the cursor in a **1-element array** `int[] index = {0}` created fresh inside `buildTree`:

- Every recursive stack frame receives a copy of the **reference** pointing to the **same Heap array**.
- Incrementing `index[0]++` inside any `left` call is immediately visible to the parent and subsequent `right` calls.
- Each call to `buildTree(...)` allocates a brand-new `{0}`, keeping multiple test cases completely isolated.

![Recursive Range Narrowing and int[] index Cursor](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.5_pointer-recursion-trace.svg)

---

## 04. Base Conditions & Complete Trace

Look carefully at the two base conditions inside `helper(preOrder, inOrder, left, right, map, index)`:

1. **`if (left > right) return null;`**
   When a node has no left child (or no right child), `inorderIndex - 1 < left` or `inorderIndex + 1 > right`. Returning `null` immediately prevents infinite recursion and out-of-bounds reads on `preOrder`.
2. **`if (left == right) return node;`** *(Leaf short-circuit)*
   After creating `TreeNode node = new TreeNode(current)` and advancing `index[0]++`, if `left == right`, this window contains **only one element** — `node` is a leaf! Returning `node` immediately skips two guaranteed-empty recursive calls (`(left, idx - 1)` and `(idx + 1, right)`).

> **Important Order Check:** `index[0]++` **must** happen *before* `if (left == right) return node;` so the preorder cursor advances past the leaf node before returning to the parent!

### Trace Summary on `[1, 2, 4, 8, 9, 5, 3, 6, 7]`

| Call | `index[0]` Read | `current` | `inorderIndex` | Range `(left, right)` | Action / Children |
|---|---|---|---|---|---|
| 1 | `0` | `1` | `5` | `(0, 8)` | `left: (0, 4)`, `right: (6, 8)` |
| 2 | `1` | `2` | `3` | `(0, 4)` | `left: (0, 2)`, `right: (4, 4)` |
| 3 | `2` | `4` | `1` | `(0, 2)` | `left: (0, 0)`, `right: (2, 2)` |
| 4 | `3` | `8` | — | `(0, 0)` | `left == right` → return leaf `8` |
| 5 | `4` | `9` | — | `(2, 2)` | `left == right` → return leaf `9` |
| 6 | `5` | `5` | — | `(4, 4)` | `left == right` → return leaf `5` |
| 7 | `6` | `3` | `7` | `(6, 8)` | `left: (6, 6)`, `right: (8, 8)` |
| 8 | `7` | `6` | — | `(6, 6)` | `left == right` → return leaf `6` |
| 9 | `8` | `7` | — | `(8, 8)` | `left == right` → return leaf `7` |

---

## 05. Complete Java Implementation (`PreIn.java`)

```java
import java.util.HashMap;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

public class PreIn {

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        // 1. Pre-index every inorder value for O(1) split lookup
        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < inorder.length; i++) {
            map.put(inorder[i], i);
        }

        // 2. Mutable 1-element array shares the preorder cursor across all frames
        int[] index = {0};

        return helper(preorder, inorder, 0, inorder.length - 1, map, index);
    }

    private TreeNode helper(
            int[] preorder,
            int[] inorder,
            int left,
            int right,
            HashMap<Integer, Integer> map,
            int[] index) {

        if (left > right) {
            return null;
        }

        int current = preorder[index[0]];
        index[0]++;

        TreeNode node = new TreeNode(current);

        // Single-element window is a leaf node
        if (left == right) {
            return node;
        }

        int inorderIndex = map.get(current);

        node.left = helper(preorder, inorder, left, inorderIndex - 1, map, index);
        node.right = helper(preorder, inorder, inorderIndex + 1, right, map, index);

        return node;
    }
}
```

### Complexity Analysis

| Metric | Naive (`copyOfRange` + scan) | Optimized (`HashMap` + `[left, right]`) |
|---|---|---|
| **Time Complexity** | `O(N²)` worst case | **`O(N)`** — each node is visited once, `HashMap` lookup is `O(1)` |
| **Space Complexity** | `O(N²)` subarray copies | **`O(N)`** — `O(N)` for `HashMap` + `O(H)` recursion stack (`O(N)` worst-case skewed) |

---

## 06. Check Your Understanding

1. **Why can't we reconstruct a unique general Binary Tree from `preorder` and `postorder` alone (without `inorder`)?**

:::solution{title="Click to reveal answer"}
`preorder` (`Node → Left → Right`) and `postorder` (`Left → Right → Node`) both tell you which node is the root, **not** where the left subtree ends and the right subtree begins when a node has only one child (a single child could be either a left child or a right child). `inorder` (`Left → Node → Right`) places the root strictly *between* its left and right subtrees, resolving that ambiguity uniquely.
:::

2. **In `PreIn.java`, what happens if you move `if (left == right) return node;` *above* `index[0]++`?**

:::solution{title="Click to reveal answer"}
The leaf node's value would be read (`current = preorder[index[0]]`), **but `index[0]` would never increment**. The very next recursive call (for the parent's right subtree) would read the exact same leaf value again, corrupting the reconstructed tree and potentially causing an `ArrayIndexOutOfBoundsException` or wrong `map.get(...)` split.
:::

3. **How would you adapt this exact `HashMap` + `(left, right)` template for `LeetCode #106` (Construct Binary Tree from Inorder & Postorder Traversal)?**

:::solution{title="Click to reveal answer"}
Keep the exact same `HashMap<Integer, Integer>` on `inorder` and `(left, right)` range pointers, but:
1. Start the cursor at the **end** of `postorder`: `int[] index = {postorder.length - 1};` and decrement (`index[0]--`).
2. Because `postorder` is `Left → Right → Node`, reading backwards visits **`Node → Right → Left`**. Therefore, you must recurse on **`node.right` BEFORE `node.left`**!
:::

---

## 07. Practice Action Plan

1. **Solve [`LeetCode #105`](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/)** using `HashMap` + `int[] index = {0}` and verify `O(N)` runtime.
2. **Immediately solve [`LeetCode #106`](https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/)** (`Inorder + Postorder`) by reversing the cursor (`postorder.length - 1` decrementing) and building `node.right` before `node.left`.
3. **Compare with Lesson 3.4:** Notice how switching from `Arrays.copyOfRange` (Problem 18 in [Lesson 3.4](/notes/binary-trees-bfs-dfs-interview-patterns)) to `HashMap` + `(left, right)` drops both time and space from `O(N²)` to `O(N)`.
