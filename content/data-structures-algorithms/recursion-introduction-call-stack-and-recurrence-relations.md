---
title: "Introduction to Recursion: Call Stack Mechanics, Base Conditions & Recurrence Relations"
slug: recursion-introduction-call-stack-and-recurrence-relations
subject: data-structures-algorithms
abstract: Build rock-solid intuition for recursion from first principles—tracing how function calls live and unwind on the Call Stack, turning repeated functions into a single recursive call with a base condition, walking through complete pen-and-paper dry runs of Fibonacci and Binary Search, and connecting recurrence relations to upcoming lessons on Time Complexity, Merge/Quick Sort, Permutations, and Dynamic Programming.
tags:
  - dsa
  - recursion
  - call-stack
  - fibonacci
  - binary-search
  - java
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 22m read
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
  lesson: "1.1"
---

# Introduction to Recursion: Call Stack Mechanics, Base Conditions & Recurrence Relations

Recursion is the single most important topic in Data Structures, Algorithms, and coding interviews.

If you skip recursion or settle for a blurry mental model, almost every major topic ahead breaks down: **Linked Lists**, **Binary Trees**, **Binary Search Trees (BSTs)**, **Heaps** (internal upheap and downheap), **Graph Traversals (DFS/BFS)**, **Backtracking**, and—above all—**Dynamic Programming (DP)** all sit directly on top of recursion. Roughly 90% of the DSA curriculum builds on this foundation.

:::callout{type="warning" title="Expect Confusion in Week One—That Means You Are Learning"}
Almost every beginner hits a wall when starting recursion. That confusion is **normal**—it is not a flaw in your ability or the material. Once you trace enough call stacks on **pen and paper** and watch them run in a **debugger**, the mental model clicks permanently and topics like Trees and Dynamic Programming become dramatically easier.
:::

**Prerequisites:** Before diving in, make sure you are comfortable with **functions/methods** (parameters and return values) and **Stack vs. Heap memory** ([Lesson 1.1 of Java Core](/notes/java-oop-classes-objects-stack-heap-new-keyword)).

---

## 01. Intuition First: A Function Calling Another Function

Instead of jumping straight to *"a function calling itself,"* let us build the mechanics using ordinary functions first.

### Example 1: Printing `"Hello World"` Five Times Without Editing `message()`

Suppose you have a tiny function that prints `"Hello World"` once:

```java title="Message.java"
public class Message {
    public static void main(String[] args) {
        message();
    }

    static void message() {
        System.out.println("Hello World");
    }
}
```

Now imagine two rules:
1. You must call **only one function** from `main()` (namely `message()`).
2. You **cannot** duplicate `System.out.println("Hello World");` five times inside `message()`.

How can `message()` print `"Hello World"` five times? By delegating to helper functions `message1()`, `message2()`, `message3()`, and `message4()`:

```java title="MessageChain.java"
public class MessageChain {
    public static void main(String[] args) {
        message();
    }

    static void message() {
        System.out.println("Hello World");
        message1();
    }

    static void message1() {
        System.out.println("Hello World");
        message2();
    }

    static void message2() {
        System.out.println("Hello World");
        message3();
    }

    static void message3() {
        System.out.println("Hello World");
        message4();
    }

    static void message4() {
        System.out.println("Hello World");
    }
}
```

```text title="Output"
Hello World
Hello World
Hello World
Hello World
Hello World
```

Trace what happens when `message4()` finishes printing its line: it does **not** jump straight out of the entire program. Control returns to the exact line in `message3()` where `message4()` was called. Then `message3()` ends and returns to `message2()`, which returns to `message1()`, which returns to `message()`, which finally returns to `main()`.

### Example 2: Printing `1 2 3 4 5` with Chained Functions

Let us sharpen this example with numbers. Write a function chain where `main()` calls `print1(1)` once, and the program prints `1`, `2`, `3`, `4`, `5`—again without adding extra print statements or loops:

```java title="NumbersExample.java"
public class NumbersExample {
    public static void main(String[] args) {
        print1(1);
    }

    static void print1(int n) {
        System.out.println(n);
        print2(2);
    }

    static void print2(int n) {
        System.out.println(n);
        print3(3);
    }

    static void print3(int n) {
        System.out.println(n);
        print4(4);
    }

    static void print4(int n) {
        System.out.println(n);
        print5(5);
    }

    static void print5(int n) {
        System.out.println(n); // Special: does NOT call print6!
    }
}
```

Look closely at `print1`, `print2`, `print3`, `print4`, and `print5`:
- Every single one takes one `int n` parameter.
- Every single one prints `n`.
- `print1` through `print4` have the **exact same body structure**: print `n`, then call the next function with `n + 1`.
- Only `print5` differs—it prints `5` and stops without making another call.

Before we collapse these 5 functions into one recursive function, let us look under the hood at **how the JVM executes function calls in Stack Memory**.

---

## 02. How Function Calls Work Internally (The Call Stack)

Forget the word *recursion* for two minutes. In Java (and C++, Python, JavaScript, Go), every active function call lives in **Stack Memory** according to two non-negotiable rules:

1. **While a function has not finished executing, it remains on the Stack.**
2. **When a function finishes executing, it is removed (popped) from the Stack, and the flow of the program is restored to the exact line where that function was called.**

Think of it like a parent asking you to buy groceries: while you are out at the store, you are an active frame on the Stack, and your parent is paused at home waiting for you to return. Once you hand back the groceries, your job is done—you leave the Stack and control resumes inside your parent's routine.

### Complete Call Stack Dry Run: `NumbersExample.java`

Watch what happens frame by frame when `NumbersExample.main()` runs:

| Step | Action | Console Output | Active Stack (Bottom → Top) | What Is Waiting? |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Program starts; `main()` enters Stack | `—` | `[main]` | First function in, last out |
| **2** | `main()` calls `print1(1)` | `—` | `[main, print1(1)]` | `main` pauses at `print1(1);` |
| **3** | `print1` prints `1`, calls `print2(2)` | `1` | `[main, print1(1), print2(2)]` | `print1` pauses at `print2(2);` |
| **4** | `print2` prints `2`, calls `print3(3)` | `1, 2` | `[main, print1(1), print2(2), print3(3)]` | `print2` pauses at `print3(3);` |
| **5** | `print3` prints `3`, calls `print4(4)` | `1, 2, 3` | `[main, print1(1), print2(2), print3(3), print4(4)]` | `print3` pauses at `print4(4);` |
| **6** | `print4` prints `4`, calls `print5(5)` | `1, 2, 3, 4` | `[main, print1(1), print2(2), print3(3), print4(4), print5(5)]` | `print4` pauses at `print5(5);` |
| **7** | `print5` prints `5`; no more lines → **pops** | `1, 2, 3, 4, 5` | `[main, print1(1), print2(2), print3(3), print4(4)]` | Flow restored to end of `print4` |
| **8** | `print4` finishes → **pops** | `1, 2, 3, 4, 5` | `[main, print1(1), print2(2), print3(3)]` | Flow restored to end of `print3` |
| **9** | `print3` finishes → **pops** | `1, 2, 3, 4, 5` | `[main, print1(1), print2(2)]` | Flow restored to end of `print2` |
| **10** | `print2` finishes → **pops** | `1, 2, 3, 4, 5` | `[main, print1(1)]` | Flow restored to end of `print1` |
| **11** | `print1` finishes → **pops** | `1, 2, 3, 4, 5` | `[main]` | Flow restored to end of `main` |
| **12** | `main()` finishes → **pops** (Program over) | `1, 2, 3, 4, 5` | `[]` (empty) | Execution complete |

Notice that `main()` is always the **first function pushed onto the Stack** and the **last function popped off the Stack**.

---

## 03. What Is Recursion? Base Conditions, `StackOverflowError` & Tail Recursion

Now ask yourself: in `NumbersExample.java`, if the prompt asked you to print **100,000 numbers**, would you copy-paste `print1()` through `print100000()`?

Of course not! Because every function had the **same body and same parameter type**, we can replace all five functions with **one function that calls itself**.

**Definition:** **Recursion** is simply a function calling itself.

### Step 1: What Happens Without a Base Condition?

Suppose we collapse `print1..print5` into `print(int n)` and blindly call `print(n + 1)`:

```java title="InfiniteRecursion.java"
public class InfiniteRecursion {
    public static void main(String[] args) {
        print(1);
    }

    static void print(int n) {
        System.out.println(n);
        print(n + 1); // Keeps calling itself forever!
    }
}
```

When you run this, the console prints `1`, `2`, `3`, ... `19000+` and then **crashes**:

```text title="Runtime Crash"
1
2
...
19412
Exception in thread "main" java.lang.StackOverflowError
```

Why did it crash?
1. Even though it is the **same function name** (`print`), **each recursive call creates a separate frame in Stack Memory** with its own copy of `n`.
2. Because no call ever finishes, **no frame is ever popped off the Stack**.
3. `print(1)` waits for `print(2)`, which waits for `print(3)`, ..., until the computer's Stack Memory limit is exceeded—throwing a **`StackOverflowError`** (yes, that is literally where the website *Stack Overflow* got its name).

### Step 2: Adding the Base Condition

To stop the calls at `5` (matching `print5` in our earlier example), we add a **Base Condition**—an `if` check where our recursion stops making new recursive calls:

```java title="NumbersExampleRecursion.java"
public class NumbersExampleRecursion {
    public static void main(String[] args) {
        print(1);
    }

    static void print(int n) {
        // Base condition: stop making new recursive calls at n == 5
        if (n == 5) {
            System.out.println(5);
            return;
        }

        System.out.println(n);

        // Recursive call (Tail Recursion: last statement in the function)
        print(n + 1);
    }
}
```

![Call Stack Lifecycle (LIFO)](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.1_call-stack-frames.svg)

![Base Condition Preventing StackOverflowError](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.1_base-condition-overflow.svg)

Trace how this behaves:
- `print(1)` prints `1` and stays in Stack waiting for `print(2)`.
- `print(2)` prints `2` and stays in Stack waiting for `print(3)`.
- `print(3)` prints `3` and stays in Stack waiting for `print(4)`.
- `print(4)` prints `4` and stays in Stack waiting for `print(5)`.
- `print(5)` hits `if (n == 5)`: prints `5` and executes `return;` **before** reaching `print(n + 1)`.
- Now `print(5)` pops → `print(4)` pops → `print(3)` pops → `print(2)` pops → `print(1)` pops → `main()` pops.

### Tail Recursion vs. Non-Tail Recursion

Look at the last line of `print(int n)`: `print(n + 1);`.

Once `print(n)` calls `print(n + 1)`, there is **no work left to do** when `print(n + 1)` returns—no addition, no multiplication, no post-processing. When the recursive call is the **very last statement executed** in a function, it is called **Tail Recursion**.

Contrast that with Fibonacci (`return fibo(n - 1) + fibo(n - 2);`) which we will trace shortly: there, the function must wait for *both* recursive calls to finish and **then add their results together** before returning. That extra work after the recursive call means Fibonacci is **not** tail recursion.

---

## 04. Why Use Recursion? (And How It Connects to Iteration & Space Complexity)

If a simple `for` loop can print `1` to `5`, why bother with recursion at all?

1. **Breaking big, complex problems into smaller ones:** Problems like **Tower of Hanoi**, **Tree/Graph traversals**, **Permutations**, and **Dynamic Programming** are dramatically simpler to express recursively than with raw loops.
2. **Recursion ↔ Iteration conversion:** You can convert any recursive solution into an iterative (loop-based) solution and vice versa. In practice (especially in **Dynamic Programming**), engineers often **solve the problem recursively first** to get the logic right, then convert it into an iterative table to optimize performance.
3. **Space Complexity is NOT constant:** Because every simultaneous recursive call occupies a frame on the Call Stack, printing `1` to `N` recursively takes **`O(N)` auxiliary stack space**, whereas a `for` loop prints `1` to `N` in **`O(1)` space**.

:::callout{type="info" title="Upcoming Connection: Time & Space Complexity of Recursion"}
In our dedicated Time & Space Complexity analysis ahead, we will analyze recursive space complexity formally (stack depth = maximum height of the recursion tree) and derive exact time-complexity formulas for both linear and divide-and-conquer recurrences.
:::

---

## 05. The 5-Step Framework to Understand & Solve Any Recursion Problem

Whenever you face a new recursive problem—whether today or in Graph/DP interviews—follow these exact 5 steps on **pen and paper**:

1. **Identify if you can break the problem down into smaller sub-problems.** (Can `solve(N)` be expressed in terms of `solve(N - 1)` or `solve(N / 2)`?)
2. **Write the Recurrence Relation** (express the relationship as a formula).
3. **Draw the Recursion Tree** (visualize every call as a node branching into its child calls).
4. **Trace the flow of the tree on pen & paper (and in a debugger):**
   - Watch how frames are pushed onto and popped off the Stack.
   - Focus on **left-subtree vs. right-subtree execution**: the *entire* left subtree finishes before the right subtree even begins!
5. **Track the return values:** Check **what type** is returned, **what value** is computed at each step, and **where** each call returns until control exits `main()`.

Let us put all 5 steps into practice on two classic problems: **Fibonacci Numbers** and **Binary Search**.

---

## 06. Complete Dry Run #1: Finding the Nth Fibonacci Number

**Problem:** Given `n`, find the `n`-th Fibonacci number (0-indexed):

- Index: `0, 1, 2, 3, 4, 5, 6, 7, ...`
- Value: `0, 1, 1, 2, 3, 5, 8, 13, ...`

Each number (from index 2 onward) is the sum of the previous two numbers.

### Applying the 5-Step Framework

1. **Can we break it down?** Yes! To find the `n`-th Fibonacci number, we just need the `(n - 1)`-th and `(n - 2)`-th Fibonacci numbers.
2. **Recurrence Relation:**
   $$F(n) = F(n - 1) + F(n - 2)$$
3. **Base Condition:** Base conditions come from **answers we already know** in the problem statement:
   - `fibo(0) = 0`
   - `fibo(1) = 1`
   In code, both collapse cleanly into `if (n < 2) { return n; }`.

```java title="Fibonacci.java"
public class Fibonacci {
    public static void main(String[] args) {
        int ans = fibo(4);
        System.out.println(ans); // Prints 3
    }

    static int fibo(int n) {
        // Base condition: answers we already know
        if (n < 2) {
            return n;
        }

        // Not tail recursion: must wait for both calls, then add & return
        return fibo(n - 1) + fibo(n - 2);
    }
}
```

### Visualizing the Recursion Tree & Complete Dry Run for `fibo(4)`

![Fibonacci(4) Recursion Tree and Overlapping Subproblems](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.1_fibonacci-tree.svg)

Crucial rule: In `return fibo(n - 1) + fibo(n - 2);`, Java evaluates the **left operand `fibo(n - 1)` completely** before calling `fibo(n - 2)`. Let us trace every single push, return, and pop for `fibo(4)`:

| Step | Event / Active Call | Stack (Bottom → Top) | Return / Result |
| :--- | :--- | :--- | :--- |
| **1** | `main()` calls `fibo(4)` | `[main, f(4)]` | `f(4)` needs `f(3)` first |
| **2** | `f(4)` calls left child `f(3)` | `[main, f(4), f(3)]` | `f(3)` needs `f(2)` first |
| **3** | `f(3)` calls left child `f(2)` | `[main, f(4), f(3), f(2)]` | `f(2)` needs `f(1)` first |
| **4** | `f(2)` calls left child `f(1)` | `[main, f(4), f(3), f(2), f(1)]` | Base case! `f(1)` returns **`1`** to `f(2)` and pops |
| **5** | `f(2)` now calls right child `f(0)` | `[main, f(4), f(3), f(2), f(0)]` | Base case! `f(0)` returns **`0`** to `f(2)` and pops |
| **6** | `f(2)` adds `1 + 0 = 1`, returns to `f(3)` | `[main, f(4), f(3)]` | `f(2)` resolves to **`1`** and pops |
| **7** | `f(3)` now calls right child `f(1)` | `[main, f(4), f(3), f(1)]` | Base case! `f(1)` returns **`1`** to `f(3)` and pops |
| **8** | `f(3)` adds `1 + 1 = 2`, returns to `f(4)` | `[main, f(4)]` | `f(3)` resolves to **`2`** and pops |
| **9** | `f(4)` now calls right child `f(2)` | `[main, f(4), f(2)]` | Recomputes `f(2)` from scratch! |
| **10** | `f(2)` calls `f(1)` → `1`, then `f(0)` → `0` | `[main, f(4), f(2), ...]` | `f(2)` adds `1 + 0 = 1`, returns **`1`** to `f(4)` and pops |
| **11** | `f(4)` adds `2 + 1 = 3`, returns to `main()` | `[main]` | `ans = 3`; `main()` prints `3` and exits |

### Why `fibo(50)` Hangs Forever (Interconnecting Lessons 1.2 & 1.5)

Try changing `fibo(4)` to `fibo(50)`—a tiny number for a modern CPU—and run the program. It stalls and refuses to finish!

Look back at steps **3–6** and **9–10** in the table above: even for `n = 4`, **`fibo(2)` was computed twice**. For `n = 50`, the tree explodes with billions of duplicate subtrees computing the exact same `fibo(k)` values over and over.

:::callout{type="tip" title="Two Upcoming Solutions to This Exact Bottleneck"}
1. **Math & Complexity Analysis:** Many tutorials loosely claim recursive Fibonacci is `O(2^n)`. That is only a loose upper bound—the *exact* time complexity is the **Golden Ratio** raised to `n`: `((1 + √5) / 2)^n ≈ (1.618)^n`. Even better, you can derive a **closed-form formula** that computes `fibo(n)` in `O(1)`!
2. **Dynamic Programming (Memoization):** When two or more recursive calls do the exact same work (overlapping subproblems), storing each solved answer once (**Memoization**) collapses `(1.618)^n` down to **`O(n)`**!
:::

---

## 07. Working with Variables in Recursion + Complete Dry Run #2: Binary Search

The second place beginners get stuck (right after the Call Stack) is knowing **where to put variables** in a recursive function. Every variable falls into exactly one of **three slots**:

| Variable Slot | Rule: What Goes Here? | Binary Search Example |
| :--- | :--- | :--- |
| **1. Function Arguments** | Variables that **must be passed to future recursive calls** | `int[] arr`, `int target`, `int s` (start), `int e` (end) |
| **2. Function Body** | Variables **specific only to the current call frame** (not needed by sub-calls) | `int m = s + (e - s) / 2` |
| **3. Return Type** | What the function sends back. **Crucial rule:** if the method has a non-`void` return type, **always `return` the result of any recursive sub-call!** | `return search(arr, target, m + 1, e);` |

Think about why `s` and `e` go in the **arguments** while `m` stays in the **body**:
- `s` and `e` define the shrinking subarray window `[s .. e]` that the *next* call must search—so they have to be passed into the next frame.
- `m` is only the midpoint of *this* frame's window. Once Frame 1 narrows `[0 .. 6]` to `[4 .. 6]`, Frame 1's `m = 3` is irrelevant to Frame 2.

And why must you write `return search(...)` instead of just `search(...)`? Because if Frame 3 finds the answer `6` and returns it to Frame 2, and Frame 2 forgets to `return` that value to Frame 1, the answer dies mid-stack and never reaches `main()`.

### Recursive Binary Search Code

```java title="BinarySearchRecursion.java"
public class BinarySearchRecursion {
    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4, 55, 66, 78};
        int target = 78;
        System.out.println(search(arr, target, 0, arr.length - 1)); // Prints 6
    }

    static int search(int[] arr, int target, int s, int e) {
        // Base condition 1: search space exhausted, target not found
        if (s > e) {
            return -1;
        }

        // Body variable: specific to this call frame only
        int m = s + (e - s) / 2;

        // Base condition 2: target found at index m
        if (arr[m] == target) {
            return m;
        }

        // Target is in the left half -> shrink end to m - 1
        if (target < arr[m]) {
            return search(arr, target, s, m - 1);
        }

        // Target is in the right half -> shrink start to m + 1
        return search(arr, target, m + 1, e);
    }
}
```

### Complete Dry Run: `arr = [1, 2, 3, 4, 55, 66, 78]`, `target = 78`

![Binary Search Recursion Flow and Variable Slots](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.1_binary-search-flow.svg)

Let us trace every frame from `main()` down to index `6` and back up:

| Step | Active Frame | `s` | `e` | `m = s + (e - s) / 2` | `arr[m]` vs `target (78)` | Decision / Stack State |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `search(arr, 78, 0, 6)` | `0` | `6` | `0 + (6 - 0) / 2 = 3` | `arr[3] = 4 < 78` | Right half! Calls `return search(arr, 78, 4, 6)` |
| **2** | `search(arr, 78, 4, 6)` | `4` | `6` | `4 + (6 - 4) / 2 = 5` | `arr[5] = 66 < 78` | Right half! Calls `return search(arr, 78, 6, 6)` |
| **3** | `search(arr, 78, 6, 6)` | `6` | `6` | `6 + (6 - 6) / 2 = 6` | `arr[6] = 78 == 78` | **Base Case 2 hit!** Returns **`6`** |
| **4** | Unwind to Frame `(4, 6)` | — | — | — | — | Receives `6`, immediately executes `return 6;` |
| **5** | Unwind to Frame `(0, 6)` | — | — | — | — | Receives `6`, immediately executes `return 6;` |
| **6** | Unwind to `main()` | — | — | — | — | Prints **`6`** and exits |

**What if `target = 67` (not in array)?**
- Frame `(0, 6)` → `m = 3` (`4 < 67`) → calls `(4, 6)`
- Frame `(4, 6)` → `m = 5` (`66 < 67`) → calls `(6, 6)`
- Frame `(6, 6)` → `m = 6` (`78 > 67`) → calls `(6, 5)`
- Frame `(6, 5)` → hits **`s > e` (`6 > 5`)** → returns **`-1`**, which bubbles all the way back to `main()`.

---

## 08. Two Families of Recurrence Relations

Compare the recurrence relations of the two algorithms we just traced:

:::formula{title="Linear Recurrence vs. Divide & Conquer Recurrence"}
Linear (Fibonacci):          F(n) = F(n - 1) + F(n - 2)
Divide & Conquer (BinSearch): T(N) = O(1) + T(N / 2)
:::

1. **Linear Recurrence Relations** (like Fibonacci): the problem size shrinks linearly by subtraction (`n - 1`, `n - 2`). When a linear recurrence makes two branching calls per frame, the number of calls grows exponentially.
2. **Divide and Conquer Recurrence Relations** (like Binary Search): the search space is **reduced by a constant factor** (`N / 2`, `N / 3`, `N / 4`) at every step, after doing `O(1)` comparison work. Shrinking by division slashes the problem space dramatically faster than subtraction!

---

## 09. How This Lesson Connects to What Comes Next

Everything in this first lesson was deliberately designed to set up the rest of the **Recursion** module and your entire DSA roadmap:

- **Next — [Lesson 1.2: Recursion Level 1 (Easy Problems)](/notes/recursion-level-1-easy-problems-and-patterns):** Put these exact Call Stack rules into practice across 8 foundational problems—printing while building vs. unwinding the stack (`N → 1` and `1 → N`), factorial & digit math, the `n--` vs. `--n` trap, and using **helper functions** to pass extra variables and return base-case values back up the stack.
- **Upcoming — Recursion with Arrays, Patterns, Sorting & Searching:** We will pass and return arrays/lists inside recursive calls and scale Binary Search's **Divide & Conquer** recurrence (`T(N) = O(1) + T(N / 2)`) into Merge Sort and Quick Sort (`T(N) = O(N) + 2T(N / 2)`).
- **Upcoming — Strings, Subsets & Backtracking:** Moving from 1-call and 2-call trees to variable branching across Strings, Subsets, and Backtracking problems like **N-Queens**, **N-Knights**, and **Sudoku Solver**.
- **Upcoming — Trees, Graphs & Dynamic Programming:** The overlapping `fibo(2)` call you spotted in the `fibo(4)` tree is the exact gateway into **Memoization & DP**, and DFS left-before-right tree order powers **Binary Trees, BSTs, Heaps, and Graphs**.

---

## 10. Check Your Understanding

Pause and predict the answer before unfolding each solution.

:::solution{title="Question 1: Why does forgetting `return` before `search(arr, target, m + 1, e)` cause a compile error or wrong behavior?"}
In Java, `search(...)` has return type `int`. If you write `search(arr, target, m + 1, e);` without `return` on the final line, Java rejects it with `error: missing return statement`—because calling a method does not automatically return its result from the caller! Always match the sub-call's `return` to the method's return type.
:::

:::solution{title="Question 2: In `fibo(4)`, how many total times is `fibo(1)` called—and why?"}
`fibo(1)` is called **3 times**:
1. Step 4: Left child of the left `fibo(2)` (under `fibo(3)`).
2. Step 7: Right child of `fibo(3)`.
3. Step 10: Left child of the right `fibo(2)` (under `fibo(4)`).

This repeated computation of `fibo(1)` and `fibo(2)` is called **overlapping subproblems**—the exact problem Dynamic Programming solves!
:::

:::solution{title="Question 3: What happens if you print `n` AFTER `print(n + 1)` instead of BEFORE it in `NumbersExampleRecursion`?"}
```java
static void print(int n) {
    if (n == 5) {
        System.out.println(5);
        return;
    }
    print(n + 1);           // Recursive call FIRST
    System.out.println(n);  // Print while unwinding!
}
```
It prints **`5 4 3 2 1`** in reverse! Because `System.out.println(n)` waits in each stack frame until the deeper call finishes and pops, the prints execute as the Call Stack **unwinds** from `n = 5` back down to `n = 1`. Also notice: because `System.out.println(n)` now runs *after* `print(n + 1)`, this reversed version is **no longer tail recursion**.
:::

---

## 11. Action Plan Before Moving On

- [ ] Open your IDE, set a **breakpoint** on `fibo(4)` and `search(arr, 78, 0, 6)`, and **step into** every frame while watching the Call Stack pane.
- [ ] Draw the full recursion tree for **`fibo(5)`** on **pen and paper**, numbering every call in exact DFS order and marking every repeated subtree.
- [ ] Trace **`search(arr, 2, 0, 6)`** (a target on the left half) and **`search(arr, 67, 0, 6)`** (missing target returning `-1`) by hand before moving to Lesson 1.2.
