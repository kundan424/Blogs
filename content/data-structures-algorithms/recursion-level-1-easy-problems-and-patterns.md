---
title: "Recursion Level 1 (Easy Problems): Stack Unwinding, Helper Functions & Propagating Values"
slug: recursion-level-1-easy-problems-and-patterns
subject: data-structures-algorithms
abstract: Build core recursive problem-solving patterns across 8 foundational exercises—printing N to 1 vs. 1 to N via stack unwinding, Factorial and Sum, Sum and Product of Digits, the n-- vs. --n infinite recursion trap, Reversing a Number with external state vs. a pure helper function, Palindrome checking, Counting Zeros, and Number of Steps to Reduce to Zero.
tags:
  - dsa
  - recursion
  - call-stack
  - helper-functions
  - java
published: true
publishDate: Dec 08, 2026
updatedDate: Dec 08, 2026
readTime: 24m read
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
  lesson: "1.2"
---

# Recursion Level 1 (Easy Problems): Stack Unwinding, Helper Functions & Propagating Values

In [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations), we built the mechanics of recursion from the ground up: how frames live and pop on the Call Stack, why base conditions prevent `StackOverflowError`, how to draw recursion trees, and how to decide which variables belong in arguments, body, or return statements.

Now it is time to turn that mental model into **pattern fluency** using foundational ("Level 1") problems.

:::callout{type="info" title="Where This Lesson Fits in the Complete Recursion Roadmap"}
These easy problems are not about memorizing tricks—each one introduces a **reusable recursive pattern** that you will rely on in every upcoming topic in this series:
1. **Level 1 Easy Problems (This Lesson):** Pre-call vs. post-call execution, return propagation, `--n` vs. `n--`, and helper functions.
2. **Upcoming — Arrays & Patterns + Sorting/Searching:** Passing and returning arrays/lists, recursive pattern printing, Bubble/Selection/Merge/Quick Sort.
3. **Upcoming — Strings, Subsets & Backtracking:** String manipulation, Subset/Subsequence trees, and full Backtracking (**N-Queens**, **N-Knights**, **Sudoku Solver**).
:::

Make sure you have read [Lesson 1.1](/notes/recursion-introduction-call-stack-and-recurrence-relations) first—we will use Call Stack tracing, base conditions, and the 3 variable slots directly throughout every example below.

---

## 01. Printing `N` to `1`, `1` to `N`, and Both (`Nto1.java`)

### Problem 1: Print `N` down to `1`

Given `n = 5`, print `5 4 3 2 1` using a single recursive function call.

1. **Break it down:** `fun(5)` prints `5` and delegates printing `4 3 2 1` to `fun(4)`.
2. **Base condition:** Stop when `n == 0` (`return;`). *(Equivalently, stop at `n == 1`, print `1`, and `return;`—recursion problems often allow multiple valid base cases.)*
3. **Return type:** We are only printing, not returning a computed value—so the method is `void`, and we do **not** write `return fun(n - 1);`.

### Problem 2: Print `1` up to `N` (Stack Unwinding!)

Now pause and think: how do you print **`1 2 3 4 5`** instead of `5 4 3 2 1`, still starting from `funRev(5)`?

Look at **when** printing happens relative to the recursive call:
- In `fun(n)`, we print `n` **before** calling `fun(n - 1)`—so `5` prints immediately while the stack is **building up**.
- In `funRev(n)`, we tell `funRev(5)`: *"Hold `5` in your stack frame. Wait until `funRev(4)` finishes printing `1 2 3 4`, and ONLY THEN print `5`!"*

In other words: **swap the two lines** so `System.out.println(n);` runs **after** the recursive call returns (while the Call Stack is **unwinding / emptying**)!

### Problem 3: Print `N → 1` AND `1 → N` (`funBoth`)

Combine both ideas: print `n` *before* the recursive call (going down the stack) AND *after* the recursive call (coming back up the stack):

```java title="Nto1.java"
public class Nto1 {
    public static void main(String[] args) {
        fun(5);       // 5 4 3 2 1
        funRev(5);    // 1 2 3 4 5
        funBoth(5);   // 5 4 3 2 1 1 2 3 4 5
    }

    static void fun(int n) {
        if (n == 0) {
            return;
        }
        System.out.println(n); // Runs while BUILDING the stack
        fun(n - 1);
    }

    static void funRev(int n) {
        if (n == 0) {
            return;
        }
        funRev(n - 1);
        System.out.println(n); // Runs while UNWINDING the stack
    }

    static void funBoth(int n) {
        if (n == 0) {
            return;
        }
        System.out.println(n); // Going down
        funBoth(n - 1);
        System.out.println(n); // Coming back up
    }
}
```

![Pre-Call Work vs. Post-Call Stack Unwinding](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.2_stack-building-vs-unwinding.svg)

![The fun(n--) Infinite Recursion Trap vs. fun(--n)](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.2_n-minus-minus-trap.svg)

### Complete Dry Run: `funRev(5)`

| Step | Action | Stack (Bottom → Top) | Printed Output |
| :--- | :--- | :--- | :--- |
| **1** | `funRev(5)` pauses at `funRev(4)` | `[main, f(5)]` | `—` |
| **2** | `funRev(4)` pauses at `funRev(3)` | `[main, f(5), f(4)]` | `—` |
| **3** | `funRev(3)` pauses at `funRev(2)` | `[main, f(5), f(4), f(3)]` | `—` |
| **4** | `funRev(2)` pauses at `funRev(1)` | `[main, f(5), f(4), f(3), f(2)]` | `—` |
| **5** | `funRev(1)` pauses at `funRev(0)` | `[main, f(5), f(4), f(3), f(2), f(1)]` | `—` |
| **6** | `funRev(0)` hits `n == 0` → returns & pops | `[main, f(5), f(4), f(3), f(2), f(1)]` | `—` |
| **7** | `f(1)` resumes after call → prints `1` & pops | `[main, f(5), f(4), f(3), f(2)]` | `1` |
| **8** | `f(2)` resumes → prints `2` & pops | `[main, f(5), f(4), f(3)]` | `1 2` |
| **9** | `f(3)` resumes → prints `3` & pops | `[main, f(5), f(4)]` | `1 2 3` |
| **10** | `f(4)` resumes → prints `4` & pops | `[main, f(5)]` | `1 2 3 4` |
| **11** | `f(5)` resumes → prints `5` & pops | `[main]` | `1 2 3 4 5` |

**Complexity:** Both **Time Complexity** and **Space Complexity** are **`O(N)`**—because `N` frames are executed and `N` frames sit simultaneously in Stack Memory.

:::callout{type="tip" title="Why This Pattern Reappears in Trees"}
Placing work *before* the recursive call vs. *after* the recursive call is the exact foundation behind **Pre-order** (work before children) and **Post-order** (work after children) Binary Tree traversals!
:::

---

## 02. Returning Computed Results: Factorial & Sum (`Factorial.java`, `Sum.java`)

Now let us switch from `void` functions to functions that **return an `int`**.

### Problem: Factorial of `N`

Given `n = 5`, compute `5! = 5 × 4 × 3 × 2 × 1 = 120`.

1. **Break it down:** `fact(5) = 5 × fact(4)`, `fact(4) = 4 × fact(3)`, and so on.
2. **Recurrence Relation:** `fact(n) = n * fact(n - 1)`
3. **Base condition:** Since `0! = 1` and `1! = 1`, `if (n <= 1) return 1;` handles both cleanly.
4. **Why `return` is mandatory on the recursive line:** If `fact(5)` promises to return an `int`, then `fact(4)` (the same function!) also returns an `int` to the exact line where it was called—so `fact(5)` can multiply `5` by that returned integer and `return` the product up to `main()`.

```java title="FactorialAndSum.java"
public class FactorialAndSum {
    public static void main(String[] args) {
        System.out.println(fact(5)); // 120
        System.out.println(sum(5));  // 15
    }

    static int fact(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * fact(n - 1);
    }

    // Identical structure: swap '*' for '+' (and note sum(0) = 0)
    static int sum(int n) {
        if (n <= 1) {
            return n; // Handles n = 0 -> 0 and n = 1 -> 1
        }
        return n + sum(n - 1);
    }
}
```

### Complete Dry Run: `fact(5)`

| Step | Stack Frame | Waiting Expression | Returned Value |
| :--- | :--- | :--- | :--- |
| **1** | `fact(5)` | `5 * fact(4)` | Waits for `fact(4)` |
| **2** | `fact(4)` | `4 * fact(3)` | Waits for `fact(3)` |
| **3** | `fact(3)` | `3 * fact(2)` | Waits for `fact(2)` |
| **4** | `fact(2)` | `2 * fact(1)` | Waits for `fact(1)` |
| **5** | `fact(1)` | Hits base case `n <= 1` | Returns **`1`** to `fact(2)` |
| **6** | `fact(2)` resumes | `2 * 1` | Returns **`2`** to `fact(3)` |
| **7** | `fact(3)` resumes | `3 * 2` | Returns **`6`** to `fact(4)` |
| **8** | `fact(4)` resumes | `4 * 6` | Returns **`24`** to `fact(5)` |
| **9** | `fact(5)` resumes | `5 * 24` | Returns **`120`** to `main()` |

---

## 03. Digit-by-Digit Recursion: Sum & Product of Digits

Whenever a problem asks you to process an integer **digit by digit**, reach immediately for the two modulo/division primitives:
- **Last digit:** `n % 10` (e.g., `1342 % 10 = 2`)
- **Remaining prefix:** `n / 10` (e.g., `1342 / 10 = 134`)

### Sum of Digits (`DigitSum.java`)

For `n = 1342`, compute `1 + 3 + 4 + 2 = 10`.
- **Recurrence:** `sum(n) = (n % 10) + sum(n / 10)`
- **Base Condition:** When `n == 0`, return `0`.

### Product of Digits & The Base-Case Zero Trap (`DigitProduct.java`)

What if we swap `+` for `*` to compute `1 × 3 × 4 × 2 = 24`?

**Watch the trap!** If you keep `if (n == 0) return 0;` as your base case, the base call returns `0`, and **every single multiplication unwinding above it multiplies by `0`**—producing `0` for *every* input!

Instead, stop when **one digit remains**: `if (n % 10 == n) { return n; }`.
- For `1342`, recursion stops at `n = 1` and returns `1` (`1 * 3 * 4 * 2 = 24`).
- If the input *contains* a zero (like `505`), the `0` digit multiplies in normally (`5 * 0 * 5 = 0`).
- If the input itself is `0`, `0 % 10 == 0` triggers immediately and returns `0`.

```java title="DigitSumAndProduct.java"
public class DigitSumAndProduct {
    public static void main(String[] args) {
        System.out.println(digitSum(1342));     // 10
        System.out.println(digitProduct(1342)); // 24
        System.out.println(digitProduct(505));  // 0
    }

    static int digitSum(int n) {
        if (n == 0) {
            return 0;
        }
        return (n % 10) + digitSum(n / 10);
    }

    static int digitProduct(int n) {
        // Base case: single digit left (avoids multiplying the entire chain by 0!)
        if (n % 10 == n) {
            return n;
        }
        return (n % 10) * digitProduct(n / 10);
    }
}
```

### Dry Run: `digitSum(1342)`

1. `digitSum(1342)` → `2 + digitSum(134)`
2. `digitSum(134)` → `4 + digitSum(13)`
3. `digitSum(13)` → `3 + digitSum(1)`
4. `digitSum(1)` → `1 + digitSum(0)`
5. `digitSum(0)` → base case returns **`0`**
6. Unwind: `1 + 0 = 1` → `3 + 1 = 4` → `4 + 4 = 8` → `2 + 8 =` **`10`**

**Complexity:** Because `n` is divided by `10` at each step, the number of recursive calls equals the number of digits: **`O(log10 N)`** time and **`O(log10 N)`** stack space.

---

## 04. Concept Spotlight: Why `fun(n--)` Crashes with `StackOverflowError`

Before moving to harder digit problems, test your intuition on this tiny 5-line snippet:

```java title="ConceptTrap.java"
static void concept(int n) {
    if (n == 0) {
        return;
    }
    System.out.println(n);
    concept(n--); // BUG! Prints 5 endlessly until StackOverflowError
}
```

Why does `concept(5)` print `5` thousands of times and crash?

Because **`n--` (post-decrement)** and **`--n` (pre-decrement)** do **not** behave the same way when passed into a function call:
- **`concept(n--)`:** Passes the *current* value of `n` (`5`) into the recursive call **first**, and schedules `n = n - 1` *after* that evaluation. So the next stack frame receives `5`—and passes `5` again—forever!
- **`concept(--n)`:** Subtracts `1` **first** (`5 → 4`), and *then* passes the updated value `4` into the recursive call.

```java title="ConceptFixed.java"
static void concept(int n) {
    if (n == 0) {
        return;
    }
    System.out.println(n);
    concept(--n); // Subtracts first, then passes 4 -> 3 -> 2 -> 1 -> 0
}
```

---

## 05. Reversing a Number: External State vs. Pure Helper Function (`Reverse.java`)

**Problem:** Given `n = 1234`, return `4321` (without converting `n` to a `String`).

Let us trace why reversing digits has a subtle twist compared to `digitSum`:
In `1234`, the last digit `4` must move all the way to the **thousands place** (`4 × 1000 + 321`). We can solve this in two completely different ways—and **Way 2** introduces one of the most important patterns in recursion.

### Way 1: Using an External Accumulator (`sum`)

If we keep `static int sum = 0;` outside the function, each frame shifts `sum` left by one decimal place (`sum * 10 + rem`) and passes `n / 10` down:

```java title="ReverseWay1.java"
public class ReverseWay1 {
    static int sum = 0;

    static void rev1(int n) {
        if (n == 0) {
            return;
        }
        int rem = n % 10;
        sum = sum * 10 + rem;
        rev1(n / 10);
    }

    public static void main(String[] args) {
        rev1(1234);
        System.out.println(sum); // 4321
    }
}
```

**Dry Run (`rev1(1234)`):**
- `n = 1234`: `rem = 4` → `sum = 0 * 10 + 4 = 4` → calls `rev1(123)`
- `n = 123`: `rem = 3` → `sum = 4 * 10 + 3 = 43` → calls `rev1(12)`
- `n = 12`: `rem = 2` → `sum = 43 * 10 + 2 = 432` → calls `rev1(1)`
- `n = 1`: `rem = 1` → `sum = 432 * 10 + 1 = 4321` → calls `rev1(0)` → returns.

Notice why `rev1` returns `void`: it mutates the shared `sum` variable outside the function. That works, but relying on external mutable state is "cheating" slightly—what if we want a **pure recursive function `int rev2(int n)`** with no external variable?

### Way 2: Pure Recursion via a Helper Function (`helper(n, digits)`)

To place `4` in the thousands place (`4 × 10³`), `3` in the hundreds place (`3 × 10²`), and `2` in the tens place (`2 × 10¹`), the recursive function needs to know **how many digits remain** (`digits`).

:::callout{type="important" title="The Helper Function Rule"}
Sometimes a recursive call needs **extra arguments** (like `digits`, a running `count`, or an index `i`) that the caller of `rev2(1234)` should not have to compute or pass. **Whenever you need extra arguments across recursive calls, keep the public method signature clean and delegate to a `private` helper function!**
:::

We know from basic math that the number of digits in a positive integer `n` is `(int)(Math.log10(n)) + 1` (for `1234`, `log10(1234) ≈ 3.09` → `3 + 1 = 4` digits).

```java title="ReverseWay2.java"
public class ReverseWay2 {
    static int rev2(int n) {
        int digits = (int) (Math.log10(n)) + 1;
        return helper(n, digits);
    }

    private static int helper(int n, int digits) {
        // Base condition: single digit remaining
        if (n % 10 == n) {
            return n;
        }
        int rem = n % 10;
        return rem * (int) (Math.pow(10, digits - 1)) + helper(n / 10, digits - 1);
    }

    public static void main(String[] args) {
        System.out.println(rev2(1234)); // 4321
    }
}
```

### Complete Dry Run: `rev2(1234)`

1. `rev2(1234)` computes `digits = (int)Math.log10(1234) + 1 = 4`, calls `helper(1234, 4)`.
2. `helper(1234, 4)` → `rem = 4` → `4 * 10³ + helper(123, 3)` = `4000 + helper(123, 3)`.
3. `helper(123, 3)` → `rem = 3` → `3 * 10² + helper(12, 2)` = `300 + helper(12, 2)`.
4. `helper(12, 2)` → `rem = 2` → `2 * 10¹ + helper(1, 1)` = `20 + helper(1, 1)`.
5. `helper(1, 1)` → `1 % 10 == 1` → **Base case hits!** Returns **`1`**.
6. Unwind: `20 + 1 = 21` → `300 + 21 = 321` → `4000 + 321 =` **`4321`** → returned to `main()`.

---

## 06. Checking Palindromes (`Palindrome.java`)

Once you have `rev(n)`, checking whether an integer is a palindrome takes one line:

```java title="Palindrome.java"
public class Palindrome {
    static boolean palin(int n) {
        return n == rev(n);
    }

    static int rev(int n) {
        if (n == 0) return 0;
        int digits = (int) (Math.log10(n)) + 1;
        return helper(n, digits);
    }

    private static int helper(int n, int digits) {
        if (n % 10 == n) {
            return n;
        }
        int rem = n % 10;
        return rem * (int) (Math.pow(10, digits - 1)) + helper(n / 10, digits - 1);
    }

    public static void main(String[] args) {
        System.out.println(palin(12321)); // true
        System.out.println(palin(1234));  // false
        System.out.println(palin(1));     // true
    }
}
```

*(Preview for Arrays & Strings ahead: for strings or arrays like `"abcba"`, instead of reversing the whole value, you pass `start` and `end` indices to a helper and recursively compare `s[start] == s[end]` moving inward!)*

---

## 07. Special Pattern: Passing State Down & Returning the Same Value Up (`CountZeros.java`)

**Problem:** Count the number of `0` digits in an integer `n` (e.g., `30204` → `2`).

Look closely at **how the return value travels** in this problem—this is a critical pattern you will reuse in Array searches, Binary Search, and Tree problems:

1. We pass the running counter `c` **down** in the helper's arguments (`helper(n, 0)`).
2. When `n % 10 == 0`, we call `return helper(n / 10, c + 1);`; otherwise, we call `return helper(n / 10, c);`.
3. When we hit the base condition (`if (n == 0) return c;`), **`return c` executes ONCE** at the bottom of the stack.
4. Every waiting frame above simply forwards that exact returned number (`2`) straight back up to `main()` **without modifying it**!

```java title="CountZeros.java"
public class CountZeros {
    public static void main(String[] args) {
        System.out.println(count(30204));    // 2
        System.out.println(count(30210004)); // 4
    }

    static int count(int n) {
        return helper(n, 0);
    }

    // Special pattern: how to return the final base-case value unchanged to all callers above
    private static int helper(int n, int c) {
        if (n == 0) {
            return c; // Hit ONCE at the bottom; value bubbles all the way up
        }

        int rem = n % 10;
        if (rem == 0) {
            return helper(n / 10, c + 1);
        }
        return helper(n / 10, c);
    }
}
```

![Helper Function Pattern: Passing State Down and Propagating Base Result Up](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.2_helper-value-propagation.svg)

### Complete Dry Run: `count(30204)`

| Step | Active Frame | `n % 10` | Decision | Return Flow |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `count(30204)` | `—` | Calls `return helper(30204, 0)` | Receives **`2`** → returns `2` to `main()` |
| **2** | `helper(30204, 0)` | `4 ≠ 0` | Calls `return helper(3020, 0)` | Receives **`2`** → forwards `2` |
| **3** | `helper(3020, 0)` | `0 == 0` | Increments `c` → `return helper(302, 1)` | Receives **`2`** → forwards `2` |
| **4** | `helper(302, 1)` | `2 ≠ 0` | Calls `return helper(30, 1)` | Receives **`2`** → forwards `2` |
| **5** | `helper(30, 1)` | `0 == 0` | Increments `c` → `return helper(3, 2)` | Receives **`2`** → forwards `2` |
| **6** | `helper(3, 2)` | `3 ≠ 0` | Calls `return helper(0, 2)` | Receives **`2`** → forwards `2` |
| **7** | `helper(0, 2)` | `—` | **Base Case `n == 0`!** | Returns **`c = 2`** once! |

---

## 08. Applying the Pattern to LeetCode #1342 (`Steps.java`)

**Problem (*Number of Steps to Reduce a Number to Zero*):** Given an integer `num`, return the number of steps to reduce it to zero:
- If `num` is **even**, divide it by `2`.
- If `num` is **odd**, subtract `1` from it.

Notice that this uses the **exact same helper + counter propagation pattern** as `CountZeros`!

```java title="Steps.java"
public class Steps {
    public static void main(String[] args) {
        System.out.println(numberOfSteps(41)); // 8
        System.out.println(numberOfSteps(14)); // 6
    }

    public static int numberOfSteps(int num) {
        return helper(num, 0);
    }

    private static int helper(int num, int steps) {
        if (num == 0) {
            return steps;
        }

        if (num % 2 == 0) {
            return helper(num / 2, steps + 1);
        }
        return helper(num - 1, steps + 1);
    }
}
```

### Complete Dry Run: `numberOfSteps(41)`

| Step | Call | Parity | Next Call |
| :--- | :--- | :--- | :--- |
| **1** | `helper(41, 0)` | `41` is odd | `helper(40, 1)` |
| **2** | `helper(40, 1)` | `40` is even | `helper(20, 2)` |
| **3** | `helper(20, 2)` | `20` is even | `helper(10, 3)` |
| **4** | `helper(10, 3)` | `10` is even | `helper(5, 4)` |
| **5** | `helper(5, 4)` | `5` is odd | `helper(4, 5)` |
| **6** | `helper(4, 5)` | `4` is even | `helper(2, 6)` |
| **7** | `helper(2, 6)` | `2` is even | `helper(1, 7)` |
| **8** | `helper(1, 7)` | `1` is odd | `helper(0, 8)` |
| **9** | `helper(0, 8)` | **Base case `num == 0`** | Returns **`8`** all the way up to `main()` |

---

## 09. Summary & Check Your Understanding

| Pattern Learned | Core Idea | Example From This Lesson |
| :--- | :--- | :--- |
| **Pre-call vs. Post-call work** | Code *before* the call runs on push; code *after* runs on pop/unwind | `fun(n)` vs. `funRev(n)` vs. `funBoth(n)` |
| **Return propagation (with computation)** | Wait for sub-call result, combine with local `n`, and `return` | `fact(n)`, `digitSum(n)`, `digitProduct(n)` |
| **Base-case edge guards** | Pick a base case that does not corrupt the operator | `n % 10 == n` in `digitProduct` |
| **Argument evaluation timing** | `n--` passes `n` before subtracting; `--n` subtracts first | `concept(--n)` vs. `concept(n--)` |
| **Helper function + Base propagation** | Pass extra state (`digits`, `c`, `steps`) down; bubble final base answer up unchanged | `rev2(n)`, `count(n)`, `numberOfSteps(num)` |

:::solution{title="Question 1: What does count(0) return in our CountZeros code above—and how would you handle n = 0 as an edge case?"}
In `CountZeros.java`, calling `count(0)` hits `if (n == 0) return c;` immediately with `c = 0`, so it returns `0` instead of `1`! If you want `count(0)` to return `1`, handle `if (n == 0) return 1;` inside the public `count(int n)` wrapper *before* calling `helper(n, 0)`—so `n == 0` inside `helper` still cleanly signals "no digits left."
:::

:::solution{title="Question 2: In ReverseWay2, why did we NOT need Math.pow inside helper if we used the sum * 10 + rem trick inside an argument?"}
You can avoid `Math.pow` and `Math.log10` completely by passing the running reversed number `rev` as an argument to `helper(n, rev)`:
```java
static int revPure(int n) {
    return helper(n, 0);
}

private static int helper(int n, int rev) {
    if (n == 0) return rev;
    return helper(n / 10, rev * 10 + (n % 10));
}
```
Notice how this combines the `sum * 10 + rem` accumulator from `ReverseWay1` with the **helper + base-propagation** pattern from `CountZeros`—pure, no `Math.pow`, and tail-recursive!
:::

---

## 10. Practice Action Plan Before the Next Lesson

- [ ] Trace `funBoth(4)` and `digitSum(509)` on **pen and paper** showing every stack push and unwind.
- [ ] Run `concept(n--)` once in your IDE debugger to see `n = 5` stay `5` across frames before throwing `StackOverflowError`.
- [ ] Practice writing `CountZeros` and `Steps` without looking—focusing on how `return helper(...)` forwards the base case result untouched up the Call Stack (you will use this exact pattern next in [Lesson 1.3: Recursion with Arrays](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search)).
