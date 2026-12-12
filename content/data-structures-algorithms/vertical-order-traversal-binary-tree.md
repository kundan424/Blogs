---
title: "Vertical Order Traversal of a Binary Tree (Google Interview Question — O(N) BFS + HashMap)"
description: "Why this 'Hard'-labeled Google interview question is actually straightforward: assign (col - 1, col + 1) coordinates via BFS Queue<Map.Entry>, group nodes in a HashMap, and collect columns with min/max bounds in O(N) time."
subject: "data-structures-algorithms"
topic: "Vertical Order Traversal"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary-trees", "bfs", "hashmap", "interview-questions", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.6"
---

Vertical Order Traversal is frequently labeled **"Hard"** on coding platforms and is a well-known **Google interview question**. In reality, it is not conceptually difficult at all — it simply has a few moving parts (a `Queue`, a `HashMap`, and `min`/`max` column bounds) that click together cleanly once you see the coordinate system.

---

## 01. The Intuition: Thinking in Columns Instead of Levels

In standard Level-Order Traversal (BFS), we slice a tree **horizontally** row by row. In **Vertical Order Traversal**, we slice the tree **vertically** column by column, from **leftmost column to rightmost column**, and from **top to bottom** within each column.

Consider this Binary Tree:

```text
        3
       / \
      9   20
         /  \
        15   7
```

Assign the root `3` to **column `0`** (`row = 0, col = 0`). Every time you step:
- **Left (`node.left`):** subtract `1` from the column → `col - 1`
- **Right (`node.right`):** add `1` to the column → `col + 1`

That gives every node a deterministic `(row, col)` coordinate:
- `9` sits at `col = -1` (`row = 1`)
- `3` sits at `col = 0` (`row = 0`) and `15` sits at `col = 0` (`row = 2`)
- `20` sits at `col = +1` (`row = 1`)
- `7` sits at `col = +2` (`row = 2`)

Reading columns from left to right (`-1 → 0 → +1 → +2`) produces:

```text
[[9], [3, 15], [20], [7]]
```

![Vertical Columns Coordinate System](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.6_vertical-columns-grid.svg)

---

## 02. Brute Force vs. Optimal BFS + HashMap

### Why Brute Force Is `O(N²)`

A naive approach first traverses the entire tree to find the minimum and maximum horizontal distance (`min` and `max`), and then for every column `c` from `min` to `max`, scans the tree again to collect all nodes at distance `c`. Scanning `N` nodes across `W` columns degrades to **`O(N²)`** on wide/skewed trees.

### Why BFS + HashMap Solves It in `O(N)`

1. **Use BFS (`Queue`):**
   BFS visits nodes **level by level** (top to bottom). That means whenever two nodes fall into the same column (like `3` at `row 0` and `15` at `row 2`), BFS automatically encounters `3` *before* `15`, so they land in the column list in top-to-bottom order without extra row sorting.
2. **Pair Each Node with Its Column (`Map.Entry<TreeNode, Integer>`):**
   In Java, we store `(node, col)` pairs in the queue using `AbstractMap.SimpleEntry<>(node, col)`.
3. **Group by Column in a `HashMap<Integer, ArrayList<Integer>>`:**
   As each `(node, col)` is polled from the queue, append `node.val` to `map.get(col)`.

---

## 03. Step-by-Step Dry Run on `[3, 9, 20, null, null, 15, 7]`

Initialize:
- `queue.offer(new SimpleEntry<>(3, 0))`
- `min = 0`, `max = 0`
- `map = {}`

Walk through every `queue.poll()`:

1. **Poll `(3, 0)`:**
   - `map` becomes `{ 0: [3] }`, `min = 0`, `max = 0`.
   - Enqueue children: `(9, -1)` and `(20, +1)`.
2. **Poll `(9, -1)`:**
   - `map` becomes `{ -1: [9], 0: [3] }`, `min = -1`, `max = 0`.
   - Both children are `null`.
3. **Poll `(20, +1)`:**
   - `map` becomes `{ -1: [9], 0: [3], 1: [20] }`, `min = -1`, `max = 1`.
   - Enqueue children: `(15, 0)` and `(7, +2)`.
4. **Poll `(15, 0)`:**
   - Column `0` already exists! Append `15`: `map` becomes `{ -1: [9], 0: [3, 15], 1: [20] }`.
5. **Poll `(7, +2)`:**
   - `map` becomes `{ -1: [9], 0: [3, 15], 1: [20], 2: [7] }`, `min = -1`, `max = 2`.
   - Queue is empty — BFS finishes.

![BFS Queue and HashMap Dry Run](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.6_bfs-queue-hashmap-dryrun.svg)

---

## 04. Assembling Columns Without Sorting Keys (`min` to `max`)

A `HashMap` does not maintain key order. Instead of switching to a `TreeMap` (which adds an `O(log K)` cost per operation) or sorting the keys afterward, simply maintain two integer variables during BFS:

```java
min = Math.min(min, col);
max = Math.max(max, col);
```

Because every child column shifts by `-1` or `+1` from a connected parent, the columns from `min` to `max` form a **contiguous integer range**. A single loop collects every column in sorted left-to-right order in `O(N)` total time:

```java
for (int i = min; i <= max; i++) {
    ans.add(map.get(i));
}
```

![Assembling Sorted Columns via min and max Loop](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.6_min-max-column-assembly.svg)

---

## 05. Complete Java Implementation (`VerticalTraversal.java`)

```java
import java.util.AbstractMap;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

public class VerticalTraversal {

    public List<List<Integer>> verticalOrder(TreeNode node) {
        List<List<Integer>> ans = new ArrayList<>();

        if (node == null) {
            return ans;
        }

        int col = 0;

        Queue<Map.Entry<TreeNode, Integer>> queue = new ArrayDeque<>();
        Map<Integer, ArrayList<Integer>> map = new HashMap<>();

        queue.offer(new AbstractMap.SimpleEntry<>(node, col));

        int min = 0;
        int max = 0;

        while (!queue.isEmpty()) {
            Map.Entry<TreeNode, Integer> removed = queue.poll();
            node = removed.getKey();
            col = removed.getValue();

            if (node != null) {
                if (!map.containsKey(col)) {
                    map.put(col, new ArrayList<>());
                }

                map.get(col).add(node.val);

                min = Math.min(min, col);
                max = Math.max(max, col);

                queue.offer(new AbstractMap.SimpleEntry<>(node.left, col - 1));
                queue.offer(new AbstractMap.SimpleEntry<>(node.right, col + 1));
            }
        }

        for (int i = min; i <= max; i++) {
            ans.add(map.get(i));
        }

        return ans;
    }
}
```

> **LeetCode `#314` vs. `#987` Note:** The `O(N)` BFS + `HashMap` implementation above solves **`LeetCode #314` (Binary Tree Vertical Order Traversal)** directly, where nodes at the same `(row, col)` are ordered left-to-right as visited by BFS. On **`LeetCode #987` (Vertical Order Traversal of a Binary Tree)**, if two nodes share the *exact same `(row, col)`*, `#987` asks you to sort those colliding nodes by `node.val` ascending.

### Complexity Analysis

- **Time Complexity: `O(N)`** — Every node is enqueued and polled once (`O(N)`), `HashMap` insertions are `O(1)` average, and the final `min..max` loop visits each column once (`O(W)` where `W <= N`).
- **Space Complexity: `O(N)`** —
  - `HashMap`: stores `N` node values (`O(N)`).
  - `Queue`: in the worst case (a full/complete binary tree), the bottom leaf level holds `(N + 1) / 2` nodes simultaneously → `O(N)`.
  - Output list: `O(N)`.

---

## 06. Check Your Understanding

1. **Why do we use BFS instead of simple Pre-Order DFS here?**

:::solution{title="Click to reveal answer"}
In DFS, a deep node in the left subtree (say `row = 4, col = 0`) can be visited *before* a shallower node in the right subtree (`row = 1, col = 0`), putting `row 4` ahead of `row 1` in `map.get(0)`. BFS guarantees nodes are processed strictly **row by row (top to bottom)**, so vertical order within every column is preserved automatically.
:::

2. **Why does tracking `min` and `max` avoid needing a `TreeMap`?**

:::solution{title="Click to reveal answer"}
Every non-root node's column is `parentCol - 1` or `parentCol + 1`, so the populated column keys always form an unbroken integer interval `[min, max]`. Looping `for (int i = min; i <= max; i++)` retrieves columns in sorted order in `O(N)` total time instead of paying `O(log K)` per insertion in a `TreeMap`.
:::

3. **Why is the BFS `Queue` space `O(N)` even though it only holds one level at a time?**

:::solution{title="Click to reveal answer"}
In a complete or balanced binary tree, the final level alone contains roughly half of all nodes in the tree — specifically `(N + 1) / 2` nodes — which simplifies to `O(N)` worst-case queue space.
:::

---

## 07. Practice Action Plan

1. **Implement `VerticalTraversal.java`** using `Queue<Map.Entry<TreeNode, Integer>>` and `min`/`max` bounds, and dry-run it on `[3, 9, 20, null, null, 15, 7]`.
2. **Solve [`LeetCode #314`](https://leetcode.com/problems/binary-tree-vertical-order-traversal/)** (exact match for this BFS + `HashMap` template).
3. **Extend to [`LeetCode #987`](https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/):** Track `(node, row, col)` and sort same-`(row, col)` collisions by `val` ascending.
