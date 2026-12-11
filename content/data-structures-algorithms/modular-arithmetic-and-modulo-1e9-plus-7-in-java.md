---
title: "Modular Arithmetic in Java: Why Contests Say Print Answer Modulo 10⁹ + 7"
description: "Why 21! silently overflows Java's 64-bit long, the 4 modular arithmetic formulas (+, *, - with Java's + M negative-remainder fix, and / via modular inverse), step-by-step associative proofs with M = 47, and the two mathematical reasons contests choose M = 10⁹ + 7."
subject: "data-structures-algorithms"
topic: "Modular Arithmetic"
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "modular-arithmetic", "modulo", "1e9-plus-7", "overflow", "java", "competitive-programming"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.4"
---

If you have solved competitive programming problems on Codeforces, LeetCode, or CodeChef, you have seen this sentence dozens of times at the bottom of a problem statement:

> **"Since the answer can be very large, return it modulo `10⁹ + 7` (`1_000_000_007`)."**

Beginners often copy-paste `const int M = 1e9 + 7;` without knowing three critical things:

1. **Why** does the problem ask for `% M` in the first place? (And why applying `% M` only at the very end in `System.out.println(ans % M)` still gives the **wrong answer**!)
2. **How** do addition, multiplication, subtraction, and division behave under `% M` — especially in **Java**, where negative numbers and `int * int` overflow bite silently?
3. **Why `10⁹ + 7` specifically?** Why not `10⁹`, `10⁹ + 6`, or `10¹⁸ + 7`?

In [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm), we introduced the core modulo identities briefly alongside GCD and LCM. Now let's build the complete intuition, derive every formula, see how Java's primitive types (`int` and `long`) interact with `% M`, and lock in habits that eliminate overflow bugs forever.

---

## 1. Visual Intuition: Overflow & Modular Arithmetic at a Glance

![Modular Arithmetic in Java: Preventing Overflow and Why M = 10^9 + 7](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.4_modular-arithmetic-and-1e9-plus-7.svg)

---

## 2. The Problem: Why Even Java's 64-Bit `long` Breaks Early

Suppose a problem gives you an integer `N` (up to `100`) and asks you to print `N!` (the factorial of `N`):

```
N! = 1 × 2 × 3 × ... × N
```

Let's see what happens when you write the naive loop in Java using `long`:

```java
// File: FactorialOverflowDemo.java
public class FactorialOverflowDemo {
    public static void main(String[] args) {
        long fact = 1;
        for (int i = 1; i <= 25; i++) {
            fact = fact * i;
            System.out.println(i + "! = " + fact);
        }
    }
}
```

Look at what Java actually prints around `i = 20` and `i = 21`:

- `20! = 2,432,902,008,176,640,000` → **Fits** cleanly inside `Long.MAX_VALUE` (`9,223,372,036,758,079,999`, roughly `9.22 × 10¹⁸`).
- `21! = 51,090,942,171,709,440,000` → Exceeds `2⁶³ - 1`! Java wraps around via two's complement and prints **`-4,249,290,049,419,214,848`**!

:::note{title="Java Trap: Silent Overflow & Why double Cannot Rescue You"}
Unlike Python (which automatically switches to arbitrary-precision integers) or Java's `BigInteger` (which gets slow in tight `O(N)` / `O(N²)` loops or explodes in memory when numbers have millions of digits like `10⁵!`), Java's `int` (32-bit) and `long` (64-bit) **silently wrap around** when they overflow — no exception is thrown.

And switching to `double` does not save you either: a 64-bit IEEE-754 `double` only keeps **~15–17 significant decimal digits** of precision (`53` bits of mantissa), so `21!` loses exact ones digits and fails exact equality checks!
:::

Because calculating exact `100!` or `10⁵!` directly is either impossible in fixed-width `64`-bit hardware registers or painfully slow, problem setters ask you to print **`answer % M`** — for example, `N! % M`.

### Wait: What Happens If We Only Put `% M` in `println`?

```java
// WRONG: Overflows BEFORE % M ever runs!
long fact = 1;
for (int i = 2; i <= n; i++) {
    fact = fact * i; // wraps negative at i = 21!
}
System.out.println(fact % M);
```

If `fact` already overflowed into garbage at `i = 21`, taking `% M` at the end just takes the remainder of corrupted bits. To keep `fact` small **throughout the entire loop**, we need the **4 Modular Arithmetic formulas**.

---

## 3. The 4 Modular Arithmetic Formulas (Java Edition)

Every competitive programming problem that asks for `answer % M` relies on these four identities.

### 1. Addition Modulo `M`

:::formula{title="Modular Addition (Associative Across Any Number of Terms)"}
(a + b) % M = ((a % M) + (b % M)) % M
:::

This generalizes cleanly to any sequence `a₀ + a₁ + a₂ + ...`:

```text
(a₀ + a₁ + a₂) % M
  = ((a₀ + a₁) % M + (a₂ % M)) % M
  = ((((a₀ % M) + (a₁ % M)) % M) + (a₂ % M)) % M
```

In Java, if `sum` is already reduced modulo `M` (`0 <= sum < M`), adding the next element `x` keeps the result mathematically identical whether you add all elements first or reduce after **every single addition**:

```java
sum = (sum + (x % M)) % M;
```

### 2. Multiplication Modulo `M`

:::formula{title="Modular Multiplication (Keep Intermediate Product in 64-bit long!)"}
(a × b) % M = ((a % M) × (b % M)) % M
:::

Just like addition, multiplication is associative:

```text
(a × b × c) % M = (((a % M) × (b % M)) % M × (c % M)) % M
```

Let's test this by hand on **`5! % 47`** (using `M = 47` from the lecture example):

- **Exact factorial first:** `5! = 120`, and `120 % 47 = 26` (since `47 × 2 = 94`, `120 - 94 = 26`).
- **Using `% 47` at every multiplication:**

```text
5! % 47 = (1 × 2 × 3 × 4 × 5) % 47
        = ((1 × 2 × 3 × 4) % 47 × (5 % 47)) % 47
        = (24 × 5) % 47
        = 120 % 47
        = 26
```

Now trace what happens for `N = 21` (or `N = 100,000`) with `M = 47`:

```java
// File: FactorialModulo.java
import java.util.Scanner;

public class FactorialModulo {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long M = 47L; // Try switching to 1_000_000_007L for standard contests!

        long fact = 1;
        for (int i = 2; i <= n; i++) {
            fact = (fact * (i % M)) % M;
        }
        System.out.println(fact);
    }
}
```

Why does `fact` **never** overflow now?
Because after every iteration, `fact` is guaranteed to lie in `[0, M - 1]` (i.e., `0` to `46` here, or `0` to `10⁹ + 6` in standard contests). Even when `i = 10⁵`, `fact × (i % M)` is at most `~10¹⁴` when `M = 10⁹ + 7` — way below `Long.MAX_VALUE` (`~9.22 × 10¹⁸`)!

:::tip{title="Java 32-bit int Trap on Multiplication"}
Suppose `a` and `b` are Java `int` variables already reduced modulo `M = 1_000_000_007`, for example `a = 1_000_000` and `b = 1_000_000`.
If you write:
`int prod = (a * b) % M;`
Java multiplies `a * b` as **32-bit `int` first** (`10¹² > 2.14 × 10⁹`), overflowing **before** `% M` executes!

Always promote at least one operand to `long` before multiplying:
`int prod = (int) ((1L * (a % M) * (b % M)) % M);`
:::

### 3. Subtraction Modulo `M` (The Negative-Remainder Trap!)

Many beginners guess subtraction works identically to addition:

```java
// BUGGY IN JAVA if (a % M) < (b % M)!
long diff = ((a % M) - (b % M)) % M;
```

Why is that **wrong**?
Take `a = 5`, `b = 8`, and `M = 47`:
- `(5 % 47) - (8 % 47) = 5 - 8 = -3`.
- In Java, `-3 % 47` evaluates to **`-3`** (because Java's `%` operator keeps the sign of the dividend, whereas modular arithmetic defines remainders in `[0, M - 1]`).
- Mathematically, `-3 ≡ 44 (mod 47)`.

So the true subtraction formula adds `M` before the outer `% M`:

:::formula{title="Modular Subtraction (Always Positive in Java)"}
(a − b) % M = ((a % M) − (b % M) + M) % M
:::

#### Why Does Adding `+ M` Not Change the Answer?

Apply the Addition Formula `(X + Y) % M = ((X % M) + (Y % M)) % M` with `X = (a % M) - (b % M)` and `Y = M`:

```text
((a % M) - (b % M) + M) % M
  = ( (((a % M) - (b % M)) % M) + (M % M) ) % M
  = ( (((a % M) - (b % M)) % M) + 0 ) % M
```

Because `M % M = 0`, adding `+ M` leaves the congruence value **unchanged**, while shifting any negative difference in `[-(M - 1), -1]` cleanly into `[1, M - 1]`! And if `(a % M) - (b % M)` was already positive (say `5`), `(5 + 47) % 47 = 52 % 47 = 5` — still exact!

:::note{title="What If a or b Itself Could Be Negative?"}
If an input `a` might already be negative (e.g., `a = -5` in a prefix-sum subarray problem), `a % M` in Java is `-5`, so `((a % M) - (b % M) + M) % M` could still dip negative if `b % M` is positive. Normalize any potentially negative value `x` with:
`long norm = ((x % M) + M) % M;`
(or `Math.floorMod(x, M)` in Java 8+).
:::

### 4. Division Modulo `M` (Preview)

You **cannot** distribute modulo directly over division:

```text
(a / b) % M   ≠   ((a % M) / (b % M)) % M     // FALSE!
```

Quick counterexample: let `a = 6`, `b = 2`, `M = 5`.
- True value: `(6 / 2) % 5 = 3 % 5 = 3`.
- Naive split: `((6 % 5) / (2 % 5)) % 5 = (1 / 2) % 5 = 0` (integer division gives `0 != 3`!).

Instead, division modulo `M` turns into multiplication by the **modular multiplicative inverse** of `b`:

:::formula{title="Modular Division (Using Modular Multiplicative Inverse b⁻¹)"}
(a / b) % M = ((a % M) × (b⁻¹ % M)) % M
:::

Here `b⁻¹` is the integer in `[1, M - 1]` such that `(b × b⁻¹) % M = 1`. How do we compute `b⁻¹` quickly in `O(log M)` time? Using **Binary (Modular) Exponentiation** + **Fermat's Little Theorem** (`b⁻¹ ≡ b^(M - 2) mod M` whenever `M` is prime) — which is exactly why Reason #2 below matters so much!

---

## 4. Why `M = 10⁹ + 7`? The Two Exact Reasons

Almost every standard DSA problem picks `M = 1_000_000_007` (`10⁹ + 7`). That number is not random — it hits a very specific engineering and mathematical sweet spot.

### Reason 1: `10⁹ + 7` Is Close to the 32-Bit `int` Limit (`~2.14 × 10⁹`)

In Java:
- `Integer.MAX_VALUE = 2³¹ - 1 = 2,147,483,647` (`≈ 2.14 × 10⁹`).
- `Long.MAX_VALUE = 2⁶³ - 1 = 9,223,372,036,758,079,999` (`≈ 9.22 × 10¹⁸`).

Look at what happens when `M = 1_000_000_007`:
1. **Final answers fit in a regular 32-bit `int`:** Since any result `% M` lies in `[0, 10⁹ + 6]`, it is strictly smaller than `Integer.MAX_VALUE` (`2.14 × 10⁹`), so LeetCode / Java methods can keep return type `int`.
2. **Sums of two reduced values fit in `int`:** `(10⁹ + 6) + (10⁹ + 6) = 2 × 10⁹ + 12 < 2.14 × 10⁹`. Even without widening to `long`, adding two modulo-reduced `int`s will not overflow `int`! (Adding 3 terms or subtracting `+ M` when `a` wasn't reduced first can still overflow `int`, so storing intermediates in `long` is safer.)
3. **Products of two reduced values fit in 64-bit `long`:** `(10⁹ + 6) × (10⁹ + 6) ≈ 10¹⁸ < 9.22 × 10¹⁸`!

Compare what would go wrong if contests used `M = 10¹⁸ + 7`:
- Multiplying two remainders `(~10¹⁸) × (~10¹⁸) = 10³⁶` would immediately **overflow `long`** (`~9.22 × 10¹⁸`)! You wouldn't be able to do `(a * b) % M` directly in standard `64`-bit integer registers.

### Reason 2: `10⁹ + 7` Is a Prime Number

Why does `M` need to be prime instead of, say, `1_000_000_000` (`10⁹`)?

1. **Every non-zero remainder `1 .. M - 1` has a modular multiplicative inverse (`b⁻¹`).**
   Mathematically, `b⁻¹ mod M` exists **if and only if** `gcd(b, M) = 1` (see [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm)). Because `10⁹ + 7` is prime, every integer `b` from `1` to `10⁹ + 6` is coprime to `10⁹ + 7`! That guarantees `(a / b) % M` (used heavily in combinatorics like `nCr % M`) is always well-defined for any denominator not divisible by `M`.
2. **Why not a tiny prime like `47`?**
   If `M = 47`, then `47! % 47 = 0`, and `nCr % 47` wraps to `0` or produces frequent collisions for tiny problems. A large prime near `10⁹` keeps distinct answers distinct across huge input constraints while preserving `O(1)` 64-bit multiplication.

*(Bonus note: that same pair of properties — prime AND slightly under `2³¹` so products fit in `64`-bit `long` — is also why contests frequently use `998,244,353` and `10⁹ + 9`.)*

---

## 5. Java Best-Practice Checklist for `% M` Problems

| Operation | Safe Java Pattern (`M = 1_000_000_007L`) | Common Bug to Avoid |
|---|---|---|
| Constant | `static final long MOD = 1_000_000_007L;` | Using `1e9 + 7` (that's a `double` in Java — precision loss!) |
| Addition | `ans = (ans + (x % MOD)) % MOD;` | Adding all elements into `int` first and writing `% MOD` only on `return` |
| Multiplication | `ans = (ans * (x % MOD)) % MOD;` (both `long`) | `int prod = (a * b) % MOD;` (`a * b` overflows `int` before `% MOD`) |
| Subtraction | `ans = ((a % MOD) - (b % MOD) + MOD) % MOD;` | `(a - b) % MOD` returning negative remainder in Java |
| Division | `(a * modPow(b, MOD - 2, MOD)) % MOD` | Writing `((a % MOD) / (b % MOD)) % MOD` |

:::note{title="Java Literal Gotcha: Never Write 1e9 + 7"}
In C++, people sometimes write `1e9 + 7` inside `const int M = 1e9 + 7;` where it implicitly converts from `double` (since `10^9 + 7` fits exactly in a 53-bit IEEE-754 mantissa). In Java, `long M = 1e9 + 7;` **does not even compile** (`incompatible types: possible lossy conversion from double to long`)! Always write the exact integer literal:

`static final long MOD = 1_000_000_007L;`
:::

---

## 6. Quick Self-Check

:::solution{title="Check Your Understanding (Click to Reveal Answers)"}
1. **Why is `int M = 1_000_000_007;` fine for `return ans;` on LeetCode, yet intermediate `ans` inside a product loop should be `long`?**
   - Because `0 <= finalResult < 1_000_000_007 < Integer.MAX_VALUE` (`2,147,483,647`), so casting `(int) ans` at the very end never loses data. Inside the loop, `ans * factor` can reach `10¹⁸`, which overflows `int` (`~2.14 × 10⁹`) but fits safely inside `long` (`~9.22 × 10¹⁸`).

2. **Without running code, what does `((12 % 47) - (20 % 47) + 47) % 47` evaluate to, and what would `(12 - 20) % 47` print in Java?**
   - `(12 - 20) % 47` prints **`-8`** in Java (wrong remainder sign).
   - `((12 % 47) - (20 % 47) + 47) % 47 = (-8 + 47) % 47 = 39 % 47 =` **`39`** (exact modular result).

3. **Why did `N! % 47` give `0` for `N >= 47`?**
   - Once `i = 47`, `i % 47 = 0`, so `fact` becomes `(fact * 0) % 47 = 0`, and every future multiplication stays `0` — which matches mathematics because `47` divides `47!, 48!, ...`.
:::

---

## Summary & Next Steps

- [ ] Remember that Java `long` overflows silently starting at **`21!`** (`20!` is the largest exact factorial in signed 64-bit `long`).
- [ ] Apply `% MOD` **inside** loops after every `+`, `-`, and `*` — never only inside the final `return` or `System.out.println`.
- [ ] Always write `static final long MOD = 1_000_000_007L;`, promote multiplications to `long`, and add `+ MOD` before `% MOD` on subtraction.
- [ ] Next up: dive deeper into [Lesson 4.5: Binary Bits, Signed Ranges & Integer Overflow in Java](/notes/binary-numbers-signed-ranges-and-overflow-in-java), then combine bits with `% M` for **Binary Exponentiation** (`(a^b) % M`) and **Modular Multiplicative Inverse** (`nCr % M`)!
