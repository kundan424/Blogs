---
title: "GCD, LCM & Euclid's Algorithm in Java: Prime Exponents to O(log N) Recursion"
description: "Why GCD takes min prime exponents and LCM takes max prime exponents, proving (a × b) / GCD = LCM, deriving Euclid's recursive & iterative gcd(b, a % b) from school long division, why a < b auto-swaps without an if-check, O(log(min(a, b))) complexity, and array GCD & minimum fraction applications in Java."
subject: "data-structures-algorithms"
topic: "GCD, LCM & Euclid's Algorithm"
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "euclidean-algorithm", "gcd-lcm", "mathematics", "recursion", "java", "competitive-programming"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.6"
---

Back in school, you probably computed **GCD** (Greatest Common Divisor, also called **HCF** — Highest Common Factor) and **LCM** (Lowest Common Multiple) using prime factor trees. In [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm), we connected GCD to the *Die Hard* water-jug puzzle; now let's unpack the **exact prime-exponent proof**, derive **Euclid's Algorithm** step by step from **long division**, verify why argument order (`gcd(12, 18)` vs. `gcd(18, 12)`) fixes itself automatically, and implement all the classic interview applications in **Java**.

---

## 1. Visual Intuition: Prime Exponents & Euclid's Long Division

![GCD, LCM and Euclid's Algorithm: Prime Exponents to Long Division](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.6_gcd-lcm-euclid-and-fractions.svg)

---

## 2. GCD, LCM & The Prime-Exponent Proof for `(a × b) / GCD = LCM`

Let's start with concrete numbers:
- **`GCD(4, 12) = 4`** because `4` is the largest integer that divides both `4` and `12`.
- **`GCD(12, 18) = 6`** because `6` divides both `12` and `18`, and no integer larger than `6` divides both.

### How School Prime Factorization Computes Both

Write each number as a product of prime powers:

1. **Example 1 (`4` and `12`):**
   - `4  = 2² × 3⁰`
   - `12 = 2² × 3¹`
   - **GCD** picks the **minimum** power of every prime: `2^min(2, 2) × 3^min(0, 1) = 2² × 3⁰ = 4`.
   - **LCM** picks the **maximum** power of every prime: `2^max(2, 2) × 3^max(0, 1) = 2² × 3¹ = 12`.

2. **Example 2 (`12` and `18`):**
   - `12 = 2² × 3¹`
   - `18 = 2¹ × 3²`
   - **GCD** = `2^min(2, 1) × 3^min(1, 2) = 2¹ × 3¹ = 6`.
   - **LCM** = `2^max(2, 1) × 3^max(1, 2) = 2² × 3² = 36`.

### Why Does `LCM(a, b) = (a × b) / GCD(a, b)` Hold?

Look at what happens when you multiply `12 × 18` in prime-factor form:

```text
a × b = (2² × 3¹) × (2¹ × 3²)
```

Every prime appears **twice** in `a × b`: once with the **minimum** exponent (`2¹, 3¹` — which is literally `GCD`) and once with the **maximum** exponent (`2², 3²` — which is literally `LCM`)!

So dividing `a × b` by `GCD(a, b)` cancels the minimum exponents and leaves **only** the maximum exponents:

```text
(a × b) / GCD(12, 18) = (2² × 3¹ × 2¹ × 3²) / (2¹ × 3¹) = 2² × 3² = 36 = LCM(12, 18)
```

:::formula{title="The Fundamental GCD–LCM Identity"}
GCD(a, b) × LCM(a, b) = a × b
LCM(a, b) = (a / GCD(a, b)) × b     // Divide BEFORE multiplying to prevent Java overflow!
:::

Once you know `GCD(a, b)`, finding `LCM(a, b)` takes **`O(1)`** time! (Remember from [Lesson 4.5](/notes/binary-numbers-signed-ranges-and-overflow-in-java): always compute `(a / gcd(a, b)) * b` instead of `(a * b) / gcd(a, b)` so `a * b` never overflows a 32-bit `int` or 64-bit `long` unnecessarily.)

---

## 3. From School Long Division to Euclid's Algorithm

Remember how you found HCF/GCD by **continued long division** in school?
Keep dividing the larger number (**dividend**) by the smaller number (**divisor**) until the **remainder hits `0`**:
- When remainder `== 0`, the current **divisor** is the GCD.
- Otherwise, for the next step:
  - **New dividend** = old **divisor**
  - **New divisor** = old **remainder**

Let's trace `18` and `12`:

1. **Step 1:** Divide `18` by `12` → quotient `1`, remainder **`18 % 12 = 6`** (not zero).
2. **Step 2:** Old divisor `12` becomes the new dividend; old remainder `6` becomes the new divisor.
   Divide `12` by `6` → quotient `2`, remainder **`12 % 6 = 0`**.
3. Remainder is `0`! The divisor at this step is **`6`**, so **`GCD(18, 12) = 6`**.

Notice the self-similar recursive structure:
`gcd(18, 12)` reduces to `gcd(12, 6)`, which reduces to `gcd(6, 0)`:

:::formula{title="Euclid's GCD Recurrence"}
gcd(a, b) = gcd(b, a % b)     (while b ≠ 0)
Base Case:  gcd(a, 0) = a
:::

### Why Is `gcd(a, 0) = a` Mathematically True?

In the trace above, if we push one step past `12 % 6 = 0`:
- `gcd(12, 6)` calls `gcd(6, 12 % 6) = gcd(6, 0)`.
- Every non-zero integer divides `0` (`0 / a = 0` with remainder `0`), and the largest integer dividing `a` is `a` itself — so **`gcd(a, 0) = a`** cleanly terminates the recursion!

---

## 4. Complete Java Implementation (Recursive, Iterative & Built-In Note)

Unlike C++ (which provides `std::__gcd` / `std::gcd`), Java's `Math` class does **not** have a built-in `Math.gcd(int, int)`. Fortunately, Euclid's algorithm is just 3 lines in Java:

```java
// File: EuclidGcdLcm.java
import java.math.BigInteger;

public class EuclidGcdLcm {
    // 1. Recursive Euclidean GCD (handles negative inputs safely with Math.abs)
    static long gcd(long a, long b) {
        if (b == 0) {
            return Math.abs(a);
        }
        return gcd(b, a % b);
    }

    // 2. Iterative Euclidean GCD (O(1) stack space, preferred in tight loops)
    static long gcdIterative(long a, long b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b != 0) {
            long rem = a % b;
            a = b;
            b = rem;
        }
        return a;
    }

    // 3. Overflow-safe LCM using O(1) division-first order
    static long lcm(long a, long b) {
        if (a == 0 || b == 0) return 0;
        return (Math.abs(a) / gcd(a, b)) * Math.abs(b);
    }

    public static void main(String[] args) {
        System.out.println("gcd(4, 12)   = " + gcd(4, 12));     // 4
        System.out.println("gcd(18, 12)  = " + gcd(18, 12));    // 6
        System.out.println("gcd(12, 18)  = " + gcd(12, 18));    // 6 (auto-swaps!)
        System.out.println("lcm(12, 18)  = " + lcm(12, 18));    // 36

        // Java DOES have built-in GCD for BigInteger (great for > 64-bit numbers):
        BigInteger bigGcd = BigInteger.valueOf(12).gcd(BigInteger.valueOf(18));
        System.out.println("BigInteger gcd(12, 18) = " + bigGcd); // 6
    }
}
```

### Wait: What If We Pass the Smaller Number First (`gcd(12, 18)`)?

A very common question is: *"In long division, `a` was the larger dividend and `b` was the smaller divisor. Do we need an `if (a < b)` swap before calling `gcd(a, b)`?"*

**No!** Watch what happens automatically when `a = 12` and `b = 18`:
1. `gcd(12, 18)` computes `12 % 18`, which equals **`12`**.
2. So it immediately calls `gcd(18, 12)`!
3. Now the larger number is first, and the algorithm proceeds identically (`gcd(18, 12) → gcd(12, 6) → gcd(6, 0) → 6`).

It costs **at most 1 extra step** to swap itself automatically!

### Common Bug: Mixing Up the Base Case (`a == 0` vs. `b == 0`) with Divisor & Dividend

A frequent mistake is writing `if (a == 0) return Math.abs(b);` while still computing `gcd(a % b, a)`. That fails for two reasons:
1. **Crash when `b == 0`:** `gcd(12, 0)` skips `a == 0` and immediately throws `ArithmeticException: / by zero` on `12 % 0`.
2. **Wrong modulo direction:** Since `a` shrinks toward `0`, `a` is the **divisor** and `b` is the **dividend** — `a % b` divides the wrong way (e.g., `gcd(1, 1000)` loops `1 % 1000 = 1` until `StackOverflowError`).

**The Rule:** Whichever variable you guard in `if (... == 0)` **must be the divisor** (right-hand side of `%`):
- **Base case on `b` (standard):** `if (b == 0) return Math.abs(a); return gcd(b, a % b);`
- **Base case on `a`:** `if (a == 0) return Math.abs(b); return gcd(b % a, a);`

---

## 5. Time & Space Complexity

- **Time Complexity:** **`O(log(min(a, b)))`**
  - Every two iterations of Euclid's algorithm cut the larger argument at least in half (`a % b < a / 2` whenever `b <= a / 2`, and if `b > a / 2` then `a % b = a - b < a / 2`).
  - The **worst case** occurs on **consecutive Fibonacci numbers** (such as `55` and `89`), where every quotient is `1` and the remainder shrinks as slowly as possible — still logarithmic (`~1.44 × log₂(min(a, b))` steps, so `< 90` iterations even for `10¹⁸`!).
- **Space Complexity:**
  - **Recursive `gcd`:** `O(log(min(a, b)))` call-stack frames.
  - **Iterative `gcdIterative`:** **`O(1)`** auxiliary space.

---

## 6. Two Classic Applications You Will Use Everywhere

### Application 1: GCD of 3 or More Numbers (or an Entire Array)

How do you compute `gcd(a, b, c)`?
Because taking the minimum exponent of each prime is **associative** (`min(min(x, y), z) = min(x, y, z)`):

:::formula{title="GCD & LCM of Multiple Numbers"}
gcd(a, b, c) = gcd(gcd(a, b), c)
lcm(a, b, c) = lcm(lcm(a, b), c)
:::

```java
static long gcdArray(long[] arr) {
    long ans = arr[0];
    for (int i = 1; i < arr.length; i++) {
        ans = gcd(ans, arr[i]);
        if (ans == 1) return 1; // Early exit: GCD can never drop below 1!
    }
    return ans;
}
```

### Application 2: Reducing a Fraction `a / b` to Its Minimum Form

Suppose you are given a fraction like `12 / 18` and asked to print its **simplest (irreducible) fraction**.
Instead of looping over primes to cancel common factors one by one, divide both numerator and denominator by `g = gcd(a, b)`:

```java
static String minFraction(long num, long den) {
    long g = gcd(num, den);
    return (num / g) + "/" + (den / g); // 12/18 -> (12/6)/(18/6) -> "2/3"
}
```

Since `g` already contains all shared prime factors at their maximum common powers, `num / g` and `den / g` are guaranteed to be **coprime** (`gcd = 1`).

---

## 7. Quick Self-Check

:::solution{title="Check Your Understanding (Click to Reveal Answers)"}
1. **Trace `gcd(12, 18)` step by step.**
   - `gcd(12, 18)` → `12 % 18 = 12` → `gcd(18, 12)`
   - `gcd(18, 12)` → `18 % 12 = 6` → `gcd(12, 6)`
   - `gcd(12, 6)` → `12 % 6 = 0` → `gcd(6, 0)` → `b == 0` → returns **`6`**.

2. **Why is `gcd(0, 0)` equal to `0` in our implementation, and what is `gcd(0, 15)`?**
   - `gcd(0, 15)` calls `gcd(15, 0 % 15) = gcd(15, 0) = 15`.
   - `gcd(0, 0)` hits `b == 0` immediately and returns `0` by convention (every integer divides `0`, so there is no finite "greatest" divisor of `(0, 0)`).

3. **If `gcd(a, b) = 8` and `lcm(a, b) = 96`, what is `a × b`?**
   - By `gcd(a, b) × lcm(a, b) = a × b`, `a × b = 8 × 96 =` **`768`**.
:::

---

## Summary & Next Steps

- [ ] Practice deriving `LCM(a, b) = (a / GCD(a, b)) * b` from minimum and maximum prime exponents (`12` & `18`).
- [ ] Memorize the 3-line Euclidean helper `gcd(a, b)` (both recursive and iterative) since Java has no `Math.gcd(int, int)`.
- [ ] Apply `gcd(ans, arr[i])` with early exit on `1` and `(num / g) + "/" + (den / g)` for fraction simplification problems.
- [ ] Next up: continue to [Lesson 4.7: Binary Exponentiation in Java (Recursive)](/notes/binary-exponentiation-recursive-in-java) to compute `(a^b) % M` in `O(log b)` time and unlock **Modular Multiplicative Inverse**!
