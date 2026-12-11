---
title: "Binary Exponentiation in Java (Recursive): Computing aᵇ % M in O(log b)"
description: "Why Java's Math.pow() fails exact integer arithmetic, Divide & Conquer exponentiation for even (2¹⁶) and odd (3¹³) powers, avoiding the 2-call O(b) recursion blunder, and 64-bit long + % M overflow-safe Java implementation."
subject: "data-structures-algorithms"
topic: "Binary Exponentiation"
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary-exponentiation", "divide-and-conquer", "modular-arithmetic", "recursion", "java", "competitive-programming"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.7"
---

Computing **`aᵇ`** (or **`(aᵇ) % M`**) shows up everywhere in DSA and competitive programming — from **Modular Multiplicative Inverse** (`b^(M - 2) % M` from [Lesson 4.4](/notes/modular-arithmetic-and-modulo-1e9-plus-7-in-java)) and combinatorics (`nCr % M`) to **Matrix Exponentiation** (`O(log N)` Fibonacci) and **LeetCode #50 (`Pow(x, n)`)**.

In this lesson, we derive **Recursive Binary Exponentiation** from scratch in **Java** — starting from why Java's built-in `Math.pow(a, b)` cannot be trusted for exact integer math, tracing how Divide & Conquer shrinks `10¹⁸` operations down to `~60`, and fixing every Java `int`/`long` overflow trap along the way.

---

## 1. Visual Architecture: `3¹³` Trace, Traps & Java Implementation

![Binary Exponentiation (Recursive) — O(log b) in Java](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.7_binary-exponentiation-recursive.svg)

---

## 2. Why Not Use Java's Built-In `Math.pow(a, b)`?

If `Math.pow(2, 3)` prints `8.0`, why don't we just use `Math.pow` everywhere? Two fatal reasons in Java:

1. **`Math.pow(double a, double b)` returns `double` — which loses integer precision!**
   A 64-bit IEEE-754 `double` can represent massive magnitudes (up to `~1.8 × 10³⁰⁸`), **but** it only stores **53 bits of significand** (~`15–17` decimal digits of exact precision). Beyond `2⁵³` (`9,007,199,254,740,992`), trailing digits silently round off:

   ```java
   double d = 1e24;
   System.out.printf("%.0f%n", d); // Prints 999999999999999983222784 instead of 10^24!
   ```

   We **never** rely on `double` for exact integer answers in DSA.
2. **No `% M` support:** Even for modest exponents like `2¹⁰⁰`, `Math.pow(2, 100)` overflows `long` (`9.22 × 10¹⁸`) and loses exact lower bits long before you can take `% 1_000_000_007L`.

---

## 3. Naive `O(b)` Loop vs. Divide-and-Conquer (`O(log b)`)

The brute-force integer loop multiplies `a` by itself `b` times:

```java
// O(b) time — works for small b, TLEs when b = 10^9 or 10^18!
static long powerNaive(long a, long b, long M) {
    long ans = 1;
    a %= M;
    for (long i = 0; i < b; i++) {
        ans = (ans * a) % M;
    }
    return ans;
}
```

When `b = 10⁹` or `10¹⁸`, an `O(b)` loop times out immediately. How do we make it **`O(log b)`**?

### Case 1: Even Power (`2¹⁶`)

Instead of multiplying `2` sixteen times, split the exponent in half recursively (**Divide & Conquer**):

```text
2¹⁶ = 2⁸ × 2⁸
2⁸  = 2⁴ × 2⁴
2⁴  = 2² × 2²
2²  = 2¹ × 2¹
```

Notice the magic: once you compute `2²`, you **square it** to get `2⁴`; square `2⁴` to get `2⁸`; square `2⁸` to get `2¹⁶`! Just **4 squarings** instead of `16` multiplications!

### Case 2: Odd Power (`3¹³`)

What if `b` is **odd** (e.g., `13`)? Pull out **one** factor of `a`, leaving an **even** exponent `b - 1 = 12` (whose half in integer division is `13 / 2 = 6`):

```text
3¹³ = 3 × 3⁶ × 3⁶
3⁶  = 3³ × 3³
3³  = 3 × 3¹ × 3¹
3¹  = 3 × 3⁰ × 3⁰      (Base case: 3⁰ = 1)
```

Putting both cases together gives the exact Binary Exponentiation recurrence:

:::formula{title="Binary Exponentiation Recurrence"}
f(a, 0) = 1
f(a, b) = f(a, b/2) × f(a, b/2)         if b is even  ((b & 1) == 0)
f(a, b) = a × f(a, b/2) × f(a, b/2)     if b is odd   ((b & 1) == 1)
:::

Because `b` is divided by `2` at every step, how many steps can happen before `b` hits `0`? At most **`⌊log₂ b⌋ + 1`** steps — just `~60` steps even for `b = 10¹⁸`!

---

## 4. The Fatal Complexity Blunder (`O(b)` vs. `O(log b)`)

Look closely at what happens if you translate the math formula **too literally** into Java:

```java
// BLUNDER! Still O(b) time because it calls binExpRecur TWICE per level!
static long badBinExp(long a, long b) {
    if (b == 0) return 1;
    if ((b & 1) == 1) {
        return a * badBinExp(a, b / 2) * badBinExp(a, b / 2); // 2 branches!
    }
    return badBinExp(a, b / 2) * badBinExp(a, b / 2);         // 2 branches!
}
```

Every call spawns **2 identical child calls**, building a full binary tree of depth `log₂ b`, which has **`2^(log₂ b) = b` total calls** — completely erasing the speedup!

**The fix:** Compute `binExpRecur(a, b / 2)` **once**, store it in `long res`, and multiply `res * res`!

---

## 5. Complete Java Implementation (Exact & Modular `% M`)

Let's examine both the plain version (for small powers fitting in `long`) and the production **modular** version (`% 1_000_000_007L`), paying close attention to Java's `int` / `long` overflow rules:

```java
// File: BinaryExponentiationRecursive.java
public class BinaryExponentiationRecursive {
    static final long M = 1_000_000_007L;

    // 1. Exact version (valid as long as a^b <= Long.MAX_VALUE)
    static long binExpExact(long a, long b) {
        if (b == 0) return 1L;
        long res = binExpExact(a, b / 2);
        if ((b & 1) == 1) {
            return a * res * res;
        }
        return res * res;
    }

    // 2. Modular version: computes (a^b) % M safely in O(log b)
    static long binExpMod(long a, long b) {
        if (b == 0) return 1L;
        a %= M; // Keep base < M before multiplying
        long res = binExpMod(a, b / 2);
        long sq = (res * res) % M; // Reduce res*res FIRST (< 10^18, fits long!)
        if ((b & 1) == 1) {
            return (a * sq) % M;   // Multiply by a AFTER reducing sq!
        }
        return sq;
    }

    public static void main(String[] args) {
        System.out.println("2^10 exact      = " + binExpExact(2, 10));         // 1024
        System.out.println("3^13 exact      = " + binExpExact(3, 13));         // 1594323
        System.out.println("2^100000 % M    = " + binExpMod(2, 100_000));      // 607723520
        // Fermat's Little Theorem Modular Inverse of 2 mod (10^9 + 7):
        System.out.println("2^-1 mod M      = " + binExpMod(2, M - 2));        // 500000004
    }
}
```

### Three Java-Specific Details to Notice

1. **`(b & 1) == 1` instead of `b % 2 != 0`:**
   Bitwise AND checks the least-significant bit directly in `1` CPU cycle (from [Lesson 4.5](/notes/binary-numbers-signed-ranges-and-overflow-in-java)).
2. **Why `sq = (res * res) % M` MUST run *before* multiplying by `a`:**
   Suppose `res ≈ 10⁹` and `a ≈ 10⁹`. If you wrote `(a * res * res) % M`, Java evaluates `(a * res) * res ≈ 10²⁷`, which **silently overflows `long`** (`9.22 × 10¹⁸`)! Reducing `sq = (res * res) % M` first caps `sq < 10⁹ + 7`, so `a * sq < 10¹⁸` stays safely inside `long`.
3. **If your method uses `int` parameters instead of `long`:**
   Even if `res` is `int` (`< 10⁹ + 7`), `res * res` overflows 32-bit `int` (`2.14 × 10⁹`)! Always either type everything as `long` or cast `(int) ((1L * res * res) % M)`.

:::note{title="Quick Connection: Modular Division Solved!"}
Remember in [Lesson 4.4](/notes/modular-arithmetic-and-modulo-1e9-plus-7-in-java) we previewed that `(a / b) % M` needs `b⁻¹ mod M`? Since `M = 1_000_000_007L` is prime, **Fermat's Little Theorem** states `b⁻¹ ≡ b^(M - 2) (mod M)` — which `binExpMod(2, M - 2)` just computed as `500000004` (`2 × 500000004 = 1_000_000_008 ≡ 1 mod 1_000_000_007`) in just **30 steps**!
:::

---

## 6. Complexity Analysis

| Metric | Complexity | Explanation |
|---|---|---|
| **Time Complexity** | **`O(log b)`** | Each recursive call halves `b` (`b / 2`) and performs `O(1)` work (`1` or `2` multiplications). |
| **Space Complexity** | **`O(log b)`** | Recursion call stack holds `⌊log₂ b⌋ + 1` frames simultaneously. |

---

## 7. Quick Self-Check

:::solution{title="Check Your Understanding (Click to Reveal Answers)"}
1. **How many recursive calls does `binExpMod(2, 16)` make (including the base case `b == 0`)?**
   - `16 → 8 → 4 → 2 → 1 → 0`: **`6` calls** (`⌊log₂ 16⌋ + 2`).

2. **Why does `(1L * res * res) % M` prevent overflow when `res` is a 32-bit `int` `< 10⁹ + 7`, whereas `(res * res) % M` fails?**
   - Multiplying `1L * res` promotes the product to **64-bit `long`** *before* `* res` executes, so `(10⁹ + 6)² ≈ 10¹⁸` fits inside `Long.MAX_VALUE` (`9.22 × 10¹⁸`). Without `1L`, `res * res` runs in 32-bit `int` and wraps around past `2.14 × 10⁹`.

3. **What happens if `a` is larger than `M` (say `a = 10¹⁸`) and you forget `a %= M`?**
   - On the first odd `b`, `a * sq` (`10¹⁸ × 10⁹ = 10²⁷`) immediately overflows `long`! Reducing `a %= M` guarantees `a < M` before any multiplication.
:::

---

## Summary & Next Steps

- [ ] Never use `Math.pow(a, b)` for exact integer exponentiation or `% M` problems in Java.
- [ ] Store `long res = binExpMod(a, b / 2)` **once** per frame to keep `O(log b)` time instead of `O(b)`.
- [ ] Reduce `(res * res) % M` *before* multiplying by `a` when `b` is odd so intermediates never exceed `10¹⁸`.
- [ ] Next up: continue to [Lesson 4.8: Binary Exponentiation in Java (Iterative)](/notes/binary-exponentiation-iterative-in-java) — eliminating recursion stack overhead (`O(1)` space) and inspecting the binary bits of `b` directly!
