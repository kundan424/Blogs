---
title: "Binary Trees Deep Dive: Anatomy, Properties, Custom Implementation, Binary Search Trees & DFS Traversals"
slug: "binary-trees-introduction-traversals-and-bst"
subject: "data-structures-algorithms"
abstract: "Master Trees from scratch: why Binary Trees & BSTs dominate FAANG interviews, core tree terminology & mathematical proofs, Linked vs. Sequential (array) memory representations, full Java implementations of BinaryTree (populate, display, prettyDisplay) and BST (insert, balanced check, populateSorted), and Pre-Order, In-Order, and Post-Order traversals with exact interview use cases."
tags:
  - dsa
  - binary-trees
  - binary-search-tree
  - tree-traversal
  - recursion
  - data-structures
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "38m read"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.1"
---

## 01. Why Trees Are the #1 Interview Data Structure

When preparing for software engineering internships or full-time interviews at **Google, Meta, Amazon, and Microsoft**, no single data structure appears more consistently than **Trees**. Once you understand the underlying patterns, tree problems become surprisingly predictable because almost every tree solution boils down to two foundational prerequisites:

1. **Recursion (Primary):** A tree is a self-similar structure—every child of a node is itself the root of a smaller tree. If you haven't built strong recursion intuition yet, review [Module 01: Introduction to Recursion](/notes/recursion-introduction-call-stack-and-recurrence-relations) first.
2. **Object-Oriented Programming & Linked Nodes:** Just like in [Module 02: Linked Lists](/notes/linked-list-singly-doubly-circular-implementation), a tree is made of Heap-allocated `Node` objects wired together by references.

```java
// Linked List Node: 1 outgoing pointer
class ListNode {
    int value;
    ListNode next;
}

// Binary Tree Node: 2 outgoing pointers
class TreeNode {
    int value;
    TreeNode left;
    TreeNode right;
}
```

### Why Do We Use Trees?

| Advantage / Use Case | What It Gives Us |
| :--- | :--- |
| **`O(log N)` Operations** | In a balanced **Binary Search Tree (BST)**, inserting, deleting, and finding values takes `O(log N)` comparisons instead of `O(N)` linear scans. |
| **Ordered Storage** | BSTs keep data naturally partitioned (`left < node < right`), allowing fast range queries and sorted iteration without full array re-sorting. |
| **Dynamic & Cost-Efficient** | Nodes are allocated dynamically on demand—unlike arrays, you never hit capacity or copy elements into a resized array. |
| **File Systems & Databases** | Directories/files form parent-child trees; database engines rely on balanced trees (**B-Trees / AVL**) for millisecond disk and index lookups. |
| **Networking, Math & ML** | Used in **network routing/pathfinding**, **mathematical expression trees**, **Decision Trees** in Machine Learning, and **Huffman coding** for lossless file/image compression. |
| **Bridge to Heaps & Graphs** | Trees are **Directed Acyclic Graphs (DAGs)** with no cycles—making them the stepping stone to **Binary Heaps**, **Segment Trees**, and general **Graph algorithms**. |

:::note{title="The #1 Limitation: Unbalanced Trees"}
Calling a structure a "Binary Tree" or "BST" does **not** automatically guarantee `O(log N)` speed! If you insert already-sorted numbers (`10 → 15 → 20 → 22 → 30 → 40`) naively into a BST, every node only gets a right child. You end up with a **skewed tree** (a glorified Linked List) where searching for `45` degrades to **`O(N)`**. Solving this requires **Self-Balancing Binary Trees** like **AVL** and **Red-Black Trees** (covered in the next lesson).
:::

---

## 02. Binary Tree Anatomy, 6 Classifications & Mathematical Properties

![Binary Trees: Anatomy, Terminology, 6 Tree Types & Key Formulas](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.1_binary-tree-properties-and-types.svg)

### Core Terminology

- **Size:** Total number of nodes in the tree.
- **Edge:** The connecting link between a parent node and a child node.
- **Parent, Child & Siblings:** If node `P` points to `C`, `P` is the parent and `C` is the child. Nodes sharing the same parent (e.g., `6` and `9` under `15`) are **siblings**.
- **Leaf Node:** A node at the bottom with **zero children** (`left == null && right == null`).
- **Height:** The **maximum number of edges** on any downward path from that node to a leaf node. A leaf has height `0`; an empty (`null`) reference has height `-1`.
- **Level (Depth):** How far down a node sits from the root: `level(u) = height(root) - height(u)` along the root path (equivalently, edges from `root` to `u`). The **root node is always at Level `0`**.
- **Ancestor & Descendant:** Any node `A` on the path from `root` to `B` is an **ancestor** of `B`, and `B` is a **descendant** of `A`.
- **Degree:** Number of children a node has (`0`, `1`, or `2` in a Binary Tree). The degree of a tree is the maximum degree among all its nodes.

### The 6 Types of Binary Trees

1. **Complete Binary Tree:** Every level is completely filled except possibly the last level, and the last level is filled strictly from **left to right** (no gaps on the left). *Used to implement **Binary Heaps**.*
2. **Full (Strict) Binary Tree:** Every node has strictly **`0` or `2` children**—never a single child. *Used in **Huffman coding** and **Segment Trees**.*
3. **Perfect Binary Tree:** All internal nodes have `2` children **and** all leaf nodes sit on the **exact same level** (maximum possible nodes for that height).
4. **Height-Balanced Binary Tree:** For every node, the height difference between left and right subtrees stays bounded (typically `<= 1`), ensuring `O(log N)` height (e.g., **AVL** & **Red-Black Trees**).
5. **Skewed Binary Tree:** Every node has only `1` child, forming a straight chain of height `O(N)` just like a Linked List.
6. **Ordered Binary Tree:** Every node obeys a structural value invariant—most famously the **Binary Search Tree (`left < node < right`)**.

### 5 Mathematical Properties You Will Use in Interviews

Let `h` be the height of a tree (edges from root to deepest leaf):

1. **Nodes at Level `i` & Perfect Tree Total:** At Level `0` there is `1 = 2⁰` node, Level `1` has `2 = 2¹`, Level `2` has `4 = 2²`, doubling at every level (`2ⁱ` nodes at level `i`). Summing the geometric progression `2⁰ + 2¹ + ... + 2ʰ` gives:
   `Total Nodes (Perfect) = 2^(h+1) - 1`
2. **Leaves vs. Internal Nodes (Perfect Tree):** Since all leaves sit at the bottom level `h`:
   `Leaf Nodes = 2ʰ`,  `Internal Nodes = (2^(h+1) - 1) - 2ʰ = 2ʰ - 1`
3. **Minimum Levels / Height for `N` Nodes (or `N` Leaves):** Solving `N ≈ 2^(h+1) - 1` for `h` (taking `log₂` on both sides) proves why balanced trees achieve logarithmic depth:
   `Minimum Levels = ⌊log₂(N)⌋ + 1  ⟹  H_min = Θ(log N)`
4. **Strict Binary Tree Induction Identity:** In any Strict Binary Tree (only `0` or `2` children):
   `Leaf Nodes = Internal Nodes + 1`
   *Proof by induction:* Turning any existing leaf into an internal node removes `1` leaf and adds `1` internal node, while attaching its `2` new children adds `2` leaves—a net change of `+1` leaf and `+1` internal node, preserving the `+1` difference forever.
5. **General Binary Tree Degree-2 Identity:** In **any** binary tree, counting nodes with `2` children determines the exact leaf count:
   `Leaf Nodes = 1 + (Nodes with 2 Children)`

---

## 03. Memory Representations & Building `BinaryTree.java`

### Linked vs. Sequential (Array) Representation

1. **Linked Representation (`Node` Objects + References):** Each node stores `value`, `left`, and `right` pointers in Heap memory. Ideal for general **Binary Trees** and **BSTs**, where nodes can be sparse (`null` holes anywhere) without wasting memory.
2. **Sequential Representation (Level-Order Array):** Places level-order nodes at indices `0, 1, 2, ...` (`left = 2i + 1`, `right = 2i + 2`). Requires fixed sizing and wastes slots on `null` holes in sparse trees—so we skip it for general trees and save it for **Complete Trees (Heaps)** and **Strict Trees (Segment Trees)** where nulls don't break indexing.

### Custom `BinaryTree.java` (`populate`, `display`, `prettyDisplay`)

When inserting into a plain Binary Tree (without BST ordering rules), recursion handles tree construction cleanly: create a node, ask whether to attach a `left` child (and recurse on it), then ask whether to attach a `right` child (and recurse on it).

To visualize the hierarchy in the console, `prettyDisplay()` prints the tree rotated **90° counter-clockwise**—traversing **`right` → `node` (with level indentation) → `left`** so the right branch renders at the top, the root on the far left, and the left branch below:

```java
import java.util.Scanner;

public class BinaryTree {

    public BinaryTree() {
    }

    private static class Node {
        int value;
        Node left;
        Node right;

        public Node(int value) {
            this.value = value;
        }
    }

    private Node root;

    // 1. Build the tree interactively via recursion
    public void populate(Scanner scanner) {
        System.out.println("Enter the root Node: ");
        int value = scanner.nextInt();
        root = new Node(value);
        populate(scanner, root);
    }

    private void populate(Scanner scanner, Node node) {
        System.out.println("Do you want to enter left of " + node.value + "?");
        boolean left = scanner.nextBoolean();
        if (left) {
            System.out.println("Enter the value of the left of " + node.value + ":");
            int value = scanner.nextInt();
            node.left = new Node(value);
            populate(scanner, node.left);
        }

        System.out.println("Do you want to enter right of " + node.value + "?");
        boolean right = scanner.nextBoolean();
        if (right) {
            System.out.println("Enter the value of the right of " + node.value + ":");
            int value = scanner.nextInt();
            node.right = new Node(value);
            populate(scanner, node.right);
        }
    }

    // 2. Indented pre-order display
    public void display() {
        display(this.root, "");
    }

    private void display(Node node, String indent) {
        if (node == null) {
            return;
        }
        System.out.println(indent + node.value);
        display(node.left, indent + "\t");
        display(node.right, indent + "\t");
    }

    // 3. Pretty 90-degree rotated tree display (Right -> Node -> Left)
    public void prettyDisplay() {
        prettyDisplay(root, 0);
    }

    private void prettyDisplay(Node node, int level) {
        if (node == null) {
            return;
        }

        prettyDisplay(node.right, level + 1);

        if (level != 0) {
            for (int i = 0; i < level - 1; i++) {
                System.out.print("|\t\t");
            }
            System.out.println("|------->" + node.value);
        } else {
            System.out.println(node.value);
        }

        prettyDisplay(node.left, level + 1);
    }
}
```

:::tip{title="Tracing `prettyDisplay` on `[Root=15, Left=6(8(R=10), 14), Right=9]`"}
1. `prettyDisplay(15, 0)` recurses all the way right first (`15 → 9 → null`).
2. `9` returns from `null`, prints `|------->9` at `level = 1`, then checks its `null` left child and pops back to `15`.
3. `15` sits at `level == 0`, so it prints `15` directly on the left margin, then recurses into `left = 6` (`level = 1`), which dives into `6.right = 14` (`|		|------->14`), prints `|------->6`, and finishes with `8` and `10`:
```text
|------->9
15
|		|------->14
|------->6
|		|		|------->10
|		|------->8
```
:::

---

## 04. Binary Search Trees (BST) from Scratch

![Binary Search Trees (BST) & Recursive DFS Traversals](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.1_bst-operations-and-dfs-traversals.svg)

A **Binary Search Tree (BST)** enforces a strict invariant on every single node:
- **Every value in `node.left` subtree `< node.value`**
- **Every value in `node.right` subtree `> node.value`**

Because of this invariant, inserting or searching **never compares sideways across siblings**. At every level, you make **at most 1 comparison** and branch strictly left or right—so on a height-balanced BST of height `log₂(N)`, both `insert` and `search` run in **`O(log N)`** time!

### The Recursive `return Node` Insertion Pattern

Just like recursive linked list insertion, how do we attach a newly created node at the bottom without mutating existing parent pointers on the way up? **Have every recursive call return its `Node`:**

- If `node == null`, we found the empty slot—construct and return `new Node(value)`.
- Otherwise, `node.left = insert(value, node.left)` (or `node.right = ...`) assigns the returned reference, updates `node.height`, and returns `node` unchanged so existing ancestor links remain completely intact!

### Balance Verification (`balanced()`) & Sorted Input Trap

A tree is **height-balanced** if **every** node satisfies `Math.abs(height(node.left) - height(node.right)) <= 1`, checked recursively across all left and right subtrees. Notice the convention `height(null) = -1`: a leaf node with two `null` children computes `Math.max(-1, -1) + 1 = 0`, and a parent with one leaf (`0`) and one `null` (`-1`) has `|0 - (-1)| = 1 <= 1` (balanced!).

What if someone feeds an already-sorted array `[1, 2, 3, 4, 5, 6, 7]` into `populate()`? Calling regular `insert()` produces a right-skewed `O(N)` chain. Until we build **self-balancing AVL trees** in the next lesson, **`populateSorted(nums, start, end)`** fixes sorted arrays cleanly by inserting the **middle element `nums[mid]`** first and recursing on `[start .. mid)` and `[mid + 1 .. end)`—building a balanced BST in **`O(N log N)`** time.

### Complete `BST.java` Implementation

```java
public class BST {

    public class Node {
        private int value;
        private Node left;
        private Node right;
        private int height;

        public Node(int value) {
            this.value = value;
        }

        public int getValue() {
            return value;
        }
    }

    private Node root;

    public BST() {
    }

    public int height(Node node) {
        if (node == null) {
            return -1;
        }
        return node.height;
    }

    public boolean isEmpty() {
        return root == null;
    }

    // Single value insertion
    public void insert(int value) {
        root = insert(value, root);
    }

    private Node insert(int value, Node node) {
        if (node == null) {
            return new Node(value);
        }

        if (value < node.value) {
            node.left = insert(value, node.left);
        } else if (value > node.value) {
            node.right = insert(value, node.right);
        }

        // Update height bottom-up as recursion unwinds
        node.height = Math.max(height(node.left), height(node.right)) + 1;
        return node;
    }

    // Batch insert unsorted array
    public void populate(int[] nums) {
        for (int num : nums) {
            this.insert(num);
        }
    }

    // Balanced insert for pre-sorted arrays: O(N log N)
    public void populateSorted(int[] nums) {
        populateSorted(nums, 0, nums.length);
    }

    private void populateSorted(int[] nums, int start, int end) {
        if (start >= end) {
            return;
        }

        int mid = start + (end - start) / 2;
        this.insert(nums[mid]);
        populateSorted(nums, start, mid);
        populateSorted(nums, mid + 1, end);
    }

    // Verify height balance at every node in the tree
    public boolean balanced() {
        return balanced(root);
    }

    private boolean balanced(Node node) {
        if (node == null) {
            return true;
        }
        return Math.abs(height(node.left) - height(node.right)) <= 1
                && balanced(node.left)
                && balanced(node.right);
    }

    public void display() {
        display(this.root, "Root Node: ");
    }

    private void display(Node node, String details) {
        if (node == null) {
            return;
        }
        System.out.println(details + node.value);
        display(node.left, "Left child of " + node.value + " : ");
        display(node.right, "Right child of " + node.value + " : ");
    }
}
```

---

## 05. Recursive Tree Traversals (Pre-Order, In-Order, Post-Order)

Nearly `99%` of tree interview questions reduce to **DFS (Depth-First Search)** or **BFS (Breadth-First Search)**. In this lesson we master the **3 classic recursive DFS traversals** (each running in **`O(N)`** time since every node is visited once). We will dive deep into **BFS** and **DFS** interview patterns in dedicated upcoming lessons.

Suppose our tree has Root `10`, Left child `20` (with children `15` and `13`), and Right child `12`:

### 1. Pre-Order Traversal (`Node → Left → Right`)
Process the current node **first**, then recurse left, then recurse right.
- **Output on sample tree:** `[10, 20, 15, 13, 12]`
- **When to use it:** Evaluating **mathematical expressions**, **cloning/copying** a binary tree, or **serializing** a tree into a string/array and reconstructing it back.

### 2. In-Order Traversal (`Left → Node → Right`)
Recurse all the way left, print the current node, then recurse right.
- **Output on sample tree:** `[15, 20, 13, 10, 12]`
- **When to use it:** On any **Binary Search Tree**, In-Order traversal visits every single element in **strictly sorted ascending order**!

### 3. Post-Order Traversal (`Left → Right → Node`)
Process both subtrees completely before touching the parent node.
- **Output on sample tree:** `[15, 13, 20, 12, 10]`
- **When to use it:** **Deleting a binary tree** (you cannot orphan children before freeing them), and **bottom-up calculations** such as **height** or **tree diameter** where a node's answer depends on both child subtrees returning first.

### Traversal Methods in `BinaryTree.java`

Notice that all three traversals share the exact same recursion skeleton—only the position of `System.out.print(...)` moves!

```java
    public void preOrder() {
        preOrder(root);
    }

    private void preOrder(Node node) {
        if (node == null) {
            return;
        }
        System.out.print(node.value + " ");
        preOrder(node.left);
        preOrder(node.right);
    }

    public void inOrder() {
        inOrder(root);
    }

    private void inOrder(Node node) {
        if (node == null) {
            return;
        }
        inOrder(node.left);
        System.out.print(node.value + " ");
        inOrder(node.right);
    }

    public void postOrder() {
        postOrder(root);
    }

    private void postOrder(Node node) {
        if (node == null) {
            return;
        }
        postOrder(node.left);
        postOrder(node.right);
        System.out.print(node.value + " ");
    }
```

---

## 06. Complexity & Summary Cheat Sheet

| Structure / Operation | Balanced Time | Skewed Worst-Case | Space (Stack / Heap) |
| :--- | :--- | :--- | :--- |
| **`BinaryTree.populate`** | `O(N)` | `O(N)` | `O(H)` recursion stack + `O(N)` nodes |
| **`BST.insert` / Search** | `O(log N)` | `O(N)` | `O(H)` stack (`O(log N)` balanced) |
| **`BST.populateSorted`** | `O(N log N)` | `O(N log N)` (stays balanced!) | `O(log N)` stack + `O(N)` nodes |
| **`BST.balanced`** | `O(N)` (`O(1)` per stored height) | `O(N)` | `O(H)` recursion stack |
| **`preOrder` / `inOrder` / `postOrder`** | `O(N)` | `O(N)` | `O(H)` recursion stack |

---

## 07. Check Your Understanding

:::solution{title="Question 1: Why does `height(null)` return `-1` inside `BST.java` instead of `0`?"}
Because height counts the **number of edges** from a node to its deepest leaf! A leaf node has no children (`node.left == null`, `node.right == null`). By returning `-1` for `null`, the height update formula `Math.max(height(left), height(right)) + 1` computes `Math.max(-1, -1) + 1 = 0` for every leaf node automatically—and `Math.abs(height(left) - height(right))` accurately measures a 1-edge imbalance as `|0 - (-1)| = 1 <= 1`.
:::

:::solution{title="Question 2: In `BST.insert(value, node)`, if `node.left` already points to `10`, won't `node.left = insert(value, node.left)` overwrite it?"}
No! Every non-null node reaches the bottom of `insert(value, node)` and executes `return node;`. Only when `insert` finally lands on a `null` child pointer does it return `new Node(value)`. So every existing ancestor along the search path simply re-assigns `node.left = node.left` (no structural change) while refreshing its `node.height` on unwind.
:::

:::solution{title="Question 3: Which traversal order should you reach for when deleting nodes or computing tree diameter, and why?"}
**Post-Order (`Left → Right → Node`)**. You cannot compute a parent node's height/diameter—or safely free a parent node from memory—until both its `left` and `right` subtrees have finished returning their results (or been deleted first).
:::

---

## 08. Practice Action Plan

- [ ] Trace `BinaryTree.prettyDisplay()` on pen and paper for a 6-node tree to see how `right → node → left` + `level` produces a clean horizontal tree.
- [ ] Run `BST.populate` on `[5, 2, 7, 1, 4, 6, 9, 8, 3, 10]` and verify `balanced()`, then run `BST.populate` vs. `BST.populateSorted` on `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` to see how `balanced()` flips from `false` to `true`.
- [ ] Trace the manual Call Stack of `preOrder`, `inOrder`, and `postOrder` on `[10, 20(15, 13), 12]`, and check that `inOrder()` prints the BST `[1..10]` in ascending order.
- [ ] **Up Next:** Continue to [Lesson 3.2: Self-Balancing Binary Trees (AVL)](/notes/avl-trees-rotations-and-self-balancing-bst)—automatic rotations so every BST stays `O(log N)` regardless of insertion order!
