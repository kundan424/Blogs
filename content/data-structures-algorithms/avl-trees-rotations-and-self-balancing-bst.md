---
title: "Self-Balancing Binary Trees (AVL): Balance Factors, All 4 Rotation Cases & Full Java Implementation"
slug: "avl-trees-rotations-and-self-balancing-bst"
subject: "data-structures-algorithms"
abstract: "Stop memorizing rotation diagrams—understand AVL Trees from first principles: why naive BSTs collapse to O(N) on sequential data, the formal definition of tree balance, the 3-step bottom-up rebalancing algorithm, all 4 rotation cases (LL, LR, RR, RL) with full pointer-rewiring traces, O(log N) complexity proof, and complete AVL.java code tested on 1,000 sequential insertions."
tags:
  - dsa
  - avl-tree
  - self-balancing-bst
  - binary-search-tree
  - binary-trees
  - recursion
  - java
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
readTime: "34m read"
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
  lesson: "3.2"
---

## 01. Why Plain Binary Search Trees Break & What "Balanced" Means

In [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst), we built a Binary Search Tree (`BST.java`) where every lookup, insertion, and deletion runs in **`O(log N)`**—**as long as the tree stays balanced**.

Watch what happens if you insert values in ascending order (`5 → 7 → 9 → 11 → 13`):
- `5` becomes `root`.
- `7 > 5` goes right; `9 > 7` goes right; `11 > 9` goes right; `13 > 11` goes right.
- Searching for `13` now traverses all `N` nodes—degrading from **`O(log N)` to `O(N)`** and turning your BST into a glorified Linked List!

### Formal Definition of a Balanced Tree

A binary tree is **height-balanced** if and only if, for **every single node** in the tree:

:::formula{title="Height-Balance Invariant"}
| height(left) - height(right) | ≤ 1
:::

Equivalently, the **balance factor** `height(left) - height(right)` at every node must be strictly **`-1`, `0`, or `+1`**:
- If `left` subtree has height `2` and `right` subtree has height `1` (`2 - 1 = +1`), that node is **balanced**.
- If `left` subtree has height `3` and `right` has height `1` (`3 - 1 = +2`), or `left` is empty (`-1`) while `right` has height `1` (`-1 - 1 = -2`, or `0 - 3 = -3` on a `3`-node chain), that node is **unbalanced**.

:::note{title="Meet AVL Trees (Adelson-Velsky & Landis)"}
Instead of forcing users to feed pre-sorted arrays into `populateSorted()`, an **AVL Tree** lets you insert values in **any** order (`5, 7, 9, 11, 13...`). Whenever an insertion breaks the `|h(L) - h(R)| <= 1` rule, the AVL tree automatically restructures the broken subtree using **rotations** so the height stays locked at **`O(log N)`**.
:::

---

## 02. The 3-Step AVL Algorithm & Why Bottom-Up Solves Everything

People often feel intimidated by AVL trees because there are several moving parts—**2 primitive rotations** (`rightRotate` and `leftRotate`) combined into **4 rules** (`LL`, `LR`, `RR`, `RL`). Don't memorize them blindly! Notice the single invariant that makes everything click:

> **Key Intuition:** Before you insert a new node `N` into an AVL tree of `100` nodes, **all `100` existing nodes are already balanced**. When `N` arrives, only ancestors along the insertion path can increase in height. As soon as you walk **bottom-up** from `N`, locate the **first unbalanced ancestor `P`**, and fix that subtree, `P`'s height returns to its pre-insert height—so every ancestor above `P` automatically stays balanced!

### The 3-Step Algorithm
1. **Insert node `N` normally** using standard BST comparison (`<` left, `>` right).
2. **Walk bottom-up from `N`** (naturally happens as recursive `insert()` unwinds!) to find the **first ancestor node `P`** whose `|h(left) - h(right)| > 1`.
3. **Rebalance `P`'s subtree** using **one of the 4 rotation cases** (`LL`, `LR`, `RR`, `RL`) determined by the **child `C`** and **grandchild `G`** lying along the path down toward `N`.

---

## 03. Fundamental Rotations & Pointer Rewiring (`rightRotate` / `leftRotate`)

![AVL Mechanics: Pointer Rewiring, BST Invariant & O(log N) Guarantee](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.2_avl-pointer-rewiring-and-algorithm.svg)

Look at any parent-child pair `(P, C)` with three untouched outside subtrees `T1`, `T2`, `T3`. Notice the strict BST ordering:

:::formula{title="BST Subtree Ordering"}
T1 < C < T2 < P < T3
:::

- **Right Rotate around `P` (`rightRotate(P)`):** When the left side (`C`) is taller, pull `C` up and drop `P` to `C.right`. Because `T2` sits *between* `C` and `P` in sorted value (`C < T2 < P`), `T2` detaches from `C.right` and reattaches seamlessly as `P.left`! `T1` and `T3` never move.
- **Left Rotate around `C` (`leftRotate(C)`):** The exact mirror operation. Pull `P = C.right` up, drop `C` to `P.left`, and reattach `T2 = P.left` onto `C.right`.

:::tip{title="Visual Coding Rule + Critical Height Update Order"}
Once the rotation diagram is in front of you, shut off guesswork and translate arrows directly to pointer lines:
1. Save `C = p.left` and `T = c.right` (for `rightRotate`) before reassigning `c.right = p; p.left = t;`.
2. **Update the lowered node's height FIRST**, then the **promoted node's height SECOND** (`p.height` before `c.height` in `rightRotate(p)`; `c.height` before `p.height` in `leftRotate(c)`), because the promoted parent's new height depends on the lowered child's updated height!
:::

---

## 04. All 4 Rotation Cases (`LL`, `LR`, `RR`, `RL`) With Step-by-Step Traces

![AVL Trees: The 4 Rotation Cases (LL, LR, RR, RL) on Unbalanced Subtrees](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.2_avl-four-rotation-cases.svg)

Given the lowest unbalanced ancestor **`P`**, look two steps down the insertion path to locate its child **`C`** and grandchild **`G`**. Every possible imbalance falls into one of just **4 cases**—and cases `2` and `4` exist only to straighten a **zigzag** into a **single line** so cases `1` and `3` can finish the job!

### Case 1: Left-Left (`LL`) — Straight Left Line
- **Detection:** `height(node.left) - height(node.right) > 1` (left-heavy) **and** `height(node.left.left) - height(node.left.right) > 0` (`C`'s left side is deeper).
- **Fix:** `return rightRotate(node);` (`1` rotation: `C` becomes the new root of the subtree, with `G` on its left and `P` on its right).
- **Trace:** Inserting `3` into `[10 → L:5 → L:4]` pushes `10` to balance factor `+2` (`P=10, C=5, G=4`). Rotating right at `10` promotes `5` above `4` and `10`.

### Case 2: Left-Right (`LR`) — Left-then-Right Zigzag
- **Detection:** `height(node.left) - height(node.right) > 1` (left-heavy) **and** `height(node.left.left) - height(node.left.right) < 0` (`G` lies on `C.right`).
- **Fix:**
  1. **`node.left = leftRotate(node.left);`** — pulls `G` up and drops `C` left, converting the zigzag into Case 1 (`LL` straight line)!
  2. **`return rightRotate(node);`** — lifts `G` to the subtree root (`C` left, `P` right).
- **Trace:** Inserting `7` under `[10 → L:5 → R:6 → R:7]` unbalances `P=10` (`C=5`, `G=6`/`7` along insertion path): `leftRotate(5)`, then `rightRotate(10)`.

### Case 3: Right-Right (`RR`) — Straight Right Line
- **Detection:** `height(node.left) - height(node.right) < -1` (right-heavy) **and** `height(node.right.left) - height(node.right.right) < 0` (`C`'s right side is deeper).
- **Fix:** `return leftRotate(node);` (`1` rotation: `C` lifts up, `P` moves left, `G` stays right).
- **Trace:** Inserting `45` into `[30 → R:35 → R:40]` breaks `P=30` (`C=35, G=40`). `leftRotate(30)` promotes `35`.

### Case 4: Right-Left (`RL`) — Right-then-Left Zigzag
- **Detection:** `height(node.left) - height(node.right) < -1` (right-heavy) **and** `height(node.right.left) - height(node.right.right) > 0` (`G` lies on `C.left`).
- **Fix:**
  1. **`node.right = rightRotate(node.right);`** — pulls `G` up and drops `C` right, straightening into Case 3 (`RR`).
  2. **`return leftRotate(node);`** — promotes `G` above `P` and `C`.
- **Trace:** Inserting `15` into `[9 → R:16 → L:15]` unbalances `P=9` (`C=16, G=15`): `rightRotate(16)`, then `leftRotate(9)`.

| Case | Parent Balance (`h(L) - h(R)`) | Child Subtree Check | Rotations Applied | Count |
| :--- | :--- | :--- | :--- | :--- |
| **Left-Left (`LL`)** | `> +1` | `h(L.L) - h(L.R) > 0` | `rightRotate(P)` | `1` (`O(1)`) |
| **Left-Right (`LR`)** | `> +1` | `h(L.L) - h(L.R) < 0` | `leftRotate(C)` → `rightRotate(P)` | `2` (`O(1)`) |
| **Right-Right (`RR`)** | `< -1` | `h(R.L) - h(R.R) < 0` | `leftRotate(P)` | `1` (`O(1)`) |
| **Right-Left (`RL`)** | `< -1` | `h(R.L) - h(R.R) > 0` | `rightRotate(C)` → `leftRotate(P)` | `2` (`O(1)`) |

---

## 05. Complete `AVL.java` Implementation & `1,000`-Node Test

Notice how cleanly `AVL.java` extends the `BST.java` design from [Lesson 3.1](/notes/binary-trees-introduction-traversals-and-bst): the **only** line changed in `insert(value, node)` is replacing `return node;` with `return rotate(node);`! On balanced ancestors, `rotate(node)` sees `|h(L) - h(R)| <= 1` and returns `node` untouched; at the single broken ancestor `P`, it rewires pointers and returns the new subtree root.

```java
public class AVL {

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

    public AVL() {
    }

    public int height() {
        return height(root);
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

    // Standard BST insert + bottom-up AVL rotation on unwind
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

        node.height = Math.max(height(node.left), height(node.right)) + 1;
        return rotate(node);
    }

    // Check balance factor and apply 1 of the 4 rotation cases
    private Node rotate(Node node) {
        // Left-heavy cases: LL or LR
        if (height(node.left) - height(node.right) > 1) {
            if (height(node.left.left) - height(node.left.right) > 0) {
                // Case 1: Left-Left
                return rightRotate(node);
            }
            if (height(node.left.left) - height(node.left.right) < 0) {
                // Case 2: Left-Right
                node.left = leftRotate(node.left);
                return rightRotate(node);
            }
        }

        // Right-heavy cases: RR or RL
        if (height(node.left) - height(node.right) < -1) {
            if (height(node.right.left) - height(node.right.right) < 0) {
                // Case 3: Right-Right
                return leftRotate(node);
            }
            if (height(node.right.left) - height(node.right.right) > 0) {
                // Case 4: Right-Left
                node.right = rightRotate(node.right);
                return leftRotate(node);
            }
        }

        return node;
    }

    public Node rightRotate(Node p) {
        Node c = p.left;
        Node t = c.right;

        c.right = p;
        p.left = t;

        // Update lowered node (p) before promoted parent (c)
        p.height = Math.max(height(p.left), height(p.right)) + 1;
        c.height = Math.max(height(c.left), height(c.right)) + 1;

        return c;
    }

    public Node leftRotate(Node c) {
        Node p = c.right;
        Node t = p.left;

        p.left = c;
        c.right = t;

        // Update lowered node (c) before promoted parent (p)
        c.height = Math.max(height(c.left), height(c.right)) + 1;
        p.height = Math.max(height(p.left), height(p.right)) + 1;

        return p;
    }

    public void populate(int[] nums) {
        for (int num : nums) {
            this.insert(num);
        }
    }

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

### Stress-Testing Sorted Input (`1,000` Ascending Insertions)

Let's test the worst-case input for a normal BST (`0, 1, 2, ..., 999` inserted sequentially):

```java
public class Main {
    public static void main(String[] args) {
        AVL tree = new AVL();

        for (int i = 0; i < 1000; i++) {
            tree.insert(i);
        }

        System.out.println(tree.height());   // Output: 9 (approx log2(1000))
        System.out.println(tree.balanced()); // Output: true
    }
}
```

A regular unbalanced BST would produce a skewed chain of height **`999`**; `AVL` automatically rotates along the way and finishes with height **`9`** (`2^(9+1) - 1 = 1023 >= 1000`)!

---

## 06. Time & Space Complexity

| Operation | Time Complexity | Why? |
| :--- | :--- | :--- |
| **Search / Lookup** | `O(log N)` | Tree height is strictly bounded at `O(log N)` |
| **Insertion (`insert`)** | `O(log N)` | `O(log N)` path traversal down + at most `2` constant-time `O(1)` rotations on unwind |
| **Single Rotation (`L` / `R`)** | `O(1)` | Fixed number of pointer reassignments + `2` height updates |
| **Auxiliary Space** | `O(log N)` stack + `O(N)` nodes | Balanced recursion depth is `O(log N)` |

---

## 07. Check Your Understanding

:::solution{title="Question 1: Why does `insert()` call `return rotate(node);` at every level up the Call Stack if only one subtree needs rotation?"}
Because each frame checks `height(node.left) - height(node.right)`. Every frame below `P` is still balanced (`|diff| <= 1`), so `rotate(node)` falls straight through to `return node;`. Once recursion unwinds to the **first unbalanced ancestor `P`**, `rotate(P)` fixes `P` in `O(1)` and restores `P`'s subtree height—so every ancestor above `P` also evaluates `|diff| <= 1` and returns itself unchanged!
:::

:::solution{title="Question 2: During `rightRotate(p)`, why does `c.right` move onto `p.left` without breaking the Binary Search Tree property?"}
Every node in `T2 = c.right` is **greater than `C`** (since it was in `C`'s right subtree) and **smaller than `P`** (since `C` itself was in `P`'s left subtree): `C < T2 < P`. Once `P` becomes `C.right`, the exact valid home for values smaller than `P` (and greater than `C`) is **`P.left`**!
:::

:::solution{title="Question 3: Why must `c.height` be updated BEFORE `p.height` inside `leftRotate(Node c)`?"}
After `p.left = c;`, `c` is now a **child** of `p`! Computing `p.height = Math.max(height(p.left), height(p.right)) + 1` reads `height(c)` (`p.left`). Updating `c.height` first guarantees `p.height` computes using `c`'s fresh post-rotation height rather than its stale pre-rotation height.
:::

---

## 08. Practice Action Plan

- [ ] Trace `rightRotate(P)` and `leftRotate(C)` on paper with subtrees `T1, T2, T3`, verifying `T1 < C < T2 < P < T3` before and after.
- [ ] Trace all 4 insertion examples (`3` -> `LL`, `7` -> `LR`, `45` -> `RR`, `15` -> `RL`) by hand and verify which node is `P`, `C`, and `G` in each case.
- [ ] Run `Main.java` with `1,000` ascending insertions and inspect `tree.height()` and `tree.balanced()`.
- [ ] **Up Next:** Continue to [Lesson 3.3: Segment Trees Deep Dive: Range Queries & O(log N) Updates in Java](/notes/segment-trees-range-queries-and-updates), plus **Fenwick (Binary Indexed) Trees**, **Red-Black Trees**, and **FAANG Tree Interview Questions (BFS & DFS)**!
