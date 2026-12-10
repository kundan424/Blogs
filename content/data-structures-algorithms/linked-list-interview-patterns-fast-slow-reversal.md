---
title: "Linked List Interview Patterns: Recursion, Fast & Slow Pointers, In-Place Reversal & Sorting"
slug: "linked-list-interview-patterns-fast-slow-reversal"
subject: "data-structures-algorithms"
abstract: "Master the 3 core patterns behind almost every Google, Meta, Amazon, and Microsoft Linked List interview question: recursive insertion & sorting (Bubble Sort and Merge Sort), Fast & Slow pointers (Cycle Detection, Cycle Length & Start, Happy Number, Middle Node), and 3-pointer In-Place Reversal (Reverse I & II, Palindrome, Reorder List, k-Group Reversal, and Rotate List)."
tags:
  - dsa
  - linked-list
  - two-pointers
  - recursion
  - sorting
  - interview-questions
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "42m read"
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
  lesson: "2.2"
---

## 01. The 3 Core Interview Patterns (Think First, Code Second)

In [Lesson 2.1](/notes/linked-list-singly-doubly-circular-implementation), we built `LL`, `DLL`, and `CLL` from scratch. Now comes the **interview mastery** phase across Google, Meta, Amazon, and Microsoft problems. Rather than memorizing 15 isolated solutions, notice that almost every Linked List question snaps onto one of **three reusable patterns**:

1. **Recursion on Linked Lists:** Returning `Node` references up the Call Stack so structural changes (`node.next = ...`) reconnect cleanly, plus Divide & Conquer sorting (**Merge Sort** and recursive **Bubble Sort**).
2. **Fast & Slow Pointers (`fast = 2×`, `slow = 1×`):** Whenever a problem involves **cycles**, **cycle start**, **middle of a list**, or finding elements **in one pass with `O(1)` space**.
3. **In-Place Reversal (`prev`, `present`, `next`):** Reversing an entire list or `[left..right]` sublist in `O(1)` space—which turns **Palindrome**, **Reorder List**, **Reverse k-Group**, and **Alternate k-Group** into simple variations of the same loop!

---

## 02. Pillar 1 — Recursive Linked List Insertion (`insertRec`) & Level-1 Warmups

### Problem 1: Insert at Index Using Recursion (`insertRec`)

Suppose you are given only `head` (no `tail`, no `size`) and asked to insert `val` at `index` **using recursion**. Whenever recursion mutates a Linked List, you have two ways to handle the structure:
1. Pass `Node` down as an argument and **return the updated `Node`** up the Call Stack (`node.next = insertRec(...)`), returning `node` unchanged at every non-target frame!
2. Handle `index == 0` as the base case returning `new Node(val, node)` so even prepending at `head` works cleanly (`head = insertRec(val, index, head);`).

```java
public void insertRec(int val, int index) {
    head = insertRec(val, index, head);
}

private Node insertRec(int val, int index, Node node) {
    if (index == 0) {
        Node temp = new Node(val, node);
        size++;
        return temp; // Newly inserted node becomes caller's .next (or new head!)
    }

    node.next = insertRec(val, index - 1, node.next);
    return node;
}
```

**Dry Run on `3 -> 5 -> 9 -> 1 -> END` calling `insertRec(7, 2)`:**
1. Frame 1 (`node = 3`, `index = 2`): calls `insertRec(7, 1, node(5))`, waits to assign `3.next = ...`.
2. Frame 2 (`node = 5`, `index = 1`): calls `insertRec(7, 0, node(9))`, waits to assign `5.next = ...`.
3. Frame 3 (`node = 9`, `index = 0`): hits base case! Creates `Node(7, next = 9)` and returns `node(7)` to Frame 2.
4. Frame 2 sets `5.next = 7` and returns `node(5)` to Frame 1. Frame 1 sets `3.next = 5` and returns `3` to `head`. Final list: `3 -> 5 -> 7 -> 9 -> 1 -> END` (`O(N)` time, `O(N)` Call Stack space).

---

### Problem 2: Remove Duplicates from Sorted List (LeetCode #83)

**Problem:** Given a **sorted** Singly Linked List (`1 -> 1 -> 2 -> 3 -> 3 -> 3 -> END`), delete all duplicate nodes so each element appears once.

**Intuition:** Because the list is sorted, duplicates are always adjacent! Walk `node` forward: if `node.val == node.next.val`, bypass the duplicate (`node.next = node.next.next`) *without advancing `node`* (in case 3+ identical values appear in a row!). Otherwise advance `node = node.next`.

```java
// LeetCode #83 signature (head-only)
public ListNode deleteDuplicates(ListNode node) {
    if (node == null) {
        return node;
    }
    ListNode head = node;
    while (node.next != null) {
        if (node.val == node.next.val) {
            node.next = node.next.next;
        } else {
            node = node.next;
        }
    }
    return head;
}
```

*(If updating our custom `LL` class with `tail` and `size`, also decrement `size--` when skipping a node and set `tail = node; tail.next = null;` after the loop!)* Complexity: **`O(N)` Time, `O(1)` Space**.

---

### Problem 3: Merge Two Sorted Lists (LeetCode #21)

**Problem:** Merge two sorted lists `list1` (`1 -> 3 -> 5`) and `list2` (`1 -> 2 -> 9 -> 14`) into one sorted list (`1 -> 1 -> 2 -> 3 -> 5 -> 9 -> 14`).

**Intuition:** Compare `list1.val` and `list2.val`, attach the smaller node, and advance that pointer. Once one list reaches `null`, append all remaining nodes from the other list directly.

```java
// LeetCode #21 in-place splice using dummyHead (O(1) extra space!)
public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
    ListNode dummyHead = new ListNode();
    ListNode tail = dummyHead;

    while (list1 != null && list2 != null) {
        if (list1.val < list2.val) {
            tail.next = list1;
            list1 = list1.next;
        } else {
            tail.next = list2;
            list2 = list2.next;
        }
        tail = tail.next;
    }

    tail.next = (list1 != null) ? list1 : list2;
    return dummyHead.next;
}
```

*(Or using our custom `LL` class from Lesson 2.1: create `LL ans = new LL()`, call `ans.insertLast(...)` in the loop and remaining `while` loops, and return `ans`.)* Complexity: **`O(N + M)` Time**.

---

## 03. Pillar 2 — Fast & Slow Pointers (Cycles, Happy Numbers & Middle Node)

:::callout{type="important" title="Pattern Trigger: When to Use Fast & Slow Pointers"}
Whenever an interview problem mentions **Cycle Detection**, **Cycle Length / Start**, or finding the **Middle / `k`-th Node in a single pass without extra memory**, immediately initialize `fast = head` (moves `2` steps) and `slow = head` (moves `1` step)!
:::

![Fast and Slow Pointers: Cycle Detection, Cycle Start Math, Happy Number, and Merge Sort Mid Split](/images/content/data-structures-algorithms/linked-lists/data-structures-algorithms_linked-lists_mod-02_lesson-2.2_fast-slow-pointers-and-cycle-math.svg)

### Problem 4: Linked List Cycle Detection & Cycle Length (Amazon, Microsoft — LeetCode #141)

**Why MUST `fast` and `slow` meet if a cycle exists?**
Imagine you (`1×` speed) and a friend (`2×` speed) run around a circular track. Once both enter the cycle, `fast` closes the distance on `slow` by **`2 - 1 = 1` node per iteration**! When `fast` is `1` step behind `slow`, the next step collides; when `fast` is `2` steps behind, the next step puts it `1` behind, and the step after collides! Conversely, if there is **no cycle**, `fast` hits `null` first.

```java
// LeetCode #141: Detect cycle
public boolean hasCycle(ListNode head) {
    ListNode fast = head;
    ListNode slow = head;

    while (fast != null && fast.next != null) {
        fast = fast.next.next;
        slow = slow.next;
        if (fast == slow) {
            return true;
        }
    }
    return false;
}

// Follow-up: Find exact length of the cycle
public int lengthCycle(ListNode head) {
    ListNode fast = head;
    ListNode slow = head;

    while (fast != null && fast.next != null) {
        fast = fast.next.next;
        slow = slow.next;
        if (fast == slow) {
            // Freeze fast and walk slow one full loop with do-while
            ListNode temp = slow;
            int length = 0;
            do {
                temp = temp.next;
                length++;
            } while (temp != slow);
            return length;
        }
    }
    return 0;
}
```

### Problem 5: Find the Start Node of a Cycle (Microsoft, Amazon — LeetCode #142)

Suppose the list has `d` nodes before the cycle starts and cycle length `L`:
1. Compute `length = lengthCycle(head)` (`L`). If `0`, return `null`.
2. Start two pointers `f = head` and `s = head`. Advance `s` forward by **`L` steps**.
3. Now move `f` and `s` **1 step at a time** until `f == s`.
4. **Why do they collide right at the cycle start?** When `f` walks `d` steps to reach the cycle start, `s` (which started `L` steps ahead) has walked `d + L` steps—completing the non-cycle prefix *plus* one full loop of size `L` to land on the exact same cycle start node!

```java
public ListNode detectCycle(ListNode head) {
    int length = 0;
    ListNode fast = head;
    ListNode slow = head;

    while (fast != null && fast.next != null) {
        fast = fast.next.next;
        slow = slow.next;
        if (fast == slow) {
            length = lengthCycle(slow);
            break;
        }
    }

    if (length == 0) {
        return null;
    }

    // Keep f at head; advance s by cycle length L
    ListNode f = head;
    ListNode s = head;
    while (length > 0) {
        s = s.next;
        length--;
    }

    // Move both 1 step until they meet at cycle start
    while (f != s) {
        f = f.next;
        s = s.next;
    }
    return s;
}
```

### Problem 6: Happy Number (Google — LeetCode #202)

At first glance, **Happy Number** has nothing to do with Linked Lists! Start with an integer `n`, repeatedly replace it with the sum of squares of its digits:
- `19 → 82 → 68 → 100 → 1` (reaches `1` → Happy!)
- `12 → 5 → 25 → 29 → 85 → 89 → 145 → 42 → 20 → 4 → 16 → 37 → 58 → 89 → ...` (repeats **`89`** in an endless cycle!)

Instead of spending `O(N)` space on a `HashSet` to detect repeats, treat `findSquare(n)` as `.next` and run **Fast & Slow Pointers in `O(1)` space**:

```java
public boolean isHappy(int n) {
    int slow = n;
    int fast = n;

    do {
        slow = findSquare(slow);
        fast = findSquare(findSquare(fast));
    } while (slow != fast);

    return slow == 1;
}

private int findSquare(int number) {
    int ans = 0;
    while (number > 0) {
        int rem = number % 10;
        ans += rem * rem;
        number /= 10;
    }
    return ans;
}
```

### Problem 7: Middle of the Linked List (Google — LeetCode #876)

```java
public ListNode middleNode(ListNode head) {
    ListNode s = head;
    ListNode f = head;

    while (f != null && f.next != null) {
        s = s.next;
        f = f.next.next;
    }
    return s;
}
```

When `f` (`2×` speed) reaches the end, `s` (`1×` speed) is right at the middle (`3` for `[1,2,3,4,5]`, and `4`—the second middle node—for `[1,2,3,4,5,6]`).

---

## 04. Sorting Linked Lists: Merge Sort & Recursive Bubble Sort

### Problem 8: Merge Sort on Linked List (LeetCode #148)

Combine **Problem 7 (`getMid`)** and **Problem 3 (`merge`)** for **`O(N log N)`** time!

:::callout{type="warning" title="Don't Forget to Sever the Left Half (`midPrev.next = null`)!"}
In an array, `Arrays.copyOfRange` or `[s, mid)` indexes split the left and right halves automatically. In a Linked List, `mid` is just a pointer into the middle of the chain—if you forget to set **`midPrev.next = null`**, `left` will still traverse all the way to the original end and cause infinite recursion! Tracking `midPrev` (lagging 1 node behind `slow`) cuts the list cleanly in half.
:::

```java
public ListNode sortList(ListNode head) {
    if (head == null || head.next == null) {
        return head;
    }

    ListNode mid = getMid(head);
    ListNode left = sortList(head);
    ListNode right = sortList(mid);

    return mergeTwoLists(left, right);
}

ListNode getMid(ListNode head) {
    ListNode midPrev = null;
    while (head != null && head.next != null) {
        midPrev = (midPrev == null) ? head : midPrev.next;
        head = head.next.next;
    }
    ListNode mid = midPrev.next;
    midPrev.next = null; // Sever left half from right half!
    return mid;
}
```

### Problem 9: Bubble Sort on Linked List (Recursive Pattern from Lesson 1.4)

Recall the exact `(row, col)` Bubble Sort structure from [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort): on each pass `row` down to `1`, compare adjacent nodes `first = get(col)` and `second = get(col + 1)`. Swapping two adjacent nodes (`first` and `second`) has **3 pointer cases**:

1. **`first == head`:** `head = second; first.next = second.next; second.next = first;`
2. **`second == tail`:** `Node prev = get(col - 1); prev.next = second; tail = first; first.next = null; second.next = tail;` (careful: make `second.next = first` cleanly—let's keep `tail = first; first.next = null; second.next = first;` or `second.next = tail;` after `tail = first`, they are identical!)
3. **Middle (`first != head && second != tail`):** `Node prev = get(col - 1); prev.next = second; first.next = second.next; second.next = first;`

```java
public void bubbleSort() {
    bubbleSort(size - 1, 0);
}

private void bubbleSort(int row, int col) {
    if (row == 0) {
        return;
    }

    if (col < row) {
        Node first = get(col);
        Node second = get(col + 1);

        if (first.value > second.value) {
            if (first == head) {
                head = second;
                first.next = second.next;
                second.next = first;
            } else if (second == tail) {
                Node prev = get(col - 1);
                prev.next = second;
                tail = first;
                first.next = null;
                second.next = tail;
            } else {
                Node prev = get(col - 1);
                prev.next = second;
                first.next = second.next;
                second.next = first;
            }
        }
        bubbleSort(row, col + 1);
    } else {
        bubbleSort(row - 1, 0);
    }
}
```

---

## 05. Pillar 3 — In-Place Reversal & Advanced Interview Classics

![In-Place Reversal Playbook: 3-Pointer Iterative Loop, Sublist Rewiring, Palindrome, Reorder & Rotate](/images/content/data-structures-algorithms/linked-lists/data-structures-algorithms_linked-lists_mod-02_lesson-2.2_in-place-reversal-and-sublist-rewiring.jpg)

### Problem 10: Reverse Linked List (Recursive vs. 3-Pointer Iterative — LeetCode #206)

1. **Recursive (`O(N)` Time, `O(N)` Stack Space):** Walk down until `node == tail`, set `head = tail;`, and as stack frames unwind, append each node onto `tail`:
   ```java
   private void reverse(Node node) {
       if (node == tail) {
           head = tail;
           return;
       }
       reverse(node.next);
       tail.next = node;
       tail = node;
       tail.next = null;
   }
   ```
2. **Iterative In-Place (`O(N)` Time, `O(1)` Space — Google, Meta, Amazon, Microsoft):**
   Track three pointers: `prev = null`, `present = head`, `next = present.next`. At each step, reverse `present.next = prev`, then shift `(prev, present, next)` forward by one node (checking `if (next != null)` before doing `next = next.next`). When `present == null`, **`prev` points to the new `head`!**

```java
// LeetCode #206: Optimal O(1) space iterative reversal
public ListNode reverseList(ListNode head) {
    if (head == null) {
        return head;
    }
    ListNode prev = null;
    ListNode present = head;
    ListNode next = present.next;

    while (present != null) {
        present.next = prev;
        prev = present;
        present = next;
        if (next != null) {
            next = next.next;
        }
    }
    return prev;
}
```

---

### Problem 11: Reverse Linked List II — Reverse Sublist `[left, right]` (Google, Microsoft, Meta — LeetCode #92)

Given `1 -> 2 -> 3 -> 4 -> 5`, `left = 2`, `right = 4`, produce `1 -> 4 -> 3 -> 2 -> 5`.

**Pointer Blueprint:**
1. Skip `left - 1` nodes so `present` lands on the `left`-th node and `prev` lands on the node *just before* the sublist (`last = prev`).
2. Save `newEnd = present` (after reversing `[left..right]`, the original start `2` becomes the end of the reversed sublist!).
3. Reverse **`right - left + 1`** nodes using the exact 3-pointer loop above.
4. Stitch both boundaries back together:
   - If `last != null`, `last.next = prev;` — otherwise `left == 1`, so update **`head = prev;`**!
   - `newEnd.next = present;` (links `2` to `5`).

```java
public ListNode reverseBetween(ListNode head, int left, int right) {
    if (left == right) {
        return head;
    }

    ListNode current = head;
    ListNode prev = null;
    for (int i = 0; current != null && i < left - 1; i++) {
        prev = current;
        current = current.next;
    }

    ListNode last = prev;
    ListNode newEnd = current;

    // Reverse between left and right
    ListNode next = current.next;
    for (int i = 0; current != null && i < right - left + 1; i++) {
        current.next = prev;
        prev = current;
        current = next;
        if (next != null) {
            next = next.next;
        }
    }

    if (last != null) {
        last.next = prev;
    } else {
        head = prev;
    }

    newEnd.next = current;
    return head;
}
```

---

### Problem 12: Palindrome Linked List (Google, Meta, Microsoft, Amazon, Apple — LeetCode #234)

**Zero new ideas required!** Combine **Middle Node (#876)** + **In-Place Reversal (#206)**:
1. Find `mid = middleNode(head)`.
2. Reverse the second half: `ListNode headSecond = reverseList(mid);` and save `rereverseHead = headSecond`.
3. Compare `head` and `headSecond` node by node (`while (head != null && headSecond != null)`): if `head.val != headSecond.val`, break early.
4. **Good engineering hygiene:** Call `reverseList(rereverseHead)` at the end to restore the input list before returning `head == null || headSecond == null`! (`O(N)` time, `O(1)` space.)

```java
public boolean isPalindrome(ListNode head) {
    ListNode mid = middleNode(head);
    ListNode headSecond = reverseList(mid);
    ListNode rereverseHead = headSecond;

    while (head != null && headSecond != null) {
        if (head.val != headSecond.val) {
            break;
        }
        head = head.next;
        headSecond = headSecond.next;
    }

    reverseList(rereverseHead);
    return head == null || headSecond == null;
}
```

---

### Problem 13: Reorder List (Google, Meta — LeetCode #143)

Transform `1 -> 2 -> 3 -> 4 -> 5 -> 6` into `1 -> 6 -> 2 -> 5 -> 3 -> 4`. Because singly linked lists cannot walk backward from `6`, **find the middle, reverse the second half, and weave (`hf` / `hs`) alternately!**

```java
public void reorderList(ListNode head) {
    if (head == null || head.next == null) {
        return;
    }

    ListNode mid = middleNode(head);
    ListNode hs = reverseList(mid); // Head of reversed 2nd half
    ListNode hf = head;             // Head of 1st half

    while (hf != null && hs != null) {
        ListNode temp = hf.next;
        hf.next = hs;
        hf = temp;

        temp = hs.next;
        hs.next = hf;
        hs = temp;
    }

    // Set next of tail node to null so no cycle remains
    if (hf != null) {
        hf.next = null;
    }
}
```

---

### Problem 14: Reverse Nodes in `k`-Group (Google, Meta, Amazon, Microsoft — LeetCode #25 Hard) & Alternate `k`-Group

Notice how **Reverse Nodes in `k`-Group** is literally **Reverse Linked List II (#92)** inside a `while` loop—with one LeetCode rule to remember: if fewer than `k` nodes remain at the tail, **leave them in original order**! Checking remaining nodes `count >= k` before each group keeps that guarantee 100% intact.

```java
// LeetCode #25 (Hard): Reverse every group of k nodes
public ListNode reverseKGroup(ListNode head, int k) {
    if (k <= 1 || head == null) {
        return head;
    }

    ListNode current = head;
    ListNode prev = null;

    while (true) {
        // Check if at least k nodes remain
        ListNode check = current;
        int count = 0;
        while (check != null && count < k) {
            check = check.next;
            count++;
        }
        if (count < k) {
            break; // Fewer than k nodes left — keep as-is!
        }

        ListNode last = prev;
        ListNode newEnd = current;
        ListNode next = current.next;

        for (int i = 0; current != null && i < k; i++) {
            current.next = prev;
            prev = current;
            current = next;
            if (next != null) {
                next = next.next;
            }
        }

        if (last != null) {
            last.next = prev;
        } else {
            head = prev;
        }

        newEnd.next = current;
        prev = newEnd;
    }
    return head;
}

// Variation: Reverse Alternate k-Groups (reverse k, skip k, repeat)
public ListNode reverseAlternateKGroup(ListNode head, int k) {
    if (k <= 1 || head == null) {
        return head;
    }

    ListNode current = head;
    ListNode prev = null;

    while (current != null) {
        ListNode last = prev;
        ListNode newEnd = current;
        ListNode next = current.next;

        for (int i = 0; current != null && i < k; i++) {
            current.next = prev;
            prev = current;
            current = next;
            if (next != null) {
                next = next.next;
            }
        }

        if (last != null) {
            last.next = prev;
        } else {
            head = prev;
        }

        newEnd.next = current;
        prev = newEnd;

        // Skip the next k nodes without reversing
        for (int i = 0; current != null && i < k; i++) {
            prev = current;
            current = current.next;
        }
    }
    return head;
}
```

---

### Problem 15: Rotate List Right by `k` (Google, Meta, Amazon — LeetCode #61)

Given `1 -> 2 -> 3 -> 4 -> 5 -> 6` and `k = 2`, rotating right twice brings the last 2 nodes to the front: **`5 -> 6 -> 1 -> 2 -> 3 -> 4`**.

**Clean 3-Step Formula:**
1. Walk to `last` while counting `length` (notice `last.next = head` closes the list into a temporary ring!).
2. Avoid redundant full rotations with **`int rotations = k % length;`**.
3. The last `rotations` nodes move to the front, meaning we keep **`int skip = length - rotations;`** nodes from `head`. Walk `skip - 1` steps to `newLast`, set **`head = newLast.next;`** and cut **`newLast.next = null;`**!

```java
public ListNode rotateRight(ListNode head, int k) {
    if (k <= 0 || head == null || head.next == null) {
        return head;
    }

    ListNode last = head;
    int length = 1;
    while (last.next != null) {
        last = last.next;
        length++;
    }

    last.next = head; // Form temporary ring
    int rotations = k % length;
    int skip = length - rotations;

    ListNode newLast = head;
    for (int i = 0; i < skip - 1; i++) {
        newLast = newLast.next;
    }

    head = newLast.next;
    newLast.next = null;
    return head;
}
```

---

## 06. Master Pattern Cheat Sheet & Complexities

| Problem | Core Pattern | Time Complexity | Extra Space |
| :--- | :--- | :---: | :---: |
| **`insertRec`** | Recursive Node Return | `O(N)` | `O(N)` *(stack)* |
| **Delete Duplicates (#83)** | Single-Pass Adjacent Pointer | `O(N)` | `O(1)` |
| **Merge Two Sorted Lists (#21)** | Two-Pointer Merge | `O(N + M)` | `O(1)` *(dummy splice)* |
| **Cycle Detect / Length / Start (#141, #142)** | Fast & Slow (`2×` vs `1×`) + `L`-offset | `O(N)` | `O(1)` |
| **Happy Number (#202)** | Hidden Fast & Slow Cycle | `O(log N)` per step | `O(1)` |
| **Middle Node (#876)** | Fast & Slow (`2×` vs `1×`) | `O(N)` | `O(1)` |
| **Merge Sort List (#148)** | `midPrev` Split + Recursive Merge | `O(N log N)` | `O(log N)` *(stack)* |
| **Reverse List (#206, #92, #25)** | 3-Pointer In-Place (`prev/curr/next`) | `O(N)` | `O(1)` |
| **Palindrome (#234) & Reorder (#143)** | Middle + Reverse 2nd Half + Walk/Weave | `O(N)` | `O(1)` |
| **Rotate Right (#61)** | Ring Closure + `k % length` Split | `O(N)` | `O(1)` |

---

## 07. Check Your Understanding & Module Wrap-Up

:::solution{title="Question 1: Why does LeetCode #148 (`sortList`) require tracking `midPrev` to set `midPrev.next = null`, whereas `middleNode` (#876) doesn't?"}
`middleNode` just returns a read-only pointer to the middle node. `sortList`, on the other hand, recursively passes `head` to `sortList(head)` for the left half! If `midPrev.next` remained linked to `mid`, a 2-node list `[2 -> 1]` would never split into `[2]` and `[1]`—causing `sortList(head)` to call itself infinitely on `[2 -> 1]` until `StackOverflowError`.
:::

:::solution{title="Question 2: In `detectCycle` (LC #142), why does moving `f = head` and `s = head + L` one step at a time guarantee they meet at the cycle entrance?"}
Suppose the distance from `head` to the cycle entrance is `d` steps. After `d` single steps, `f` arrives at the cycle entrance (`0 + d = d`). Meanwhile `s`, which started `L` steps ahead (`L =` exact cycle length), has walked `L + d` steps total—which wraps around the cycle `1` complete extra lap after `d` and lands on the **exact same cycle entrance node**!
:::

:::solution{title="Question 3: In `reverseBetween` / `reverseKGroup`, why must we check `if (last != null)` before writing `last.next = prev;`?"}
If reversal starts at the very first node (`left == 1`, or the very first group in `k`-Group), there is no node preceding the reversed chunk—so `last` is `null`. Trying `last.next` would throw a `NullPointerException`; instead, `head = prev` updates the list's starting node directly!
:::

**Module 2 Complete:** You now have both custom Linked List internals (`LL`, `DLL`, `CLL`) from [Lesson 2.1](/notes/linked-list-singly-doubly-circular-implementation) and every high-frequency interview pattern (**Recursion**, **Fast & Slow Pointers**, **Sorting**, and **In-Place Reversal**). Continue into [Module 03 — Lesson 3.1: Binary Trees & Binary Search Trees](/notes/binary-trees-introduction-traversals-and-bst)!

---

## 08. Practice Action Plan

- [ ] Trace **`reverseList`** (`prev`, `present`, `next`) on paper for `[1 -> 2 -> 3]` and an edge case list `[1]` and `null`.
- [ ] Trace **`detectCycle`** (LC #142) on a 6-node list with a 4-node cycle to verify why advancing `s` by `length` makes `f == s` at the cycle entry.
- [ ] Solve **Palindrome (#234)**, **Reorder List (#143)**, **Sort List (#148)**, and **Reverse Nodes in k-Group (#25)** back-to-back without checking the code—spotting which of the 3 patterns each piece uses!
