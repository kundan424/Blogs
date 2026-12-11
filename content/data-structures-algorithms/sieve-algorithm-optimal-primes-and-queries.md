---
title: "Sieve Algorithm Deep Dive: Finding Primes Optimally & Answering Q Queries in O(1)"
slug: "sieve-algorithm-optimal-primes-and-queries"
subject: "data-structures-algorithms"
abstract: "Master the Sieve of Eratosthenes from competitive programming first principles: why Lesson 4.2's O(√N) check fails on Q ≤ 10⁷ queries, the complete 1-to-30 elimination walkthrough and uncrossed-prime intuition, full Java precomputation with a true-initialized isPrime array, O(N log N) vs. O(N log(log N)) complexity analysis, and why keeping the full outer loop sets up prime factorization & divisor variations."
tags:
  - dsa
  - sieve-of-eratosthenes
  - prime-numbers
  - mathematics
  - competitive-programming
  - time-complexity
  - java
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
readTime: "24m read"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.3"
---

## 01. Connecting Back: When `O(√N)` Isn't Enough

In [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm), we proved that checking whether a single number `N` is prime only requires testing divisors up to `√N`, giving an `O(√N)` check and an initial preview of the Sieve of Eratosthenes.

Now imagine a classic competitive programming problem with **many queries**:
- You are given `Q` queries (`Q ≤ 10⁷`).
- In each query, you receive an integer `num` (`num ≤ 10⁷`) and must print **`"prime"`** or **`"not prime"`**.

What happens if we call Lesson 4.2's `O(√N)` `isPrime(num)` function inside every query?

:::formula{title="Why Per-Query √N Check Triggers TLE"}
Time = O(Q × √N) = 10⁷ × √(10⁷) ≈ 3.16 × 10¹⁰ operations  (Fails 1s limit!)
:::

Because `10⁷ × √(10⁷)` far exceeds the `~10⁷–10⁸` operations allowed in `1` second, testing each query independently times out (**TLE**). Instead, we **precompute all primes up to `10⁷` once before the query loop** using the **Sieve Algorithm**—reducing every single query lookup to **`O(1)`**!

---

## 02. Core Intuition: Walkthrough on `1` to `30`

![Sieve of Eratosthenes: 1..30 Elimination Trace & Q-Query Precomputation](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.3_sieve-queries-and-trace.svg)

Write out all numbers from `1` to `30`. A prime number has **only two factors**: `1` and itself. Therefore, any multiple of a number (`2 × k`, `3 × k`, `5 × k`, ...) has an extra factor and **cannot be prime**.

The Sieve Algorithm works in one straightforward sweep:
1. **Assume every number is prime initially**, and immediately **cross out `1`** (since `1` is not prime).
2. **At `2` (uncrossed → prime):** Keep `2` as prime, and cross out **every multiple of `2`**: `4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30` (all even numbers `> 2`).
3. **Why can we immediately trust the next uncrossed number (`3`) is prime?**
   > **Key Sieve Intuition:** If `3` were *not* prime, some smaller number `< 3` would divide `3`, meaning `3` would already have appeared as a multiple and been crossed out before we ever reached `3`! Reaching `3` uncrossed proves no smaller divisor exists—so `3` is guaranteed prime.
4. **At `3` (uncrossed → prime):** Cross out all multiples of `3`: `6` (already crossed), **`9`**, `12` (crossed), **`15`**, `18` (crossed), **`21`**, `24` (crossed), **`27`**, `30` (crossed).
5. **At `4`:** Already crossed → skip!
6. **At `5` (uncrossed → prime):** Cross out multiples: `10, 15, 20` (already crossed), **`25`**, `30` (crossed).
7. **At `7` (uncrossed → prime):** `14, 21, 28` are already crossed.
8. **At `11`, `13`, `17`, `19`, `23`, `29`:** None were crossed by any smaller number, so all are prime (`22` and `26` are already crossed).

Without running a single `√N` trial-division loop, we isolated every prime in `1..30`:

```text
2, 3, 5, 7, 11, 13, 17, 19, 23, 29
```

---

## 03. Full Java Implementation (Precomputing `10⁷` Primes & Query Loop)

In [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm), we stored primes with Java's default `false` value to avoid filling the array. Here, matching the classic `true`-initialized Sieve template, we allocate **`isPrime[N]`** (`N = 10⁷ + 10`), fill every slot with **`true`**, mark `0` and `1` as `false`, and cross out multiples (`isPrime[j] = false`) during precomputation.

### Part 1: Printing Primes up to `100`

```java
import java.util.Arrays;

public class SieveDemo {
    static final int N = 10_000_010; // 1e7 + 10
    static boolean[] isPrime = new boolean[N];

    public static void main(String[] args) {
        // 1. Assume every number is prime initially
        Arrays.fill(isPrime, true);
        isPrime[0] = isPrime[1] = false;

        // 2. Cross out multiples of every uncrossed (prime) number
        for (int i = 2; i < N; i++) {
            if (isPrime[i]) {
                for (int j = 2 * i; j < N; j += i) {
                    isPrime[j] = false;
                }
            }
        }

        // Verify primes up to 100
        for (int i = 1; i <= 100; i++) {
            System.out.println(i + " -> " + (isPrime[i] ? 1 : 0));
        }
    }
}
// Output highlights: 2 -> 1, 3 -> 1, 4 -> 0, 5 -> 1, ..., 29 -> 1, ..., 97 -> 1
```

### Part 2: Answering `Q` Queries in `O(1)` Each

Once the Sieve finishes **outside** the query loop, each query reads `num` and checks `isPrime[num]` directly in **`O(1)`**!

```java
import java.util.Arrays;
import java.util.Scanner;

public class SieveQueries {
    static final int N = 10_000_010; // 1e7 + 10
    static boolean[] isPrime = new boolean[N];

    public static void main(String[] args) {
        // Precompute once BEFORE answering queries
        Arrays.fill(isPrime, true);
        isPrime[0] = isPrime[1] = false;

        for (int i = 2; i < N; i++) {
            if (isPrime[i]) {
                for (int j = 2 * i; j < N; j += i) {
                    isPrime[j] = false;
                }
            }
        }

        // Answer Q queries in O(1) per query
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        while (q-- > 0) {
            int num = sc.nextInt();
            if (isPrime[num]) {
                System.out.println("prime");
            } else {
                System.out.println("not prime");
            }
        }
        sc.close();
    }
}
```

Tracing sample input `q = 5` with queries `4, 7, 17, 20, 23`:
- `4` → **`not prime`**
- `7` → **`prime`**
- `17` → **`prime`**
- `20` → **`not prime`**
- `23` → **`prime`**

Both `Q ≤ 10⁷` and `N ≤ 10⁷` pass cleanly inside the `1`-second time limit!

---

## 04. Time Complexity: `O(N log N)` vs. `O(N log(log N))`

Look closely at the inner loop `for (int j = 2 * i; j < N; j += i)` to see how much work the `if (isPrime[i])` check actually saves:

1. **Without `if (isPrime[i])` (running for ALL divisors `2..N`):**
   - `i = 2` executes `N / 2` steps, `i = 3` executes `N / 3`, `i = 4` executes `N / 4`, ..., up to `N / N`.
   - Factoring out `N`: `N · (1/2 + 1/3 + 1/4 + 1/5 + ... + 1/N)`.
   - Because the full harmonic series `1/2 + 1/3 + 1/4 + ... + 1/N` approximates `log N`, total time without the `if` guard is **`O(N log N)`** (note: this exact divisor-sweep structure becomes crucial later when precomputing **all divisors** of every number!).
2. **With `if (isPrime[i])` (running for PRIMES only):**
   - Composites (`4, 6, 8, 9, ...`) skip the inner loop completely!
   - Work becomes `N · (1/2 + 1/3 + 1/5 + 1/7 + 1/11 + ...)`, summing **only over prime reciprocals**.
   - Proved via Taylor series / prime harmonic bounds, summing `1 / p` over primes up to `N` converges to **`log(log N)`**:

:::formula{title="Sieve Precomputation + Query Complexity"}
Precompute: O(N log(log N))   |   Per Query: O(1)   |   Total: O(N log(log N) + Q)
:::

:::note{title="Why Keep `i < N` and `j = 2 * i` Here Instead of `i * i < N` and `j = i * i`?"}
You will sometimes see Sieve written with `i * i < N` and `j = i * i` as micro-optimizations (like our single-range version in [Lesson 4.2](/notes/primes-sieve-sqrt-modulo-gcd-lcm)). For `N = 10⁷`, the difference barely affects runtime—and keeping the full `i < N` and `j = 2 * i` loop is **essential to master first**, because upcoming Sieve variations (**Lowest Prime Factor**, **Highest Prime Factor**, **`O(log N)` Prime Factorization**, and **Storing All Divisors**) rely on visiting **every** prime and multiple cleanly—where blindly dropping in `i * i` causes wrong answers!
:::

---

## 05. Summary & Comparison Table

| Method | Precompute Time | Per-Query Time | Total for `Q = 10⁷, N = 10⁷` | Space |
| :--- | :--- | :--- | :--- | :--- |
| **Per-Query `O(√N)` Trial Division** | `O(1)` | `O(√N)` | `O(Q √N) ≈ 3.16 × 10¹⁰` (TLE) | `O(1)` |
| **Loop All Divisors (No `if (isPrime[i])`)** | `O(N log N)` | `O(1)` | `O(N log N + Q)` | `O(N)` |
| **Standard Sieve (`if (isPrime[i])`)** | `O(N log(log N))` | `O(1)` | `O(N log(log N) + Q)` (AC) | `O(N)` |

---

## 06. Check Your Understanding

:::solution{title="Question 1: In the Sieve sweep from 2 onward, why must an uncrossed number `X` be prime?"}
Any composite number `X` has at least one prime divisor `p < X`. Because the outer loop visits all integers strictly in ascending order (`2, 3, ..., X - 1`), `p` was already visited earlier, and `X` (a multiple of `p`) would already have been crossed out (`isPrime[X] = false`). Reaching `X` uncrossed proves no smaller divisor exists.
:::

:::solution{title="Question 2: How does `if (isPrime[i])` change the time complexity of the Sieve?"}
Without `if (isPrime[i])`, every integer `i` runs `N / i` iterations, summing to the harmonic series `N · (1/2 + 1/3 + 1/4 + ... + 1/N) = O(N log N)`. Adding `if (isPrime[i])` restricts execution strictly to primes `p`, summing `N · (1/2 + 1/3 + 1/5 + 1/7 + ...) = O(N log(log N))`.
:::

:::solution{title="Question 3: Why does precomputing the Sieve outside the query loop solve `Q = 10⁷` queries when `O(√N)` fails?"}
Computing `√N` inside every query repeats work `Q` times (`10⁷ × 3,162 ≈ 3.16 × 10¹⁰` operations). Building `isPrime[]` **once** upfront pays `O(N log(log N))` a single time, after which every query is an `O(1)` array read `isPrime[num]`.
:::

---

## 07. Practice Action Plan

- [ ] Trace the `1..30` grid crossing out multiples of `2`, `3`, and `5` by hand and confirm only `[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]` remain `true`.
- [ ] Run `SieveQueries` in Java with `Q = 5` and inputs `4, 7, 17, 20, 23`, then compare `Arrays.fill(isPrime, true)` vs. Lesson 4.2's `false`-means-prime convention.
- [ ] Benchmark how fast `N = 10_000_010` precomputes once before `main` answers queries, then continue to [Lesson 4.4: Modular Arithmetic in Java & Why Contests Use 10⁹ + 7](/notes/modular-arithmetic-and-modulo-1e9-plus-7-in-java)!
