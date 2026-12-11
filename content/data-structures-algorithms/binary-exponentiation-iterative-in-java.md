---
title: "Binary Exponentiation in Java (Iterative): Bitwise Powers in O(log b) & O(1) Space"
description: "Why iterative binary exponentiation beats recursion in practice, breaking b into binary bits (3¹³ via 13 = 1101₂), complete dry-run table, Java long & 1L overflow safety, and previewing huge bases, moduli (10¹⁸), and towers of exponents."
subject: "data-structures-algorithms"
topic: "Binary Exponentiation"
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary-exponentiation", "bit-manipulation", "modular-arithmetic", "java", "competitive-programming"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.8"
---

In [Lesson 4.7](/notes/binary-exponentiation-recursive-in-java), we built **Recursive Binary Exponentiation** (`O(log b)` time, `O(log b)` stack space). Whenever you have a choice between recursive and iterative implementations in competitive programming or production Java, **always prefer the iterative version**:

- **Zero call-stack overhead:** Iterative exponentiation runs in **`O(1)` auxiliary space** — no `StackOverflowError` risk and no JVM method-frame push/pop cost.
- **Cleaner inner loops:** When `binExpIter` is called inside a tight `O(N)` combinatorics or segment-tree loop, eliminating recursion makes it noticeably faster.

---

## 1. Visual Intuition: Binary Bits of `b` & `3¹³` Dry-Run

![Iterative Binary Exponentiation — Bitwise O(log b) Time, O(1) Space](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.8_binary-exponentiation-iterative.svg)

---

## 2. The Binary Insight: Decomposing `b` Into Powers of `2`

Take our example **`3¹³`**. Instead of halving `13` top-down recursively, write the exponent `13` in **binary**:

```text
13₁₀ = 1101₂ = (1 × 2³) + (1 × 2²) + (0 × 2¹) + (1 × 2⁰)
              = 8 + 4 + 0 + 1
```

By the laws of exponents (`a^(x + y) = a^x × a^y`), `3¹³` splits cleanly into powers of `3` whose exponents are powers of `2`:

:::formula{title="Binary Decomposition of 3¹³"}
3¹³ = 3^(8 + 4 + 1) = 3⁸ × 3⁴ × 3¹
:::

Notice the pattern:
- The candidate powers of `a` are `a¹ → a² → a⁴ → a⁸ → a¹⁶ → ...` (each step simply **squares** the previous value: `a = a * a`!).
- Which of those powers do we actually multiply into `ans`? **Only the positions where the corresponding bit of `b` is `1`!**
  - Bit `0` (weight `1`): `1` → multiply `ans` by `3¹`
  - Bit `1` (weight `2`): `0` → **skip** `3²`
  - Bit `2` (weight `4`): `1` → multiply `ans` by `3⁴`
  - Bit `3` (weight `8`): `1` → multiply `ans` by `3⁸`

And how many bits can `b` have? At most **`⌊log₂ b⌋ + 1`** bits — so the loop runs in **`O(log b)`** iterations!

---

## 3. Step-by-Step Dry Run for `3¹³` (`1101₂`)

At every iteration of `while (b > 0)`, we do three tiny operations:
1. Check bit `0` of `b`: `if ((b & 1) == 1)` → `ans = (ans * a) % M;`
2. Square the base for the next bit position: `a = (a * a) % M;`
3. Shift `b` right by `1` bit (`b >>= 1;`), discarding the bit we just inspected.

| Iteration | `b` (decimal & binary) | LSB `(b & 1)` | Action on `ans` | `a` becomes (for next bit) |
|---|---|---|---|---|
| **Start** | `13` (`1101₂`) | — | `ans = 1` | `3¹` (`3`) |
| **1** | `13` (`1101₂`) | **`1`** | `ans = 1 × 3¹ = 3¹` | `3²` (`9`) |
| **2** | `6` (`110₂`) | `0` | *skip* (`ans = 3¹`) | `3⁴` (`81`) |
| **3** | `3` (`11₂`) | **`1`** | `ans = 3¹ × 3⁴ = 3⁵` | `3⁸` (`6,561`) |
| **4** | `1` (`1₂`) | **`1`** | `ans = 3⁵ × 3⁸ = 3¹³` (`1,594,323`) | `3¹⁶` (`b` shifts to `0` → stop) |

In just **4 loop iterations**, we built `3¹³ = 1,594,323`!

---

## 4. Complete Java Implementation & Overflow Safety

```java
// File: BinaryExponentiationIterative.java
public class BinaryExponentiationIterative {
    static final long M = 1_000_000_007L;

    // Recommended Java version: uses long internally so (ans * a) and (a * a) never overflow 32-bit int
    static long binExpIter(long a, long b) {
        long ans = 1L;
        a %= M; // Critical if initial base a >= M (e.g., a = 10^18)
        while (b > 0) {
            if ((b & 1) == 1) {
                ans = (ans * a) % M;
            }
            a = (a * a) % M;
            b >>= 1;
        }
        return ans;
    }

    // If a contest API requires int parameters/return: promote with 1L before every *!
    static int binExpIterInt(int a, int b) {
        int ans = 1;
        a %= (int) M;
        while (b > 0) {
            if ((b & 1) == 1) {
                ans = (int) ((1L * ans * a) % M);
            }
            a = (int) ((1L * a * a) % M);
            b >>= 1;
        }
        return ans;
    }

    public static void main(String[] args) {
        System.out.println("3^13 % M       = " + binExpIter(3, 13));          // 1594323
        System.out.println("2^100000 % M   = " + binExpIter(2, 100_000));     // 607723520
        System.out.println("2^100000 (int) = " + binExpIterInt(2, 100_000));  // 607723520
        // Confirm exact match with Lesson 4.7's recursive version:
        System.out.println("10^18^2 % M    = " + binExpIter(1_000_000_000_000_000_000L, 2));
    }
}
```

### Why `binExpIter(long a, long b)` Is Cleaner Than `int` + `1L`

In `binExpIterInt`, if `ans = 500_000_000` and `a = 500_000_000`, writing `(ans * a) % M` without `1L *` overflows 32-bit `int` (`2.14 × 10⁹`) **before** `% M` runs (see [Lesson 4.5](/notes/binary-numbers-signed-ranges-and-overflow-in-java)). Using `long` for `ans` and `a` keeps `(10⁹ + 6)² ≈ 10¹⁸` comfortably inside `Long.MAX_VALUE` (`~9.22 × 10¹⁸`) without needing `1L` casts on every line!

---

## 5. Recursive vs. Iterative Comparison

| Feature | Recursive (`binExpMod`) | Iterative (`binExpIter`) |
|---|---|---|
| **Time Complexity** | `O(log b)` | `O(log b)` |
| **Auxiliary Space** | `O(log b)` call stack | **`O(1)`** |
| **Runtime Constant** | Stack frame push/pop overhead | Faster tight `while` loop |
| **When to Use** | Teaching / quick Divide & Conquer | **Default choice in CP & interviews** |

---

## 6. Three Harder Questions (When Inputs Exceed `10⁹`!)

Notice an important assumption in `binExpIter(long a, long b)`: we assumed **`M ≈ 10⁹`** and **`b ≤ 10¹⁸`**. What breaks if constraints grow even larger?

1. **What if the base `a` is huge (`a ≤ 10¹⁸` or `a = 2^(10^9)`)?**
   - If `a ≤ 10¹⁸`, our single line `a %= M;` right before the `while` loop reduces `a` below `10⁹ + 7` immediately — problem solved!
   - If `a` itself is `2^(10^9)`, compute `a = binExpIter(2, 1_000_000_000)` first!
2. **What if the modulo `M` is huge (`M = 10¹⁸ + 7`)?**
   - Now `(a * a) % M` can reach `(10¹⁸)² = 10³⁶`, which **overflows 64-bit `long`**!
   - Solution (coming next): **Binary Multiplication (`binMultiply`)** — computing `(a * b) % M` in `O(log b)` using additions instead of `*`, making `(a^b) % M` take `O((log b)²)` without overflowing `long`!
3. **What if the exponent `b` is unimaginably huge (`b = c^d`, e.g., `50^(64^32) % M`)?**
   - You cannot even fit `64^32` into a `long`!
   - Solution (coming next): **Euler's Totient Function & Fermat's Little Theorem** (`a^b % M = a^(b % (M - 1)) % M` when `M` is prime)!

---

## 7. Quick Self-Check

:::solution{title="Check Your Understanding (Click to Reveal Answers)"}
1. **Why does `a = (a * a) % M;` still run even when `(b & 1) == 0`?**
   - Because `a` tracks the power-of-2 weight of the *current bit position* (`a¹, a², a⁴, a⁸, ...`). Even if bit `1` is `0` (so we don't multiply `ans` by `a²`), bit `2` still needs `a⁴`, which comes from squaring `a²`!

2. **How many iterations does `binExpIter(7, 1_000_000_000_000_000_000L)` (`b = 10¹⁸`) run?**
   - Since `2⁶⁰ ≈ 1.15 × 10¹⁸`, `10¹⁸` has `60` bits — so the `while (b > 0)` loop executes just **`60` iterations**!

3. **What does `binExpIter(0, 0)` return in our code, and what about `binExpIter(5, 0)`?**
   - Since `b == 0` skips the `while (b > 0)` loop immediately, both return `ans = 1L` (matching the standard `0⁰ = 1` convention in combinatorics and `Math.pow(0, 0) == 1.0` in Java).
:::

---

## Summary & Next Steps

- [ ] Trace `binExpIter(3, 13)` via `13 = 1101₂` until `(b & 1)` + `a = (a * a) % M` + `b >>= 1` feels automatic.
- [ ] Use `binExpIter(long a, long b)` with `a %= M` before the loop as your default `O(log b)` time, `O(1)` space template in Java.
- [ ] Next up in Module 04: **Large Exponentiation (`M = 10¹⁸` with Binary Multiplication)** and **Super-Pow (`b = c^d` via Euler's Totient / ETF)**!
