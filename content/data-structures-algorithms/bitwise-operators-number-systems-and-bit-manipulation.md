---
title: "Maths for DSA — Bitwise Operators, Number Systems, Two's Complement & Interview Bit Tricks"
slug: "bitwise-operators-number-systems-and-bit-manipulation"
subject: "data-structures-algorithms"
abstract: "Master binary thinking for coding interviews: Decimal/Binary/Octal/Hexadecimal conversions, all 6 bitwise operators (&, |, ^, ~, <<, >>), Two's Complement negative numbers and signed range asymmetry, plus 12 classic bit manipulation problems—including Odd/Even, Unique Element (2x & 3x), Bit Masking, Rightmost Set Bit, Magic Numbers, Base-b Digit Length, Pascal Row Sum, Power of 2, Fast Exponentiation, Range XOR, and Google's Flipping an Image (#832)."
tags:
  - dsa
  - bit-manipulation
  - bitwise-operators
  - number-systems
  - mathematics
  - interview-questions
  - java
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
readTime: "44m read"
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
  lesson: "4.1"
---

## 01. Why Bitwise Maths Powers Fast Algorithms

Everything your computer executes—videos, compilers, arrays, `12 + 7`—gets translated into **binary (`0`s and `1`s)** inside the CPU. Instead of treating numbers purely as base-`10` abstractions, understanding **number systems** and **bitwise operators** lets you replace `O(N)` loops and extra `O(N)` memory with **`O(1)` bit-level instructions**.

---

## 02. Number Systems & Two-Way Base Conversion

![Number Systems, Bitwise Operators & Two's Complement](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.1_number-systems-bitwise-and-twos-complement.svg)

| System | Base | Allowed Digits | Example Representation |
| :--- | :--- | :--- | :--- |
| **Decimal** | `10` | `0, 1, 2, 3, 4, 5, 6, 7, 8, 9` | `17₁₀` |
| **Binary** | `2` | `0, 1` | `10001₂` (`17₁₀`), `111₂` (`7₁₀`) |
| **Octal** | `8` | `0, 1, 2, 3, 4, 5, 6, 7` | `21₈` (`17₁₀`), `10₈` (`8₁₀`), `11₈` (`9₁₀`) |
| **Hexadecimal** | `16` | `0..9, A, B, C, D, E, F` (`A=10..F=15`) | `11₁₆` (`17₁₀`), `A₁₆` (`10₁₀`), `C₁₆` (`12₁₀`) |

### Universal Conversion Rules
1. **Decimal → Base `b`:** Repeatedly divide the decimal number by `b`, record each remainder, and read remainders **from bottom to top**:
   - `17` into Binary (`b = 2`): `17/2 = 8 R1`, `8/2 = 4 R0`, `4/2 = 2 R0`, `2/2 = 1 R0`, `1/2 = 0 R1` ⟹ **`10001₂`**.
   - `17` into Octal (`b = 8`): `17/8 = 2 R1`, `2/8 = 0 R2` ⟹ **`21₈`**.
2. **Base `b` → Decimal:** Multiply every digit right-to-left by `b⁰, b¹, b², ...` and sum:
   - `10001₂` `= 1 · 2⁴ + 0 · 2³ + 0 · 2² + 0 · 2¹ + 1 · 2⁰ = 16 + 1 = 17₁₀`.
   - `21₈` `= 2 · 8¹ + 1 · 8⁰ = 16 + 1 = 17₁₀`.
3. **Any Base `A` → Any Base `B`:** Convert Base `A` → Decimal → Base `B`.

---

## 03. The 6 Core Bitwise Operators

| Operator | Name | Rule & Key Observations |
| :--- | :--- | :--- |
| **`&`** | Bitwise AND | Result is `1` **only if both bits are `1`**. **`n & 1`** preserves the last bit (**LSB**) and zeroes all other bits (`n & 1 == 1` ⟺ `n` is odd). |
| **`\|`** | Bitwise OR | Result is `1` **if either bit is `1`**. Used to **force (set)** specific bits to `1`. |
| **`^`** | Bitwise XOR | Exclusive OR: `1` **only when bits differ** (`1 ^ 0 = 1`, `1 ^ 1 = 0`). **`a ^ 0 = a`**, **`a ^ 1 = ~a`** (flips bit), **`a ^ a = 0`** (associative & commutative!). |
| **`~`** | Bitwise NOT | Inverts every bit (`0` ↔ `1`) — the **1's complement**. |
| **`<<`** | Left Shift | Shifts bits left, fills `0` on right. **`a << b = a * 2^b`** (e.g., `10 << 1 = 20`, `1 << k = 2^k`). |
| **`>>`** | Right Shift | Shifts bits right, drops LSBs. **`a >> b = a / 2^b`** for non-negative `a` (`1011₂ >> 1 = 101₂`). Leading zeros carry no value (`00123 == 123`). |

:::tip{title="Binary Addition Works Just Like Decimal Addition"}
In base-`10`, `10` forces a carry of `1`; in base-`2`, `1 + 1 = 2` (`10₂`) writes `0` and carries `1`, while `1 + 1 + 1 = 3` (`11₂`) writes `1` and carries `1`.
:::

---

## 04. Negative Numbers, Two's Complement & Integer Ranges

In fixed-width signed types (e.g., `byte` = `8` bits, `int` = `32` bits, `long` = `64` bits), the **Most Significant Bit (MSB — leftmost bit)** acts as the **sign bit**:
- **`0` at MSB:** non-negative (`>= 0`)
- **`1` at MSB:** negative (`< 0`)

### How Two's Complement Represents `-x`

Take `10₁₀` stored in `1 byte` (`0000 1010₂`). To compute **`-10`**:
1. **Take 1's Complement (`~x`):** Flip every bit ⟹ `1111 0101₂`.
2. **Add `1`:** `1111 0101 + 1` ⟹ **`1111 0110₂`** (`MSB = 1`, negative!).

**Why do we add `1`?** Because `x + (~x)` equals all `1`s (`1111 1111₂ = 2^8 - 1`). Adding `+1` triggers `x + (~x + 1) = 2^8 = 1 0000 0000₂`. Since an 8-bit container only stores 8 bits, the leading overflow bit is discarded—leaving **`0000 0000₂ = 0`**, proving `(~x + 1) == -x`!

### Why Is the Signed Integer Range Asymmetric?

For an `N`-bit signed integer (`8` bits for `byte`):
- Total bit combinations `= 2ᴺ` (`2⁸ = 256`), split evenly between `128` non-negative (`MSB = 0`) and `128` negative (`MSB = 1`).
- Because **`0` (`0000 0000`) occupies one non-negative slot**, positive numbers only reach **`+127`** (`2^(N-1) - 1`).
- Meanwhile, the `128` negative patterns cover **`-1` down to `-128`** (`-2^(N-1)`). Note that the 2's complement of `1000 0000` (`-128`) is `0111 1111 + 1 = 1000 0000`!

:::formula{title="Signed N-Bit Integer Range"}
[-2^(N - 1),  2^(N - 1) - 1]
:::

---

## 05. Bit Manipulation Playbook — 12 Interview Problems

![Bit Manipulation Playbook: Masks, Power of 2, Fast Power & Range XOR](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.1_bit-manipulation-masks-and-patterns.svg)

### Problem 1: Even or Odd Without `%` (`O(1)`)
Every bit except `2⁰` (the **LSB**) is a multiple of `2` (always even). Therefore `(n & 1) == 1` tells you immediately whether `n` is odd!

```java
static boolean isOdd(int n) {
    return (n & 1) == 1;
}
```

### Problem 2: Find the Unique Number When Duplicates Appear Twice (`O(N)` Time, `O(1)` Space)
In `[2, 3, 4, 1, 2, 1, 3, 6, 4]`, XORing everything cancels every pair (`a ^ a = 0`) regardless of order:

```java
static int findUnique(int[] arr) {
    int unique = 0;
    for (int n : arr) {
        unique ^= n;
    }
    return unique; // Returns 6
}
```
*(Variation: if an array has positive/negative pairs like `[-2, 3, 2, 4, -5, 5, -4]`, simply sum all numbers—every opposite pair cancels to `0`!)*

### Problem 3: Bit Masking — Get, Set & Reset the `i`-th Bit (`O(1)`)
Let `i` be **1-indexed from the right** (`i = 1` is the LSB). Building the mask **`1 << (i - 1)`** places a single `1` at bit position `i` (`0` everywhere else):
- **Get `i`-th bit:** `(n & (1 << (i - 1))) != 0` (returns the isolated bit value or boolean).
- **Set `i`-th bit (`-> 1`):** `n | (1 << (i - 1))`
- **Reset / Clear `i`-th bit (`-> 0`):** `n & ~(1 << (i - 1))` (`~mask` has `0` at bit `i` and `1` everywhere else!).

### Problem 4: Position of the Rightmost Set Bit (`n & -n`)
To isolate the rightmost `1`-bit of `n`: take **`n & (-n)`**.
- Why it works: `-n = ~n + 1` flips all bits to the **left** of the rightmost `1`, flips trailing zeros to `1`s, and the `+1` carry ripples across those trailing `1`s to restore the rightmost `1` back to `1`. ANDing `n` and `-n` zeroes everything else!
- E.g. for `n = 101100₂`, `n & (-n) = 000100₂` (`4`), at 1-indexed position `(int)(Math.log(n & -n) / Math.log(2)) + 1 = 3` (`O(1)`).

### Problem 5: Unique Number When Every Other Number Appears 3 Times
If every number except one appears `3` times (e.g. `[2, 2, 3, 2, 7, 7, 8, 7, 8, 8]`), XOR won't cancel triples (`a ^ a ^ a = a`). Instead, **sum the `1`-bits at each of the `32` bit positions** across all array elements! Every number appearing `3` times contributes a multiple of `3` to each bit column it sets—so taking **`bitSum % 3`** at every position reconstructs the exact unique number (and generalizes to any frequency `k` via `% k`)!

### Problem 6: Find the `n`-th Magic Number (`O(log n)`)
Magic numbers are sums of distinct powers of `5` starting at `5¹` (`5, 25, 30, 125, 130, 150...`). Read the binary bits of `n` from right to left (`last = n & 1`) while multiplying `base` by `5`:

```java
static int nthMagicNumber(int n) {
    int ans = 0;
    int base = 5;
    while (n > 0) {
        int last = n & 1;
        n = n >> 1;
        ans += last * base;
        base = base * 5;
    }
    return ans; // n = 6 (110₂) -> 0*5 + 1*25 + 1*125 = 150
}
```

### Problem 7: Number of Digits in Any Base `b` (`O(1)`)
Instead of counting right-shifts in `O(log_b n)`, use the change-of-base logarithm identity `log_b(n) = ln(n) / ln(b)`:

```java
static int digitsInBase(int n, int b) {
    return (int) (Math.log(n) / Math.log(b)) + 1;
}
// n = 10, b = 2 -> (int)(3.32) + 1 = 4 digits (1010₂)
```

### Problem 8: Sum of the `n`-th Row of Pascal's Triangle (`O(1)`)
Row `n` contains `C(n, 0) + C(n, 1) + ... + C(n, n) = 2ⁿ`. For 1-indexed rows (`Row 1: [1]`, `Row 2: [1, 1]`, `Row 3: [1, 2, 1]`):

:::formula{title="Pascal Row Sum"}
RowSum(n) = 2^(n - 1) = 1 << (n - 1)
:::

### Problem 9: Check Whether `n` Is a Power of `2` (`O(1)`)
Every power of `2` has **exactly one `1`-bit** (`10000₂`), while `n - 1` turns that `1` into `0` and all trailing `0`s into `1`s (`01111₂`). Always guard `n > 0` because `0 & -1 == 0`:

```java
static boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```

### Problem 10: Fast Binary Exponentiation — Compute `a^b` in `O(log b)`
Multiplying `a` by itself `b` times takes `O(b)`. Instead, read the exponent `power` bit by bit! For `3⁶` (`6 = 110₂ = 4 + 2`), `3⁶ = 3⁴ × 3²`:

```java
static long power(long base, long power) {
    long ans = 1;
    while (power > 0) {
        if ((power & 1) == 1) {
            ans *= base;
        }
        base *= base;
        power = power >> 1;
    }
    return ans; // power(3, 6) -> 729
}
```

### Problem 11: Count Set Bits & Range XOR (`0..a` and `[a..b]`)

1. **Count Set Bits (`O(number of 1-bits)`):** Either subtract the rightmost set bit `n -= (n & -n)` or clear it directly with **`n = n & (n - 1)`** (Brian Kernighan's algorithm). You can also inspect binary strings via `Integer.toBinaryString(n)`.

```java
static int setBits(int n) {
    int count = 0;
    while (n > 0) {
        count++;
        n -= (n & -n); // or equivalently: n = n & (n - 1);
    }
    return count;
}
```

2. **XOR from `0` to `a` (`O(1)`) & Range XOR `[a..b]` (`O(1)`):**
   Computing `0 ^ 1 ^ 2 ^ ... ^ a` reveals a cycle of period **`4`**:

   | `a % 4` | `0` | `1` | `2` | `3` |
   | :--- | :---: | :---: | :---: | :---: |
   | **`xor(a)`** | `a` | `1` | `a + 1` | `0` |

   For an arbitrary range `[a..b]` (`a = 3, b = 9`), XORing `xor(b)` with `xor(a - 1)` cancels out `0 ^ 1 ^ ... ^ (a - 1)`, solving the entire range without a loop (which otherwise triggers TLE on large inputs!):

```java
static int xorZeroTo(int a) {
    if (a % 4 == 0) return a;
    if (a % 4 == 1) return 1;
    if (a % 4 == 2) return a + 1;
    return 0;
}

static int rangeXor(int a, int b) {
    return xorZeroTo(b) ^ xorZeroTo(a - 1);
}
```

### Problem 12: Flipping an Image (Google / LeetCode #832)
Given a binary matrix, flip each row horizontally (reverse it) and invert every bit (`0 <-> 1`). Using **`num ^ 1`** toggles `0` and `1` in `O(1)`, and iterating `i` up to **`(row.length + 1) / 2`** reverses and inverts the entire row—including the middle element on odd-length rows—in a single pass:

```java
public int[][] flipAndInvertImage(int[][] image) {
    for (int[] row : image) {
        for (int i = 0; i < (image[0].length + 1) / 2; i++) {
            int temp = row[i] ^ 1;
            row[i] = row[image[0].length - 1 - i] ^ 1;
            row[image[0].length - 1 - i] = temp;
        }
    }
    return image;
}
```

---

## 06. Complexity Cheat Sheet

| Problem / Technique | Time Complexity | Space Complexity | Core Trick |
| :--- | :--- | :--- | :--- |
| **Even / Odd Check** | `O(1)` | `O(1)` | `(n & 1) == 1` |
| **Unique Element (`2×` Dupes)** | `O(N)` | `O(1)` | `ans ^= num` |
| **Unique Element (`k×` Dupes)** | `O(32 · N)` = `O(N)` | `O(1)` | Sum each bit column `% k` |
| **Get / Set / Reset `i`-th Bit** | `O(1)` | `O(1)` | Mask `1 << (i - 1)` with `&`, `\|`, `& ~` |
| **Rightmost Set Bit** | `O(1)` | `O(1)` | `n & (-n)` |
| **`n`-th Magic Number** | `O(log n)` | `O(1)` | Multiply `base *= 5` per bit of `n` |
| **Digits in Base `b`** | `O(1)` | `O(1)` | `(int)(Math.log(n) / Math.log(b)) + 1` |
| **Power of `2` Check** | `O(1)` | `O(1)` | `n > 0 && (n & (n - 1)) == 0` |
| **Binary Exponentiation (`a^b`)** | `O(log b)` | `O(1)` | Square `base *= base`, multiply when `(b & 1) == 1` |
| **Count Set Bits** | `O(set bits)` | `O(1)` | `n -= (n & -n)` or `n &= (n - 1)` |
| **Range XOR `[a..b]`** | `O(1)` | `O(1)` | `xor(b) ^ xor(a - 1)` using `a % 4` |
| **Flip & Invert Image (#832)** | `O(R · C)` | `O(1)` | Reverse up to `(C + 1) / 2` with `^ 1` |

---

## 07. Check Your Understanding

:::solution{title="Question 1: Why does `n & (n - 1) == 0` hold ONLY for powers of `2` (and `0`), and why must we guard `n > 0`?"}
A positive power of `2` has **one single `1`-bit** followed by `k` trailing zeros (`100...0₂`). Subtracting `1` borrows across every trailing zero, turning that `1` into `0` and all trailing zeros into `1`s (`011...1₂`). Since no bit position is `1` in both numbers, `n & (n - 1) == 0`. For `n = 0`, `0 & (-1)` also evaluates to `0`, even though `0` is not a power of `2`—so we check `n > 0 && (n & (n - 1)) == 0`.
:::

:::solution{title="Question 2: In `flipAndInvertImage` (LC #832), why does the inner loop bound use `(colLen + 1) / 2` instead of `colLen / 2`?"}
If a row has odd length (say `3` elements: indices `0, 1, 2`), `3 / 2 = 1` stops at `i = 0` and would **skip flipping (`^ 1`) the middle element `row[1]`**! Using `(3 + 1) / 2 = 2` runs `i = 1`, where `colLen - 1 - 1 == 1` swaps `row[1]` with itself and still toggles `^ 1`!
:::

:::solution{title="Question 3: Why does `xorZeroTo(b) ^ xorZeroTo(a - 1)` compute the exact XOR of `[a..b]` in `O(1)`?"}
Let `P(x) = 0 ^ 1 ^ ... ^ x`. Expanding `P(b) ^ P(a - 1)` pairs every integer `0` through `a - 1` with itself (`x ^ x = 0`), leaving only `a ^ (a + 1) ^ ... ^ b`.
:::

---

## 08. Practice Action Plan

- [ ] Practice converting decimal `42` and `255` to binary, octal, and hex by hand—and convert back to verify.
- [ ] Trace Two's Complement on `-18` in 8 bits (`~18 + 1`) and verify `18 + (-18)` overflows the 8th bit to `0`.
- [ ] Code and dry-run **Problem 5 (Unique in 3x array)**, **Power of 2**, **`3^6` Binary Exponentiation**, **Range XOR (`3..9`)**, and **LeetCode #832 (`flipAndInvertImage`)**.
- [ ] **Up Next:** Continue to [Lesson 4.2: Primes, Sieve of Eratosthenes, Square Roots, Factors, Modulo Arithmetic, GCD & LCM](/notes/primes-sieve-sqrt-modulo-gcd-lcm)!
