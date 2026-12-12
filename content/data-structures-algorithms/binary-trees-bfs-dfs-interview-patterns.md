---
title: "Binary Tree Interview Patterns: Master BFS & DFS to Solve FAANG Questions"
description: "Stop memorizing 30 isolated tree solutions: learn the exact BFS (Queue/Deque/O(1) Level Bridging), DFS (Pre/In/Post-Order, Path Sums, Backtracking, Serialization), and Explicit Stack patterns across 25 classic Google, Meta, Amazon, and Apple interview problems in Java."
subject: "data-structures-algorithms"
topic: "Binary Tree Interview Patterns"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary-trees", "binary-search-tree", "tree-traversal", "bfs", "dfs", "interview-questions", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.4"
---

Most candidates fail tree interviews for one simple reason: they treat every problem (`Invert Binary Tree`, `Diameter`, `Zigzag Traversal`, `Lowest Common Ancestor`, `Validate BST`) as an unrelated trick to memorize. The moment an interviewer tweaks a constraint, they freeze.

In reality, **99% of Binary Tree and BST interview questions** collapse into just **two patterns** — **Breadth-First Search (BFS)** and **Depth-First Search (DFS)** — plus a repeatable habit of reading the facts in front of you and writing down what each node needs. Once you master those two templates, most "hard-sounding" FAANG questions become minor edits of the exact same core code.

*(Prerequisite: if you are rusty on `TreeNode`, tree height math, or how recursive DFS works, review [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst) and [Lesson 3.2](/notes/avl-trees-rotations-and-self-balancing-bst) first.)*

---

## 01. The Thought Process: BFS vs. DFS Decision Guide

| Pattern | How It Explores | Trigger Clues in Problem Statement | Core Data Structure |
|---|---|---|---|
| **BFS (Level-Order)** | Top-to-bottom, **level by level** (left to right) | 1. Problem asks to compute/collect **per level** (averages, zigzag, right view, next pointers).<br/>2. Answer likely lies **near the root node**. | FIFO `Queue<TreeNode>` (`LinkedList<>`), `Deque` (for Zigzag), or `.next` pointers (`O(1)` space) |
| **DFS: Pre-Order** | **`Node → Left → Right`** | Do work / check bounds / construct node **first**, then recurse down (Validate BST, Flatten, Build Tree). | Recursion Call Stack |
| **DFS: In-Order** | **`Left → Node → Right`** | Problem involves **sorted order** or **kth smallest / largest** elements in a **BST**. | Recursion Call Stack |
| **DFS: Post-Order** | **`Left → Right → Node`** | Parent answer **depends on left & right subtree results** (Height, Depth, Diameter, Invert, Delete Tree). | Recursion Call Stack |

---

## Part I — Breadth-First Search (BFS) Pattern

### Why Queue-Based BFS Beats `O(N²)` Level Recursion

A naive way to print levels is to compute tree height `H` and recursively scan for nodes at depth `0`, then `1`, then `2`, ..., `H`. On a skewed tree (`H = N`), scanning from the root for every level costs **`O(N²)`**.

Instead, notice what we actually get stuck on when printing by hand: after printing `1`, we visit `2` and then need a way to remember **`3`** waiting on the right! Simply pushing each node's children into a **FIFO `Queue`** as we pop them gives `O(N)` time automatically.

![BFS Level-Order Traversal Mechanics using Queue and levelSize Snapshot](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_bfs-queue-level-order.svg)

Look at the crucial trick: **right before processing a level**, `int levelSize = queue.size();` equals the exact count of nodes belonging to the current level — even as we `offer()` the *next* level's children into the back of the same queue!

- **Time Complexity:** `O(N)` — every node enters and leaves the queue once.
- **Space Complexity:** `O(N)` — in a balanced tree, the bottom level holds up to `N / 2` leaves at once (`O(N/2) = O(N)`).

---

### Problem 1: Binary Tree Level Order Traversal (LC #102)

Return the values grouped level by level as `List<List<Integer>>`. This is the **master BFS template** that solves the next six problems almost by copy-paste.

```java
public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;

    Queue<TreeNode> queue = new LinkedList<>();
    queue.offer(root);

    while (!queue.isEmpty()) {
        int levelSize = queue.size();
        List<Integer> currentLevel = new ArrayList<>(levelSize);

        for (int i = 0; i < levelSize; i++) {
            TreeNode currentNode = queue.poll();
            currentLevel.add(currentNode.val);
            if (currentNode.left != null) queue.offer(currentNode.left);
            if (currentNode.right != null) queue.offer(currentNode.right);
        }
        result.add(currentLevel);
    }
    return result;
}
```

---

### Problem 2: Average of Levels in Binary Tree (LC #637 — Google)

**Clue:** *"Return the average value of the nodes on each level."*
Instead of allocating `List<Integer> currentLevel`, keep a `double averageLevel = 0` sum for `levelSize` iterations and divide by `levelSize` at the end of the level. *(Use `double` so summing large `int` node values cannot overflow!)*

```java
public List<Double> averageOfLevels(TreeNode root) {
    List<Double> result = new ArrayList<>();
    if (root == null) return result;

    Queue<TreeNode> queue = new LinkedList<>();
    queue.offer(root);

    while (!queue.isEmpty()) {
        int levelSize = queue.size();
        double averageLevel = 0;

        for (int i = 0; i < levelSize; i++) {
            TreeNode currentNode = queue.poll();
            averageLevel += currentNode.val;
            if (currentNode.left != null) queue.offer(currentNode.left);
            if (currentNode.right != null) queue.offer(currentNode.right);
        }
        result.add(averageLevel / levelSize);
    }
    return result;
}
```

---

### Problem 3: Level Order Successor of a Node (Google)

Given `root` and an integer `key`, return the node appearing **immediately right after `key`** in level-order traversal.

**Subtle Edge Case:** Suppose `key = 14` is the **last node** on its level, and `14` has children `36` and `9`. If you `break` *before* pushing `14`'s children into the queue, `queue.peek()` might return `null` instead of `36`! Always enqueue `currentNode.left` and `currentNode.right` **first**, *then* check `if (currentNode.val == key) break;`. Since we don't need level boundaries here, no inner `for` loop is needed.

```java
public TreeNode findSuccessor(TreeNode root, int key) {
    if (root == null) return null;

    Queue<TreeNode> queue = new LinkedList<>();
    queue.offer(root);

    while (!queue.isEmpty()) {
        TreeNode currentNode = queue.poll();
        if (currentNode.left != null) queue.offer(currentNode.left);
        if (currentNode.right != null) queue.offer(currentNode.right);
        if (currentNode.val == key) break;
    }
    return queue.peek();
}
```

---

### Problem 4: Binary Tree Zigzag Level Order Traversal (LC #103 — Google, Amazon, Microsoft)

Alternate directions per level: Level 0 left-to-right, Level 1 right-to-left (`[3, 2]`), Level 2 left-to-right (`[4, 5, 6, 7]`), and so on.

Using a **`Deque<TreeNode>`** (`addFirst`, `addLast`, `pollFirst`, `pollLast`) and a `boolean reverse` flag keeps the traversal `O(N)` without ever calling `Collections.reverse`:

![Zigzag Level Order using Deque: Normal vs Reverse Mode](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_zigzag-deque-order.svg)

Watch the reverse-level ordering detail: when polling from the **back** (`pollLast()`) and pushing children to the **front** (`addFirst()`), push **`right` BEFORE `left`** so `left` ends up closer to the front for the next normal level!

```java
public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;

    Deque<TreeNode> deque = new LinkedList<>();
    deque.add(root);
    boolean reverse = false;

    while (!deque.isEmpty()) {
        int levelSize = deque.size();
        List<Integer> currentLevel = new ArrayList<>(levelSize);

        for (int i = 0; i < levelSize; i++) {
            if (!reverse) {
                TreeNode currentNode = deque.pollFirst();
                currentLevel.add(currentNode.val);
                if (currentNode.left != null) deque.addLast(currentNode.left);
                if (currentNode.right != null) deque.addLast(currentNode.right);
            } else {
                TreeNode currentNode = deque.pollLast();
                currentLevel.add(currentNode.val);
                if (currentNode.right != null) deque.addFirst(currentNode.right);
                if (currentNode.left != null) deque.addFirst(currentNode.left);
            }
        }
        reverse = !reverse;
        result.add(currentLevel);
    }
    return result;
}
```

---

### Problem 5: Binary Tree Level Order Traversal II (LC #107)

Return levels **bottom-up** (`[[15, 7], [9, 20], [3]]`). Simply copy LC #102 and change one line: insert each finished `currentLevel` at index `0` (`result.add(0, currentLevel)`).

---

### Problem 6: Populating Next Right Pointers in Each Node (LC #116 — Amazon)

Given a **perfect binary tree**, populate each node's `.next` pointer to point to its right neighbor on the same level (or `null` if rightmost).

- **BFS Queue version:** Works in `O(N)` time, `O(N)` space.
- **`O(1)` Space Follow-up (the real interview test):** Because every level above the current one **already has `.next` wired**, treat each level like a Linked List! Use `leftMost` to walk down the left spine, and `current` to walk horizontally via `current = current.next`:

![Populating Next Right Pointers in O(1) Space using leftMost and current](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_bfs-next-right-pointers.svg)

```java
public Node connect(Node root) {
    if (root == null) return null;

    Node leftMost = root;
    while (leftMost.left != null) {
        Node current = leftMost;
        while (current != null) {
            current.left.next = current.right;
            if (current.next != null) {
                current.right.next = current.next.left; // Bridge across subtrees!
            }
            current = current.next;
        }
        leftMost = leftMost.left;
    }
    return root;
}
```

---

### Problem 7: Binary Tree Right Side View (LC #199 — Amazon, Flipkart)

Standing on the right side of the tree, which nodes are visible? **The last node (`i == levelSize - 1`) of every BFS level!** Copy LC #102 and append `currentNode.val` only when `i == levelSize - 1`:

```java
public List<Integer> rightSideView(TreeNode root) {
    List<Integer> result = new ArrayList<>();
    if (root == null) return result;

    Queue<TreeNode> queue = new LinkedList<>();
    queue.offer(root);

    while (!queue.isEmpty()) {
        int levelSize = queue.size();
        for (int i = 0; i < levelSize; i++) {
            TreeNode currentNode = queue.poll();
            if (i == levelSize - 1) {
                result.add(currentNode.val);
            }
            if (currentNode.left != null) queue.offer(currentNode.left);
            if (currentNode.right != null) queue.offer(currentNode.right);
        }
    }
    return result;
}
```

---

### Problem 8: Cousins in Binary Tree (LC #993)

Two nodes `x` and `y` are **cousins** if:
1. They sit at the **same depth/level** (`level(root, xx, 0) == level(root, yy, 0)`), **AND**
2. They do **NOT** share the same parent (`!isSibling(root, xx, yy)`).

```java
public boolean isCousins(TreeNode root, int x, int y) {
    TreeNode xx = findNode(root, x);
    TreeNode yy = findNode(root, y);
    return (level(root, xx, 0) == level(root, yy, 0)) && (!isSibling(root, xx, yy));
}

private TreeNode findNode(TreeNode node, int x) {
    if (node == null) return null;
    if (node.val == x) return node;
    TreeNode left = findNode(node.left, x);
    if (left != null) return left;
    return findNode(node.right, x);
}

private boolean isSibling(TreeNode node, TreeNode x, TreeNode y) {
    if (node == null) return false;
    return (node.left == x && node.right == y)
        || (node.left == y && node.right == x)
        || isSibling(node.left, x, y)
        || isSibling(node.right, x, y);
}

private int level(TreeNode node, TreeNode target, int lev) {
    if (node == null) return 0;
    if (node == target) return lev;
    int l = level(node.left, target, lev + 1);
    if (l != 0) return l;
    return level(node.right, target, lev + 1);
}
```

*(Note: **Vertical Order Traversal (`LC #987`)** and **Word Ladder (`LC #127`)** also belong to BFS, and pair cleanly with `HashMap` / `TreeMap` once HashMaps are covered.)*

---

### Problem 9: Symmetric Tree (LC #101 — Google, Amazon, Apple)

Is a binary tree a mirror image of itself down the center?
Look at the queue trick: unlike standard BFS, we **must push `null` children too** (so structural asymmetries like `[null, 3]` vs `[null, 3]` are caught!), and enqueue in **mirror pair order**: `(left.left, right.right)` followed by `(left.right, right.left)`.

```java
public boolean isSymmetric(TreeNode root) {
    if (root == null) return true;

    Queue<TreeNode> queue = new LinkedList<>();
    queue.add(root.left);
    queue.add(root.right);

    while (!queue.isEmpty()) {
        TreeNode left = queue.poll();
        TreeNode right = queue.poll();

        if (left == null && right == null) continue;
        if (left == null || right == null) return false;
        if (left.val != right.val) return false;

        queue.add(left.left);
        queue.add(right.right);
        queue.add(left.right);
        queue.add(right.left);
    }
    return true;
}
```

---

## Part II — Depth-First Search (DFS) Pattern

When problems explore **top-to-bottom** or build parent answers from subtrees **bottom-up**, pick the DFS order based on *when* the current node acts:
- **Pre-Order (`Node → Left → Right`):** Act on the node **before** descending (top-down bounds, rewiring `current.left` before moving down, reconstructing roots from arrays).
- **In-Order (`Left → Node → Right`):** Visits a BST in **sorted ascending order** (`1, 2, 3, ...`) — ideal for finding smallest / kth-smallest elements.
- **Post-Order (`Left → Right → Node`):** Solve **both subtrees first**, then compute the parent's answer (heights, depths, diameters, inverting subtrees, or safely deleting a tree bottom-up so child references aren't leaked before freeing the root).

---

### Problem 10: Diameter of Binary Tree (LC #543 — Google, Amazon, Meta)

The **diameter** is the longest path (number of **edges**) between any two nodes — and crucially, **it may NOT pass through the root**!

At every node, the longest path passing *through* that node has length `leftHeight + rightHeight + 1` nodes (or `leftHeight + rightHeight` edges). Using **Post-Order DFS**, compute `height(node)` once (`O(N)`), updating a global `diameter` at every node as recursion unwinds:

```java
int diameter = 0;

public int diameterOfBinaryTree(TreeNode root) {
    height(root);
    return diameter - 1; // Convert node count on longest path to edge count
}

private int height(TreeNode node) {
    if (node == null) return 0;

    int leftHeight = height(node.left);
    int rightHeight = height(node.right);

    int dia = leftHeight + rightHeight + 1;
    diameter = Math.max(diameter, dia);

    return Math.max(leftHeight, rightHeight) + 1;
}
```

---

### Problem 11: Invert Binary Tree (LC #226 — Google)

*(Famous from Max Howell's Homebrew Google interview story!)*
Swap every node's left and right subtrees recursively using **Post-Order DFS**:
1. Invert `root.left` and get back its new root.
2. Invert `root.right` and get back its new root.
3. Swap `root.left = right; root.right = left;` and return `root`.

```java
public TreeNode invertTree(TreeNode root) {
    if (root == null) return null;

    TreeNode left = invertTree(root.left);
    TreeNode right = invertTree(root.right);

    root.left = right;
    root.right = left;
    return root;
}
```

Tracing `[4, 2, 7, 1, 3, 6, 9]`: `1` and `3` return untouched → `2` swaps them (`3, 1`) and returns → `6` and `9` return → `7` swaps them (`9, 6`) → root `4` swaps `2` and `7`, producing `[4, 7, 2, 9, 6, 3, 1]` in `O(N)` time and `O(H)` stack space!

---

### Problem 12: Maximum Depth of Binary Tree (LC #104 — Google)

The exact `height()` helper from Diameter without the global `diameter` check (`O(N)` time, `O(H)` space):

```java
public int maxDepth(TreeNode root) {
    if (root == null) return 0;
    int left = maxDepth(root.left);
    int right = maxDepth(root.right);
    return Math.max(left, right) + 1;
}
```

---

### Problem 13: Convert Sorted Array to BST (LC #108 — Meta)

Already solved directly in [Lesson 3.1 (`populateSorted`)](/notes/binary-trees-introduction-traversals-and-bst): pick `mid = start + (end - start) / 2` as root and recursively build `left` (`[start, mid - 1]`) and `right` (`[mid + 1, end]`) in `O(N)` time!

---

### Problem 14: Flatten Binary Tree to Linked List (LC #114 — Meta)

Flatten `root` in-place into a right-skewed chain (`left = null`, `right = next`) following **Pre-Order traversal** (`1 → 2 → 3 → 4 → 5 → 6`).
- **Naive `O(N)` space approach:** Run Pre-Order into a `Queue`, then link every node's `.right` to the next item and `.left = null`.
- **Optimal `O(1)` space approach:** Look at the diagram instead of overthinking! At `current`: if `current.left != null`, find the **rightmost node `temp`** inside `current.left`, attach `temp.right = current.right`, swing `current.right = current.left`, set `current.left = null`, and advance `current = current.right`.

![Flatten Binary Tree to Linked List in O(1) Space using Rightmost Node](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_dfs-flatten-in-place.svg)

```java
public void flatten(TreeNode root) {
    TreeNode current = root;
    while (current != null) {
        if (current.left != null) {
            TreeNode temp = current.left;
            while (temp.right != null) {
                temp = temp.right;
            }
            temp.right = current.right;
            current.right = current.left;
            current.left = null;
        }
        current = current.right;
    }
}
```

---

### Problem 15: Validate Binary Search Tree (LC #98 — Amazon, Google)

**Common Trap:** Checking only `node.left.val < node.val < node.right.val` is **wrong**! A node deep inside `6`'s left subtree (say `9` as `4`'s right child) is `> 4` locally yet **invalid** because it violates ancestor `6`!

Use **Pre-Order DFS** with top-down bounds **`(Integer low, Integer high)`**:
- Root starts unbounded: `(null, null)`.
- Moving **left** tightens the upper ceiling: `high = node.val`.
- Moving **right** tightens the lower floor: `low = node.val`.

![Validate BST Top-Down Range Bounds (low, high)](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_dfs-validate-bst-bounds.svg)

```java
public boolean isValidBST(TreeNode root) {
    return helper(root, null, null);
}

private boolean helper(TreeNode node, Integer low, Integer high) {
    if (node == null) return true;

    if (low != null && node.val <= low) return false;
    if (high != null && node.val >= high) return false;

    boolean leftTree = helper(node.left, low, node.val);
    boolean rightTree = helper(node.right, node.val, high);

    return leftTree && rightTree;
}
```

---

### Problem 16: Lowest Common Ancestor of a Binary Tree (LC #236 — Amazon)

Find the deepest node `anc` that has both `p` and `q` as descendants (allowing a node to be an ancestor of itself).

Using **Pre-Order early stop + bottom-up merge**:
- The moment `root == p || root == q`, **return `root` immediately** without recursing deeper (if the second target sits inside this node's subtree, this node *already* is the LCA!).
- Otherwise query `left` and `right`:
  - Both non-null? One target was found on each side → **current `root` is the LCA!**
  - Only one side non-null? Propagate that non-null node upward (`left == null ? right : left`).

![Lowest Common Ancestor Two Cases: Split Across Subtrees vs Descendant of Self](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_dfs-lca-cases.svg)

```java
public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null) return null;
    if (root == p || root == q) return root;

    TreeNode left = lowestCommonAncestor(root.left, p, q);
    TreeNode right = lowestCommonAncestor(root.right, p, q);

    if (left != null && right != null) return root;
    return left == null ? right : left;
}
```

---

### Problem 17: Kth Smallest Element in a BST (LC #230 — Meta, Amazon, Google)

**Clue:** *"kth smallest in a BST."*
Remember: **In-Order traversal (`Left → Node → Right`)** visits a BST in ascending sorted order! Increment a counter as each node is visited in-order, stopping and returning immediately the moment `count == k` (zero extra `ArrayList` needed):

```java
int count = 0;

public int kthSmallest(TreeNode root, int k) {
    return helper(root, k).val;
}

private TreeNode helper(TreeNode root, int k) {
    if (root == null) return null;

    TreeNode left = helper(root.left, k);
    if (left != null) return left; // Answer already found in left subtree!

    count++;
    if (count == k) return root;

    return helper(root.right, k);
}
```

---

### Problem 18: Construct Binary Tree from Preorder & Inorder Traversal (LC #105 — Amazon)

**Given:** `preorder = [3, 9, 20, 15, 7]` and `inorder = [9, 3, 15, 20, 7]`.

Look at what both arrays hand us directly:
1. **`preorder[0]` (`3`) is ALWAYS the root** of the current (sub)tree (`Node → Left → Right`).
2. Locate `3` at `index` (`1`) inside `inorder` (`Left → Node → Right`):
   - Everything **left of `index`** in `inorder` (`[0 .. index - 1]`, size `index`) forms the **left subtree** (`Arrays.copyOfRange(inorder, 0, index)`).
   - Take that exact same count (`index` elements) right after `preorder[0]` (`Arrays.copyOfRange(preorder, 1, index + 1)`) as the **left subtree's `preorder`**.
   - Everything after `index + 1` in both arrays forms the **right subtree**!

```java
public TreeNode buildTree(int[] preorder, int[] inorder) {
    if (preorder.length == 0) return null;

    int r = preorder[0];
    int index = 0;
    for (int i = 0; i < inorder.length; i++) {
        if (inorder[i] == r) {
            index = i;
            break;
        }
    }

    TreeNode node = new TreeNode(r);
    node.left = buildTree(
        Arrays.copyOfRange(preorder, 1, index + 1),
        Arrays.copyOfRange(inorder, 0, index)
    );
    node.right = buildTree(
        Arrays.copyOfRange(preorder, index + 1, preorder.length),
        Arrays.copyOfRange(inorder, index + 1, inorder.length)
    );
    return node;
}
```

*(Optimization note: slicing with `Arrays.copyOfRange` + linear scan takes `O(N²)` worst-case time and space; passing `(preStart, inStart, inEnd)` indices plus a `HashMap<Integer, Integer>` of `inorder` value → index reduces it to `O(N)` — and the exact same pattern works with Post-Order + In-Order!)*

---

### Problem 19: Serialize and Deserialize Binary Tree (LC #297 — Hard, Google, Meta, Amazon)

Convert any binary tree into a string/list (**`serialize`**) and reconstruct the exact original tree from it (**`deserialize`**).

**Why does a single plain traversal fail?**
As we saw in `#105`, knowing *just* `[2, 1, 4, 3, 5]` (In-Order without `null`s) is ambiguous — you cannot tell where `null` leaves end! You could store two arrays (`Preorder + Inorder`), **or better yet**, store **only Pre-Order WITH explicit `"null"` markers** in a single pass!

**Clever `O(N)` Deserialization Trick:**
If you call `list.remove(0)` from an `ArrayList` repeatedly during recursion, each removal shifts every remaining element left (`O(N²)` total). Instead, call **`Collections.reverse(list)` once** (`O(N)`) and pop from the **end** (`list.remove(list.size() - 1)`) in **`O(1)`** per node!

![Serialize and Deserialize Binary Tree in One Pass using Pre-Order Null Markers](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_serialize-deserialize-preorder.svg)

```java
// List-based codec core (as walked through step by step)
public List<String> serializeList(TreeNode root) {
    List<String> list = new ArrayList<>();
    serializeHelper(root, list);
    return list;
}

private void serializeHelper(TreeNode node, List<String> list) {
    if (node == null) {
        list.add("null");
        return;
    }
    list.add(String.valueOf(node.val));
    serializeHelper(node.left, list);
    serializeHelper(node.right, list);
}

public TreeNode deserializeList(List<String> list) {
    Collections.reverse(list); // Pop from back in O(1) instead of remove(0) O(N) shift!
    return deserializeHelper(list);
}

private TreeNode deserializeHelper(List<String> list) {
    String val = list.remove(list.size() - 1);
    if (val.equals("null")) {
        return null;
    }
    TreeNode node = new TreeNode(Integer.parseInt(val));
    node.left = deserializeHelper(list);
    node.right = deserializeHelper(list);
    return node;
}

// LeetCode String-signature wrappers (comma-separated):
public String serialize(TreeNode root) {
    return String.join(",", serializeList(root));
}

public TreeNode deserialize(String data) {
    List<String> tokens = new ArrayList<>(Arrays.asList(data.split(",")));
    return deserializeList(tokens);
}
```

---

### Problem 20: Path Sum (LC #112 — Amazon)

Determine whether there exists a **root-to-leaf** path whose node values add up to `targetSum`.

Walk top-down subtracting `root.val` from `sum`. You succeed only when you stand at a **leaf node** (`left == null && right == null`) whose value matches the remaining `sum`:

```java
public boolean hasPathSum(TreeNode root, int targetSum) {
    if (root == null) return false;
    if (root.val == targetSum && root.left == null && root.right == null) {
        return true;
    }
    return hasPathSum(root.left, targetSum - root.val)
        || hasPathSum(root.right, targetSum - root.val);
}
```

---

### Problem 21: Sum Root to Leaf Numbers (LC #129 — Google)

Each root-to-leaf path forms a multi-digit integer (e.g., `4 → 9 → 5` becomes `495`). Return the sum of all root-to-leaf numbers (`495 + 491 + 40 = 1026`).

Pass the running value downward as `sum = sum * 10 + node.val`, returning `sum` at every leaf and adding `left + right`:

```java
public int sumNumbers(TreeNode root) {
    return helperSum(root, 0);
}

private int helperSum(TreeNode node, int sum) {
    if (node == null) return 0;

    sum = sum * 10 + node.val;
    if (node.left == null && node.right == null) {
        return sum;
    }
    return helperSum(node.left, sum) + helperSum(node.right, sum);
}
```

---

### Problem 22: Binary Tree Maximum Path Sum (LC #124 — Hard, Meta)

Find the maximum sum along **any** valid path between two nodes (does not need to start at root or end at a leaf, and node values can be **negative**!).

Notice the exact analogy to **Diameter (`#543`)**:
1. Recursively compute the best downward path sum from `node.left` and `node.right`.
2. **Clamp negative contributions to `0`** (`Math.max(0, left)`) — why include a negative branch when you can stop at the node itself?
3. Update global `ans = Math.max(ans, left + right + node.val)` (`ans` initialized to **`Integer.MIN_VALUE`** so all-negative trees still work!).
4. Return **only ONE straight branch** (`Math.max(left, right) + node.val`) upward to the parent — a single path cannot fork at a node AND keep climbing through its parent!

![Maximum Path Sum Arch Sum vs Single Return Branch](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_max-path-sum-split.svg)

```java
int maxSum = Integer.MIN_VALUE;

public int maxPathSum(TreeNode root) {
    maxPathHelper(root);
    return maxSum;
}

private int maxPathHelper(TreeNode node) {
    if (node == null) return 0;

    int left = Math.max(0, maxPathHelper(node.left));
    int right = Math.max(0, maxPathHelper(node.right));

    int pathSum = left + right + node.val;
    maxSum = Math.max(maxSum, pathSum);

    return Math.max(left, right) + node.val;
}
```

---

### Problem 23: Check If Array Sequence Exists from Root to Leaf (`findPath`)

Given `root` and `int[] arr` (e.g. `[3, 9, 12, 8]`), return `true` if `arr` matches a complete root-to-leaf path (`O(N)` time, `O(H)` space):

```java
public boolean findPath(TreeNode node, int[] arr) {
    if (node == null) return arr.length == 0;
    return findPathHelper(node, arr, 0);
}

private boolean findPathHelper(TreeNode node, int[] arr, int index) {
    if (node == null) return false;
    if (index >= arr.length || node.val != arr[index]) return false;

    if (node.left == null && node.right == null && index == arr.length - 1) {
        return true;
    }
    return findPathHelper(node.left, arr, index + 1)
        || findPathHelper(node.right, arr, index + 1);
}
```

---

### Problem 24: Count All Paths Summing to Target — Anywhere (`Path Sum III`, LC #437)

Unlike Problem 20 (`root → leaf`), paths here can **start and end at any ancestor-descendant pair** along a downward trail!

As DFS walks top-down, push each visited `node.val` onto a shared `List<Integer> path`. At every node, walk **backward** up `path` using a `ListIterator` (`path.listIterator(path.size())`) to check every subpath ending at the *current* node without double-counting ancestor subpaths, recurse left + right, then **backtrack** (`path.remove(path.size() - 1)`) before unwinding!

```java
public int countPaths(TreeNode root, int sum) {
    List<Integer> path = new ArrayList<>();
    return countPathsHelper(root, sum, path);
}

private int countPathsHelper(TreeNode node, long sum, List<Integer> path) {
    if (node == null) return 0;

    path.add(node.val);
    int count = 0;
    long runningSum = 0;

    // Scan backward from current node toward root to count subpaths ending here
    ListIterator<Integer> itr = path.listIterator(path.size());
    while (itr.hasPrevious()) {
        runningSum += itr.previous();
        if (runningSum == sum) {
            count++;
        }
    }

    count += countPathsHelper(node.left, sum, path);
    count += countPathsHelper(node.right, sum, path);

    path.remove(path.size() - 1); // Backtrack before returning to sibling branch!
    return count;
}
```

*(Complexity: `O(N log N)` on balanced trees because `path` has height `log N`, and `O(N²)` worst-case on skewed chains; using `long runningSum` prevents 32-bit `int` overflow on LeetCode `#437`!)*

---

### Problem 25: Collect All Root-to-Leaf Target Paths (`Path Sum II`, LC #113)

Instead of returning a count, return `List<List<Integer>>` containing every root-to-leaf path matching `sum`. **Critical Java rule:** at a matching leaf, add **`new ArrayList<>(path)`** (a snapshot copy!), NOT `path` itself — otherwise backtracking (`path.remove(...)`) wipes out your saved results!

```java
public List<List<Integer>> pathSum(TreeNode root, int targetSum) {
    List<List<Integer>> paths = new ArrayList<>();
    List<Integer> path = new ArrayList<>();
    findPathsHelper(root, targetSum, path, paths);
    return paths;
}

private void findPathsHelper(TreeNode node, int sum, List<Integer> path, List<List<Integer>> paths) {
    if (node == null) return;

    path.add(node.val);
    if (node.val == sum && node.left == null && node.right == null) {
        paths.add(new ArrayList<>(path)); // Save a copy before backtracking!
    } else {
        findPathsHelper(node.left, sum - node.val, path, paths);
        findPathsHelper(node.right, sum - node.val, path, paths);
    }
    path.remove(path.size() - 1);
}
```

---

## Part III — Bonus Pattern: Iterative DFS Using an Explicit `Stack`

Just like BFS converts recursive level scans into an iterative `Queue`, **any recursive DFS can be written iteratively using an explicit `Stack<TreeNode>`** on the Heap — eliminating JVM `StackOverflowError` risk on deeply skewed trees (`~10⁴+` depth).

To print **Pre-Order (`Node → Left → Right`)** with a LIFO `Stack`, remember one rule: **push `right` FIRST, then `left`**, so `left` sits on top and pops next!

![Iterative Pre-Order DFS using an Explicit Stack](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.4_dfs-iterative-stack.svg)

```java
public void dfsStack(TreeNode node) {
    if (node == null) return;

    Stack<TreeNode> stack = new Stack<>();
    stack.push(node);

    while (!stack.isEmpty()) {
        TreeNode removed = stack.pop();
        System.out.print(removed.val + " ");

        if (removed.right != null) stack.push(removed.right); // Right first!
        if (removed.left != null)  stack.push(removed.left);  // Left on top!
    }
}
```

---

## 02. Master Complexity Cheat Sheet

| Problem | Pattern | Time | Extra Space | Key Insight |
|---|---|---|---|---|
| **Level Order (`#102`), Avg (`#637`), Right View (`#199`), Bottom-Up (`#107`)** | BFS (`Queue`) | `O(N)` | `O(N)` | Snapshot `levelSize = queue.size()` per level |
| **Level Order Successor** | BFS (`Queue`) | `O(N)` | `O(N)` | Enqueue `left`/`right` *before* checking `val == key` |
| **Zigzag Level Order (`#103`)** | BFS (`Deque`) | `O(N)` | `O(N)` | Reverse mode: `pollLast()` + `addFirst(right)` then `left` |
| **Next Right Pointers (`#116`)** | BFS (`leftMost`) | `O(N)` | **`O(1)`** | Walk level `L` via `.next` while linking `L + 1` |
| **Symmetric Tree (`#101`)** | BFS (`Queue`) | `O(N)` | `O(N)` | Push `null`s too; enqueue `(l.left, r.right, l.right, r.left)` |
| **Diameter (`#543`), Invert (`#226`), Max Depth (`#104`)** | Post-Order DFS | `O(N)` | `O(H)` | Solve `left` and `right` subtrees before parent |
| **Flatten Tree (`#114`)** | Pre-Order Morris | `O(N)` | **`O(1)`** | Attach `current.right` to rightmost of `current.left` |
| **Validate BST (`#98`)** | Pre-Order Bounds | `O(N)` | `O(H)` | Pass `(low, high)` ancestor `Integer` bounds |
| **LCA (`#236`)** | Pre/Post DFS | `O(N)` | `O(H)` | Return early on `p`/`q`; `root` if both sides non-null |
| **Kth Smallest BST (`#230`)** | In-Order DFS | `O(N)` | `O(H)` | Stop at `count == k` during ascending In-Order |
| **Build from Pre + In (`#105`)** | Pre-Order D&C | `O(N²)` (`O(N)` w/ map) | `O(N²)` (`O(N)`) | `pre[0]` splits `inorder` into `[0..idx-1]` & `[idx+1..]` |
| **Serialize & Deserialize (`#297`)** | Pre-Order + `null` | `O(N)` | `O(N)` | Reverse list + remove from back in `O(1)` |
| **Path Sum (`#112`), Sum Root-to-Leaf (`#129`), `findPath`** | Top-Down DFS | `O(N)` | `O(H)` | Subtract or `* 10 + val`; check leaf `left == null && right == null` |
| **Maximum Path Sum (`#124`)** | Post-Order DFS | `O(N)` | `O(H)` | Clamp negatives to `0`; update global arch, return 1 branch |
| **Path Sum III (`#437`), Path Sum II (`#113`)** | DFS + Backtrack | `O(N log N)`–`O(N²)` | `O(H)` | Backward scan / `new ArrayList<>(path)`; remove last on unwind |
| **Iterative DFS (`dfsStack`)** | Explicit `Stack` | `O(N)` | `O(H)` | Push `right` BEFORE `left` for Pre-Order pop order |

---

## 03. Check Your Understanding

:::solution{title="Question 1: Why does Zigzag BFS (`#103`) call `deque.addFirst(right)` BEFORE `deque.addFirst(left)` when `reverse == true`?"}
Because items inserted via `addFirst()` push earlier items deeper toward the middle of the deque! Calling `addFirst(right)` then `addFirst(left)` leaves `left` at the very front and `right` immediately behind it — preserving exact left-to-right ordering at the front for the next normal (`reverse == false`) level.
:::

:::solution{title="Question 2: In Serialize/Deserialize (`#297`), why do we store `\"null\"` markers AND call `Collections.reverse(list)` before rebuilding?"}
1. Storing explicit `"null"` leaves removes structural ambiguity so **one** Pre-Order stream uniquely reconstructs the tree without needing a second In-Order array.
2. Calling `list.remove(0)` on an `ArrayList` shifts the rest of the array left (`O(N)` per removal → `O(N²)` total); reversing once (`O(N)`) lets every recursive call pop the next token from the **back** (`list.remove(list.size() - 1)`) in **`O(1)`**!
:::

:::solution{title="Question 3: In Path Sum II (`#113`), what bug happens if you write `paths.add(path);` instead of `paths.add(new ArrayList<>(path));`?"}
`path` is a single shared `ArrayList` reference mutated during backtracking (`path.remove(path.size() - 1)`). Passing `path` directly stores a pointer to that list — which finishes **completely empty `[]`** once recursion unwinds back to `main`! Creating `new ArrayList<>(path)` snapshots the matching elements safely.
:::

---

## 04. Practice Action Plan

- [ ] Write **LC #102** from scratch, then derive **LC #637**, **LC #199**, and **LC #107** by modifying only the inner-level accumulator.
- [ ] Practice both `O(1)` pointer-rewiring classics (**LC #116 Next Right Pointers** and **LC #114 Flatten Tree**) and **Serialize/Deserialize (`LC #297`)** with comma-joined strings.
- [ ] Trace **Max Path Sum (`LC #124`)** on an all-negative tree (`[-3, -1, -5]`) and verify why `Integer.MIN_VALUE` plus clamping subtrees to `0` produces `-1`.
- [ ] Code **Path Sum III (`LC #437`)** with backtracking + backward `ListIterator`, and convert recursive Pre-Order into `dfsStack` pushing `right` before `left`.
- [ ] **Coming Later:** **Heaps (Priority Queue)**, **HashMap Advanced Tree Questions** (**Vertical Order `#987`**, **Word Ladder `#127`**, `O(N)` **Build Tree `#105`**), and **Dynamic Programming / Graphs**!
