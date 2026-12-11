---
title: "Maths for DSA — Primes, Sieve of Eratosthenes, Square Roots, Factors, Modulo Arithmetic, GCD & LCM"
slug: "primes-sieve-sqrt-modulo-gcd-lcm"
subject: "data-structures-algorithms"
abstract: "Master number theory for coding interviews: O(sqrt(N)) primality testing via factor-pair symmetry, the Sieve of Eratosthenes and its O(N log(log N)) harmonic complexity proof, Binary Search and Newton-Raphson square roots, printing sorted factors in O(sqrt(N)), modulo arithmetic identities & multiplicative inverses, and deriving the Euclidean GCD algorithm & LCM formula from the Die Hard water-jug puzzle."
tags:
  - dsa
  - prime-numbers
  - sieve-of-eratosthenes
  - euclidean-algorithm
  - gcd-lcm
  - mathematics
  - java
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
readTime: "40m read"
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
  lesson: "4.2"
---

## 01. Prime Numbers & The √N Symmetry Bound

A **prime number** is an integer greater than `1` whose only positive divisors are `1` and itself (`2, 3, 5, 7, 11, 13...`). Note that **`1` is neither prime nor composite**.

Checking `2` through `n - 1` takes `O(N)`. To optimize it, list every factor pair of `36`:

```text
1 × 36    |    2 × 18    |    3 × 12    |    4 × 9    |    6 × 6
---------------------------------------------------------------------
9 × 4     |   12 × 3     |   18 × 2     |   36 × 1   ← Exact mirror!
```

Every divisor above `√36 = 6` is simply the partner of a smaller divisor already checked below `√36`. Squaring both sides (`c * c <= n`) avoids floating-point `Math.sqrt` calls and cuts primality testing to **`O(√N)`**:

```java
static boolean isPrime(int n) {
    if (n <= 1) {
        return false;
    }
    int c = 2;
    while (c * c <= n) {
        if (n % c == 0) {
            return false;
        }
        c++;
    }
    return true;
}
```

---

## 02. All Primes ≤ N: Sieve of Eratosthenes (`O(N log(log N))`)

![Primes, Sieve of Eratosthenes, Square Roots & Factors](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.2_primes-sieve-sqrt-and-factors.svg)

Calling `isPrime(i)` for every number from `2` to `N` costs `O(N √N)`. Notice the massive duplicate work: once you know `2` is prime, every multiple (`4, 6, 8, 10, ..., 40`) is **guaranteed composite**—you never need to test them!

The **Sieve of Eratosthenes** maintains a `boolean[n + 1]` array (default `false` in Java, where **`false` = prime** and **`true` = eliminated/composite**):
1. Start at `i = 2` and loop only up to **`i * i <= n`** (for `N = 40`, `√40 ≈ 6`; any composite `≤ 40` already has at least one factor `≤ 6` that eliminated it earlier!).
2. Whenever `primes[i]` is `false` (prime), mark all multiples `j = i * 2; j <= n; j += i` as `true`.
3. Finally, print every index `2..n` that remains `false`.

```java
// false in array means number is prime
static void sieve(int n, boolean[] primes) {
    for (int i = 2; i * i <= n; i++) {
        if (!primes[i]) {
            for (int j = i * 2; j <= n; j += i) {
                primes[j] = true;
            }
        }
    }

    for (int i = 2; i <= n; i++) {
        if (!primes[i]) {
            System.out.print(i + " ");
        }
    }
}
```

### Harmonic Progression Complexity Proof
- `i = 2` marks `N / 2` multiples, `i = 3` marks `N / 3`, `i = 5` marks `N / 5`, and so on across primes `p ≤ √N`:

:::formula{title="Sieve Complexity"}
Operations ≈ N · (1/2 + 1/3 + 1/5 + 1/7 + ...) = O(N log(log N))
:::

- **Space Complexity:** **`O(N)`** for the `boolean[n + 1]` array.

---

## 03. Square Root of a Number (Binary Search & Newton-Raphson)

### Approach 1: Binary Search + Decimal Precision (`O(log N)`)
Because `0..n` is sorted, Binary Search finds the **integer part** `floor(√n)` in `O(log N)` by checking `mid * mid` against `n`. Then a constant outer loop runs `p` times (for `p` decimal places), advancing `root += incr` (`0.1`, `0.01`, `0.001`) up to at most `9` steps per place until `root * root > n`, stepping back once, and dividing `incr /= 10`:

```java
// Time: O(log N) for fixed precision p
static double sqrtBinarySearch(int n, int p) {
    int s = 0;
    int e = n;
    double root = 0.0;

    while (s <= e) {
        int m = s + (e - s) / 2;
        if ((long) m * m == n) {
            return m;
        }
        if ((long) m * m > n) {
            e = m - 1;
        } else {
            s = m + 1;
            root = m;
        }
    }

    double incr = 0.1;
    for (int i = 0; i < p; i++) {
        while (root * root <= n) {
            root += incr;
        }
        root -= incr;
        incr /= 10;
    }
    return root;
}
```

### Approach 2: Newton-Raphson Method (`O((log N) · F(N))`)
Starting with an initial guess `x = n`, Newton-Raphson repeatedly tightens the approximation using:

:::formula{title="Newton-Raphson Update"}
root = (x + n / x) / 2
:::

Notice why it works: when `x` equals the true `√n`, `n / x` also equals `√n`, so their average is exact! At each step, compare `error = Math.abs(root - x)` against your threshold (e.g., `0.5` or `1e-5`), update `x = root`, and break as soon as the error falls below tolerance:

```java
static double sqrtNewton(double n) {
    double x = n;
    double root;
    while (true) {
        root = 0.5 * (x + (n / x));
        if (Math.abs(root - x) < 0.5) {
            break;
        }
        x = root;
    }
    return root;
}
```

---

## 04. Finding All Factors in Sorted Order (`O(√N)` Time & Space)

Applying the same `√N` symmetry, looping `i = 1` to `i * i <= n` prints every pair `(i, n / i)` whenever `n % i == 0`:
- Guard **perfect squares** (`if (n / i == i)`) so `6` for `36` isn't printed twice.
- To output factors in **sorted ascending order**, print `i` immediately while saving `n / i` into an `ArrayList<Integer>`, then print the list from back to front!

```java
import java.util.ArrayList;

static void factorsSorted(int n) {
    ArrayList<Integer> list = new ArrayList<>();
    for (int i = 1; i * i <= n; i++) {
        if (n % i == 0) {
            if (n / i == i) {
                System.out.print(i + " ");
            } else {
                System.out.print(i + " ");
                list.add(n / i);
            }
        }
    }
    for (int i = list.size() - 1; i >= 0; i--) {
        System.out.print(list.get(i) + " ");
    }
}
// n = 20 -> prints: 1 2 4 5 10 20
```

---

## 05. Modulo Arithmetic, Co-Primes & Fermat's Little Theorem

![Modulo Properties, Euclidean GCD & LCM](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.2_modulo-euclidean-gcd-and-lcm.svg)

To prevent integer overflow on huge answers (e.g., mod `10^9 + 7`), distribute `% m` inside intermediate steps:

| Operation | Modulo Identity | Notes |
| :--- | :--- | :--- |
| **Addition** | `(a + b) % m == ((a % m) + (b % m)) % m` | Safe against overflow when applied at every step |
| **Subtraction** | `(a - b) % m == ((a % m) - (b % m) + m) % m` | Adding `+ m` prevents negative remainders |
| **Multiplication** | `(a * b) % m == ((a % m) * (b % m)) % m` | Cast intermediate products to `long` first |
| **Division** | `(a / b) % m == ((a % m) * (b⁻¹ % m)) % m` | Uses **Modular Multiplicative Inverse** (`(b * y) % m == 1`, requires `b` & `m` co-prime) |
| **Idempotence & Powers** | `(a % m) % m == a % m`, `m^x % m == 0` (`x ∈ ℤ⁺`) | Note: **Fermat's Little Theorem**: `a^(p - 1) ≡ 1 (mod p)` for prime `p ∤ a` |

---

## 06. Die Hard Water Jugs → Euclidean GCD & LCM

### From Water Jugs to Bézout's Identity (`ax + by`)
In *Die Hard 3*, you must measure **`4` gallons** using only a **`3`-gallon** and a **`5`-gallon** jug. Every fill, empty, or pour creates a net integer linear combination **`ax + by`** (`x, y ∈ ℤ`).
- The **smallest positive amount** you can ever construct from `ax + by` equals **`GCD(a, b)`** (`HCF(a, b)`).
- Since `GCD(3, 5) = 1`, you can measure **any** integer volume (`3(-2) + 5(2) = 4`, or `-3 + 5 = 2` ⟹ `× 2 = 4`). With `2L` and `4L` (`GCD = 2`), you can **only** measure multiples of `2`—making `5L` mathematically impossible!

### Euclidean Algorithm (`O(log(min(a, b)))`)
Any common divisor of `a` and `b` also divides every linear combination (`b - q·a = b % a`), giving:

:::formula{title="Euclidean GCD Recurrence"}
gcd(a, b) = gcd(b % a, a)   |   Base: gcd(0, b) = b
:::

Tracing `gcd(105, 224)`:
`gcd(105, 224) → gcd(14, 105) → gcd(7, 14) → gcd(0, 7) → 7`.

### Deriving `LCM(a, b)` from `GCD(a, b)`
Let `d = gcd(a, b)`. Factoring `d` out leaves `a = f · d` and `b = g · d`, where `f` and `g` are **co-prime** (all shared factors were pulled into `d`). The smallest positive integer divisible by both `f · d` and `g · d` is `f · g · d`. Since `a · b = (f · d)(g · d) = (f · g · d) · d = LCM(a, b) · gcd(a, b)`:

:::formula{title="LCM Formula"}
LCM(a, b) = (a × b) / gcd(a, b)
:::

```java
static int gcd(int a, int b) {
    if (a == 0) {
        return b;
    }
    return gcd(b % a, a);
}

static int lcm(int a, int b) {
    return (a / gcd(a, b)) * b; // Divide first to avoid overflow
}
```

---

## 07. Complexity Summary

| Algorithm | Time Complexity | Extra Space |
| :--- | :--- | :--- |
| **`isPrime(n)`** | `O(√N)` | `O(1)` |
| **Sieve of Eratosthenes (`<= N`)** | `O(N log(log N))` | `O(N)` |
| **Binary Search Square Root** | `O(log N)` | `O(1)` |
| **Newton-Raphson Square Root** | `O((log N) · F(N))` | `O(1)` |
| **Sorted Factors (`factorsSorted`)** | `O(√N)` | `O(√N)` |
| **Euclidean `gcd` & `lcm`** | `O(log(min(a, b)))` | `O(log(min(a, b)))` recursion stack |

---

## 08. Check Your Understanding

:::solution{title="Question 1: Why does the outer loop in `sieve(n)` stop at `i * i <= n` instead of `i <= n`?"}
Any composite number `m ≤ n` can be factored as `m = a × b`. At least one of `a` or `b` must be `≤ √m ≤ √n`, so `m` is guaranteed to have already been marked composite by one of its prime factors `≤ √n`. Checking `i > √n` in the outer loop would mark zero new composites.
:::

:::solution{title="Question 2: In `factorsSorted(n)`, why do we guard `if (n / i == i)` before adding `n / i` to the list?"}
When `n` is a perfect square (like `36`) and `i == 6`, `n / i` also equals `6`. Without that check, `6` would be printed immediately **and** pushed into `list` to be printed a second time at the end!
:::

:::solution{title="Question 3: Why should `lcm(a, b)` compute `(a / gcd(a, b)) * b` instead of `(a * b) / gcd(a, b)`?"}
Multiplying `a * b` first can overflow a 32-bit `int` (or 64-bit `long`) even when the true `LCM` fits comfortably inside the type. Dividing `a` by `gcd(a, b)` first is always exact (since `gcd(a, b)` divides `a`) and minimizes the intermediate magnitude before multiplying by `b`.
:::

---

## 09. Practice Action Plan

- [ ] Trace `sieve(40)` by hand and verify the marked multiples for `2`, `3`, and `5`.
- [ ] Run `sqrtBinarySearch(40, 3)` and `sqrtNewton(40)` side by side and compare iteration counts.
- [ ] Implement `factorsSorted(36)` and confirm `[1, 2, 3, 4, 6, 9, 12, 18, 36]` prints with `6` appearing once.
- [ ] Solve the Die Hard `3L & 5L → 4L` puzzle mathematically using `gcd(3, 5) = 1` and trace `gcd(105, 224)`.
- [ ] **Up Next:** Continue to [Lesson 4.3: Sieve Algorithm Deep Dive — Finding Primes Optimally & Answering Q Queries in O(1)](/notes/sieve-algorithm-optimal-primes-and-queries).
