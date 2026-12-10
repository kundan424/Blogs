---
title: "Linked Lists Deep Dive: Custom Singly, Doubly & Circular Implementations"
slug: "linked-list-singly-doubly-circular-implementation"
subject: "data-structures-algorithms"
abstract: "Build complete mastery of Linked List internals from scratch: why arrays and ArrayLists hit fixed-size and resizing limits, how Node objects chain scattered Heap memory, why traversal uses temp = head (reassignment vs. mutation), and full Java implementations of Singly (LL), Doubly (DLL), and Circular (CLL) Linked Lists with edge-case guards and time complexities."
tags:
  - dsa
  - linked-list
  - doubly-linked-list
  - circular-linked-list
  - pointers
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "34m read"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-02"
  moduleName: "Linked Lists"
  lesson: "2.1"
---

## 01. Why Linked Lists Exist (Arrays vs. Non-Contiguous Memory)

In interviews—whether internships or full-time roles—**Linked Lists** and **Trees** are among the highest-frequency data structures you will face. Before writing a single line of Linked List code, let's understand *why* arrays weren't enough:

1. **Fixed-size arrays cannot grow:** If you create an `int[5]` array (`[3, 4, 1, 8, 9]`) and try to add a 6th element, it fails—you are bounded by the allocated capacity.
2. **`ArrayList` hides copying behind resizing:** A dynamic array works around fixed capacity by allocating a bigger array (for example doubling size), copying all existing elements over, and inserting the new item. Even though appending is `O(1)` amortized, resizing copies elements and shifting elements on middle insertions takes `O(N)`. (Also recall from Java internals: in Java, objects aren't guaranteed contiguous physical RAM anyway, though logically arrays expose contiguous index slots `0, 1, 2, ...`.)

**How does a Linked List fix this?**
Instead of packing elements into one indexable block, a Linked List breaks them into independent objects called **Nodes** placed anywhere in **Heap memory**. Each box knows two things:
- Its own **value** (e.g., `int value`)
- A reference (**`next`**) pointing to the next Node object in the chain

Think of a **Singly Linked List** as a **one-sided relationship**: in `3 → 4 → 5 → 1 → 18 → null`, Node `3` knows about Node `4`, and Node `4` knows about Node `5`—but Node `4` has *no idea* that `3` points to it! Because nodes sit at arbitrary addresses in Heap memory, **you cannot jump directly with `list.get(5)` in `O(1)`**—you must start from `head` and step `next` 5 times (`O(N)`).

:::callout{type="tip" title="Java's Built-In `LinkedList` vs. Building Your Own"}
In day-to-day Java you can simply write `LinkedList<Integer> list = new LinkedList<>();`. In technical interviews, however, LeetCode and companies give you a raw `ListNode` with just `head` (no `tail`, no `size`, no built-in helpers), so understanding how every pointer works under the hood is mandatory.
:::

![Linked List Memory Model and Three Types](/images/content/data-structures-algorithms/linked-lists/data-structures-algorithms_linked-lists_mod-02_lesson-2.1_memory-model-and-types.jpg)

---

## 02. `head`, `tail` & The Golden `temp = head` Pointer Rule

Every Linked List tracks two special reference variables:
- **`head`**: always points to the very first `Node` (`null` if empty).
- **`tail`**: optionally points to the very last `Node` (`null` if empty). Maintaining `tail` turns appending at the end (`insertLast`) from an **`O(N)`** full traversal into an **`O(1)`** pointer update!

Before writing any method, lock down the single rule that prevents 90% of beginner Linked List bugs:

:::callout{type="warning" title="Never Move `head` While Printing or Searching!"}
Suppose `display()` wrote `head = head.next` in a `while (head != null)` loop. It would print all items once—and leave `head == null` forever, destroying your list!
Always copy into a local reference variable **`Node temp = head;`** inside your method:
- **Reassignment (`temp = temp.next`)** only moves the *local Stack variable* `temp` to the next node; `head` stays anchored at Node `0`, and `temp` disappears when the method returns.
- **Mutation (`temp.next = ...` or `temp.value = ...`)** modifies the actual Heap object—use dot-assignment *only* when inserting or deleting!
:::

**Interview Strategy ("Visualize First, Code Second"):** Whenever you need to insert or delete a node, *do not guess code in your head*. Draw the current arrows on paper, draw what the **final** arrows must look like after the operation, and translate each changed arrow directly into one line of Java.

---

## 03. Singly Linked List (`LL.java`) — Complete Implementation

Each `Node` inside `LL` is a `private` inner class holding `value` and `next`, with two constructors: one taking just `value` (`next` defaults to `null`), and one taking `(int value, Node next)`.

![Pointer Rewiring Playbook Across LL, DLL, and CLL](/images/content/data-structures-algorithms/linked-lists/data-structures-algorithms_linked-lists_mod-02_lesson-2.1_pointer-rewiring-operations.jpg)

```java
public class LL {

    private Node head;
    private Node tail;
    private int size;

    public LL() {
        this.size = 0;
    }

    private class Node {
        private int value;
        private Node next;

        public Node(int value) {
            this.value = value;
        }

        public Node(int value, Node next) {
            this.value = value;
            this.next = next;
        }
    }

    // O(1): Insert at front
    public void insertFirst(int val) {
        Node node = new Node(val);
        node.next = head;
        head = node;

        if (tail == null) { // First element inserted into empty list
            tail = head;
        }
        size += 1;
    }

    // O(1) with tail (would be O(N) without tail!)
    public void insertLast(int val) {
        if (tail == null) {
            insertFirst(val);
            return;
        }
        Node node = new Node(val);
        tail.next = node;
        tail = node;
        size++;
    }

    // O(N): Insert at arbitrary 0-based index
    public void insert(int val, int index) {
        if (index == 0) {
            insertFirst(val);
            return;
        }
        if (index == size) {
            insertLast(val);
            return;
        }

        Node temp = head;
        for (int i = 1; i < index; i++) {
            temp = temp.next;
        }

        // Create node pointing to temp.next FIRST, then attach temp.next to node
        Node node = new Node(val, temp.next);
        temp.next = node;
        size++;
    }

    // O(1): Delete first node and return its value
    public int deleteFirst() {
        int val = head.value;
        head = head.next;
        if (head == null) { // List became empty — clear tail too!
            tail = null;
        }
        size--;
        return val;
    }

    // O(N): Even with tail, cannot step backward without prev link
    public int deleteLast() {
        if (size <= 1) {
            return deleteFirst();
        }
        Node secondLast = get(size - 2);
        int val = tail.value;
        tail = secondLast;
        tail.next = null;
        size--;
        return val;
    }

    // O(N): Delete node at arbitrary index
    public int delete(int index) {
        if (index == 0) {
            return deleteFirst();
        }
        if (index == size - 1) {
            return deleteLast();
        }

        Node prev = get(index - 1);
        int val = prev.next.value;
        prev.next = prev.next.next; // Unlinked node is reclaimed by GC
        size--;
        return val;
    }

    // O(N): Find Node reference by value
    public Node find(int value) {
        Node node = head;
        while (node != null) {
            if (node.value == value) {
                return node;
            }
            node = node.next;
        }
        return null;
    }

    // O(N): Return Node reference at given 0-based index
    public Node get(int index) {
        Node node = head;
        for (int i = 0; i < index; i++) {
            node = node.next;
        }
        return node;
    }

    // O(N): Print all nodes cleanly without moving head
    public void display() {
        Node temp = head;
        while (temp != null) {
            System.out.print(temp.value + " -> ");
            temp = temp.next;
        }
        System.out.println("END");
    }
}
```

### Step-by-Step Dry Run on `LL`

Let's trace the exact sequence from the lecture:
1. Call `insertFirst(3)`, `insertFirst(2)`, `insertFirst(8)`, `insertFirst(17)`:
   - Each call prepends at `head`, so `display()` outputs: **`17 -> 8 -> 2 -> 3 -> END`** (`size = 4`, `head = 17`, `tail = 3`).
2. Call `insertLast(99)`:
   - `tail.next = 99; tail = 99;` in **`O(1)`** → **`17 -> 8 -> 2 -> 3 -> 99 -> END`** (`size = 5`).
3. Call `insert(100, 3)`:
   - `for (i = 1; i < 3; i++)` advances `temp` twice (`17 → 8 → 2`, stopping at index `2`).
   - `new Node(100, temp.next)` points `100` to `3`, and `temp.next = node` points `2` to `100` → **`17 -> 8 -> 2 -> 100 -> 3 -> 99 -> END`** (`size = 6`).
4. Call `deleteFirst()` → returns **`17`**, list becomes **`8 -> 2 -> 100 -> 3 -> 99 -> END`**.
5. Call `deleteLast()` → `get(size - 2)` walks to `3`, sets `tail = 3`, `tail.next = null`, returns **`99`**, list becomes **`8 -> 2 -> 100 -> 3 -> END`**.
6. Call `delete(2)` → `get(1)` walks to `2`, skips `100` via `prev.next = prev.next.next`, returns **`100`**, list becomes **`8 -> 2 -> 3 -> END`**.

:::callout{type="note" title="Production Bounds Guard"}
For clarity in interview code, `get(index)`, `insert(val, index)`, and `delete(index)` assume `0 <= index < size` (or `<= size` for insert). In production code, validate bounds at the top and throw `IndexOutOfBoundsException` if invalid.
:::

---

## 04. Doubly Linked List (`DLL.java`) — Two-Way Navigation

A **Doubly Linked List** upgrades the "one-sided relationship" into a **two-sided relationship**: every `Node` stores **`prev`** in addition to `val` and `next`.
- For `head`, **`head.prev == null`**.
- For `tail`, **`tail.next == null`**.

To give extra practice working *without* a `tail` field (just like LeetCode's `head`-only problems!), `DLL` below tracks only `head`—showing how `display()` finds `last` on the fly to print in reverse, and how `insertLast()` traverses to the end when `tail` isn't maintained.

### Two Subtle `NullPointerException` Traps in `DLL`

1. **`insertFirst(val)`:** We wire `node.next = head`, `node.prev = null`, `head.prev = node`, `head = node`. If the list was empty (`head == null`), calling `head.prev` throws a **`NullPointerException`**! Always guard with `if (head != null) head.prev = node;`.
2. **`insert(after, val)` (Insert After a Node Value):** Find `Node p = find(after)`, create `node`, and connect **4 links**:
   - `node.next = p.next;`
   - `p.next = node;`
   - `node.prev = p;`
   - `if (node.next != null) node.next.prev = node;` → If `p` happened to be the *last* node, `node.next` is `null`! Checking `!= null` prevents `NullPointerException` on `.prev`.

```java
public class DLL {

    private Node head;

    private class Node {
        int val;
        Node next;
        Node prev;

        public Node(int val) {
            this.val = val;
        }

        public Node(int val, Node next, Node prev) {
            this.val = val;
            this.next = next;
            this.prev = prev;
        }
    }

    // O(1): Insert at front
    public void insertFirst(int val) {
        Node node = new Node(val);
        node.next = head;
        node.prev = null;
        if (head != null) { // NPE guard when list is empty!
            head.prev = node;
        }
        head = node;
    }

    // O(N): Display forward AND backward without tail field
    public void display() {
        Node node = head;
        Node last = null;
        while (node != null) {
            System.out.print(node.val + " -> ");
            last = node;
            node = node.next;
        }
        System.out.println("END");

        System.out.println("Print in reverse:");
        while (last != null) {
            System.out.print(last.val + " -> ");
            last = last.prev;
        }
        System.out.println("START");
    }

    // O(N) without tail: Insert at end
    public void insertLast(int val) {
        Node node = new Node(val);
        Node last = head;
        node.next = null;

        if (head == null) {
            node.prev = null;
            head = node;
            return;
        }

        while (last.next != null) {
            last = last.next;
        }
        last.next = node;
        node.prev = last;
    }

    public Node find(int value) {
        Node node = head;
        while (node != null) {
            if (node.val == value) {
                return node;
            }
            node = node.next;
        }
        return null;
    }

    // O(N) search + O(1) 4-pointer splice
    public void insert(int after, int val) {
        Node p = find(after);
        if (p == null) {
            System.out.println("does not exist");
            return;
        }

        Node node = new Node(val);
        node.next = p.next;
        p.next = node;
        node.prev = p;
        if (node.next != null) { // NPE guard when inserting after the last node!
            node.next.prev = node;
        }
    }
}
```

Running `insertFirst(3, 2, 8, 17)`, `insertLast(99)`, and `insert(8, 65)` outputs:
- Forward: `17 -> 8 -> 65 -> 2 -> 3 -> 99 -> END`
- Reverse: `99 -> 3 -> 2 -> 65 -> 8 -> 17 -> START`

---

## 05. Circular Linked List (`CLL.java`) — The Ring Structure

In a **Circular Linked List**, `Node` looks identical to Singly Linked List (`val` and `next`), **but there are no `null` pointers when the list is non-empty**: `tail.next` points directly back to `head`, forming a closed ring!

Two crucial implementation patterns emerge immediately:
1. **Why `display()` uses `do-while`:** We start `Node node = head;` and want to loop until we come back to `head` (`while (node != head)`). A normal `while (node != head)` loop would be `false` on iteration 0 and print nothing! A `do { ... } while (node != head);` loop runs at least once and stops right as it wraps back to `head`. (Also setting `node.next = node;` on the first insert ensures a 1-element ring wraps cleanly!)
2. **Deleting any value `val` (`delete(int val)`):**
   - If `node == null`: empty list, return.
   - **If `head == tail` and `head.val == val`**: single node matches → `head = null; tail = null; return;`.
   - **If `node.val == val` (deleting `head` in multi-node ring)**: advance `head = head.next; tail.next = head; return;`.
   - **Otherwise walk two pointers (`node` and `n = node.next`)** inside `do { ... } while (node != head)`: when `n.val == val`, bypass `n` via `node.next = n.next` (and update `tail = node` if `n == tail`) and `break`.

```java
public class CLL {

    private Node head;
    private Node tail;

    public CLL() {
        this.head = null;
        this.tail = null;
    }

    private class Node {
        int val;
        Node next;

        public Node(int val) {
            this.val = val;
        }
    }

    // O(1): Insert into circular ring after tail
    public void insert(int val) {
        Node node = new Node(val);
        if (head == null) {
            head = node;
            tail = node;
            node.next = head; // 1-node ring points to itself!
            return;
        }
        tail.next = node;
        node.next = head;
        tail = node;
    }

    // O(N): Print entire ring once using do-while
    public void display() {
        Node node = head;
        if (head != null) {
            do {
                System.out.print(node.val + " -> ");
                node = node.next;
            } while (node != head);
        }
        System.out.println("HEAD");
    }

    // O(N): Delete first node matching val
    public void delete(int val) {
        Node node = head;
        if (node == null) {
            return;
        }

        if (head == tail) {
            if (head.val == val) {
                head = null;
                tail = null;
            }
            return;
        }

        if (node.val == val) {
            head = head.next;
            tail.next = head;
            return;
        }

        do {
            Node n = node.next;
            if (n.val == val) {
                node.next = n.next;
                if (n == tail) { // Keep tail reference valid if last node was deleted
                    tail = node;
                }
                break;
            }
            node = node.next;
        } while (node != head);
    }
}
```

Tracing `insert(23)`, `insert(3)`, `insert(19)`, `insert(75)`:
- `display()` prints: **`23 -> 3 -> 19 -> 75 -> HEAD`**.
- `delete(19)` bypasses `19` (`3.next = 75`) → **`23 -> 3 -> 75 -> HEAD`**.

---

## 06. Master Time Complexity Comparison

| Operation | Singly LL (`head` + `tail`) | Doubly LL (`head` only) | Circular LL (`head` + `tail`) | `ArrayList` |
| :--- | :---: | :---: | :---: | :---: |
| **`insertFirst`** | `O(1)` | `O(1)` | `O(1)` *(at ring start/tail)* | `O(N)` *(shifts right)* |
| **`insertLast`** | `O(1)` *(vs `O(N)` no `tail`)* | `O(N)` *(`O(1)` with `tail`)* | `O(1)` | `O(1)` amortized |
| **`insert(index)` / `insertAfter`** | `O(N)` | `O(N)` | `O(N)` | `O(N)` |
| **`deleteFirst`** | `O(1)` | `O(1)` | `O(1)` | `O(N)` *(shifts left)* |
| **`deleteLast`** | **`O(N)`** *(no `prev` link!)* | `O(N)` *(`O(1)` with `tail`)* | `O(N)` | `O(1)` |
| **`get(index)` / `find(val)`** | `O(N)` | `O(N)` | `O(N)` | **`O(1)`** *(get by index)* |

---

## 07. Check Your Understanding & What Comes Next

:::solution{title="Question 1: Even when `LL` maintains a `tail` pointer, why is `insertLast()` `O(1)` while `deleteLast()` is still `O(N)`?"}
To **append** after `tail`, we only need `tail` itself (`tail.next = newNode; tail = newNode;`), which takes constant time. To **delete** `tail`, we must set `secondLast.next = null` and move `tail = secondLast`—but in a Singly Linked List, `tail` has **no backward pointer** to `secondLast`, forcing an `O(N)` walk from `head` to `size - 2`! (By contrast, a Doubly Linked List *with* `tail` can delete last in `O(1)` via `tail = tail.prev`!)
:::

:::solution{title="Question 2: In `DLL.insert(after, val)`, why must `node.next = p.next` run BEFORE `p.next = node`?"}
If you wrote `p.next = node` first, you would overwrite the only reference to the rest of the list (`7 -> ...`) unless you saved it in a temporary variable! Setting `node.next = p.next` first safely captures the rest of the list before redirecting `p.next`.
:::

:::solution{title="Question 3: Why does `CLL.display()` use a `do-while` loop instead of a `while` loop?"}
Because `node` starts at `head` and our stopping condition is `node != head`. A standard `while (node != head)` check fails immediately on the first node and prints nothing, whereas `do-while` processes `head` first, advances `node = node.next`, and then checks `while (node != head)` until the ring completes one full loop.
:::

**What Comes Next:** With custom **Singly, Doubly, and Circular Linked Lists** solid, jump right into [Lesson 2.2: Linked List Interview Patterns — Recursion, Fast & Slow Pointers, In-Place Reversal & Sorting](/notes/linked-list-interview-patterns-fast-slow-reversal) to tackle 13+ FAANG & LeetCode classics!

---

## 08. Practice Action Plan Before the Next Lesson

- [ ] Implement **`LL` without `tail` and without `size`**—write `insertLast(val)` and `size()` from `head` alone to get comfortable for LeetCode signatures.
- [ ] Add **`deleteFirst()`, `deleteLast()`, and `delete(val)`** to `DLL.java`, drawing every `prev` and `next` pointer on paper first before coding.
- [ ] Test **`CLL.java`** edge cases: deleting from an empty list, deleting the **only** element, deleting **`head`**, deleting **`tail`**, and deleting a value that does not exist.
