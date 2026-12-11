---
title: "Binary Bits, Signed Ranges & Integer Overflow in Java"
description: "Why k bits represent 2^k values, computing powers of 2 in O(1) with 1 << n, why 32-bit signed Java int peaks at 2³¹ - 1 instead of 2³² - 1, Java's 1 << 32 shift-masking quirk, and a complete guide to silent integer overflow traps and fixes in Java."
subject: "data-structures-algorithms"
topic: "Binary & Integer Overflow"
published: true
publishDate: "2026-12-10"
updatedDate: "2026-12-10"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "binary", "bit-manipulation", "overflow", "java", "integers", "twos-complement"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-04"
  moduleName: "Maths for DSA"
  lesson: "4.5"
---

In [Lesson 4.1](/notes/bitwise-operators-number-systems-and-bit-manipulation), we toured number systems and bit-manipulation tricks, and in [Lesson 4.4](/notes/modular-arithmetic-and-modulo-1e9-plus-7-in-java) we saw `21!` wrap silently into a negative number inside Java's 64-bit `long`.

Now let's zoom in on the exact hardware mechanics underneath both lessons: **how binary bits map to integers**, why **`1 << n`** computes `2ⁿ` in a single CPU instruction, why a 32-bit `int` maxes out at **`2³¹ - 1`** (not `2³² - 1`), and **how integer overflow works in Java** (along with every sneaky overflow trap that breaks interviews and competitive programming submissions).

---

## 1. Visual Architecture: 32-Bit Sign Bit, Shifts & Java Overflow

![Binary Bits, 1 << n Powers, Sign Bit & Java Integer Overflow](/images/content/data-structures-algorithms/maths-for-dsa/data-structures-algorithms_maths-for-dsa_mod-04_lesson-4.5_binary-bits-and-java-overflow.svg)

---

## 2. Binary Numbers & Why `k` Bits Hold `2ᵏ` Values

Every value in your CPU lives as a sequence of `0`s and `1`s. Each position corresponds to a power of `2` from right to left (`2⁰, 2¹, 2², 2³, ...`):

```text
0  ->   0₂
1  ->   1₂        (1 × 2⁰)
2  ->  10₂        (1 × 2¹ + 0 × 2⁰)
3  ->  11₂        (1 × 2¹ + 1 × 2⁰)
4  -> 100₂        (1 × 2² + 0 × 2¹ + 0 × 2⁰)
5  -> 101₂        (1 × 2² + 0 × 2¹ + 1 × 2⁰)
```

Suppose you have **`k` bit slots** in memory — for example, `k = 4` bits:

```text
[ bit 3 ] [ bit 2 ] [ bit 1 ] [ bit 0 ]
   2 choices × 2 choices × 2 choices × 2 choices = 2⁴ = 16 distinct numbers!
```

Listing all `16` patterns from `0000₂` (`0`) to `1111₂` (`8 + 4 + 2 + 1 = 15`) reveals the universal unsigned capacity rule:

:::formula{title="Total Values & Maximum Unsigned Value for k Bits"}
Total distinct patterns = 2ᵏ
Unsigned range = [0, 2ᵏ − 1]
Max unsigned value (all k bits = 1) = 2ᵏ − 1
:::

Check that formula on `4` bits: `1111₂ = 2³ + 2² + 2¹ + 2⁰ = 8 + 4 + 2 + 1 = 15 = 2⁴ - 1`.
So with **32 bits**, you get `2³²` distinct bit patterns — yet as we are about to verify, a Java `int` **cannot** store `2³² - 1` (`4,294,967,295`)!

---

## 3. Bitwise Operators & The `1 << n` Power-of-2 Shortcut

Before looking at overflow, here is a crisp reference for the bitwise operators that manipulate those `0`s and `1`s directly in `O(1)` time:

| Operator | Name | Rule / Example | Why It Matters in Interviews |
|---|---|---|---|
| `&` | Bitwise AND | `1 & 1 = 1`, else `0` | `(x & 1) == 1` checks odd/even; bitmask testing |
| `\|` | Bitwise OR | `0 \| 0 = 0`, else `1` | Setting a bit flag ON |
| `^` | Bitwise XOR | Different bits → `1`, same → `0` (`1^0=1`, `1^1=0`) | Cancels duplicates (`a ^ a = 0`), in-place swaps |
| `~` | Bitwise NOT | Flips every bit (`0 → 1`, `1 → 0`) | In Java, `~3` flips all 32 bits → `-4` (`-(3 + 1)`) |
| `<<` | Left Shift | Shifts bits left, fills `0` on right | `1 << n` computes exact `2ⁿ` |
| `>>` | Signed Right Shift | Shifts right, preserves sign bit on left | `x >> 1` divides by `2` (floored toward `-∞`) |
| `>>>` | **Unsigned** Right Shift | Java-only! Shifts right, always fills `0` on left | `(low + high) >>> 1` avoids binary-search overflow! |

### Computing `2ⁿ` in `O(1)` With `1 << n` (No `Math.pow`)

Never call `Math.pow(2, n)` in competitive programming or bit-masking loops — `Math.pow` returns a floating-point `double` and runs slower than a bit shift. Shifting `1` (`...0001₂`) left by `n` positions places the single `1` bit directly at weight `2ⁿ`:

```text
1 << 0  =      1₂  =  1  (2⁰)
1 << 1  =     10₂  =  2  (2¹)
1 << 2  =    100₂  =  4  (2²)
1 << 3  =   1000₂  =  8  (2³)
1 << 4  =  10000₂  = 16  (2⁴)
```

So `1L << n` gives exact `2ⁿ` as a 64-bit `long` (for `0 <= n <= 62`)!

---

## 4. Experiment: Why 32-Bit Java `int` Stops at `2³¹ - 1`, Not `2³² - 1`

Let's translate the exact `1 << 32` vs. `1 << 31` experiment from the lecture into Java — because **Java has one very subtle rule** for shift operators that trips up people coming from C++:

```java
// File: SignedRangeAndShiftDemo.java
public class SignedRangeAndShiftDemo {
    public static void main(String[] args) {
        // 1. Java masks int shift distances by (& 31), so 1 << 32 == 1 << 0 == 1!
        int intShift32 = 1 << 32;
        System.out.println("1 << 32 in Java (int): " + intShift32); // Prints 1!

        // 2. Promote 1 to long (1L) so 1L << 32 genuinely computes 2^32:
        long twoPow32 = 1L << 32;
        System.out.println("1L << 32: " + twoPow32);                  // 4294967296

        // 3. Force 32 ones (2^32 - 1) into a signed 32-bit int -> overflows to -1!
        int allOnes32 = (int) ((1L << 32) - 1);
        System.out.println("(int)((1L << 32) - 1): " + allOnes32);   // Prints -1!

        // 4. 31 magnitude bits (2^31 - 1) -> exact Integer.MAX_VALUE:
        int maxSigned32 = (int) ((1L << 31) - 1);
        System.out.println("(int)((1L << 31) - 1): " + maxSigned32); // 2147483647
        System.out.println("Integer.MAX_VALUE:    " + Integer.MAX_VALUE);
    }
}
```

### Why Did `2³¹ - 1` Work While `2³² - 1` Wrapped to `-1`?

Out of the **32 bits** of a Java `int`, **bit `31` (the leftmost bit, called the Most Significant Bit or MSB)** is reserved as the **sign bit**:

- `0` in bit `31` → **Non-negative** (`0` through `2³¹ - 1 = +2,147,483,647`)
- `1` in bit `31` → **Negative** (`-2³¹ = -2,147,483,648` through `-1`)

That leaves **31 value bits** (bits `0..30`) for positive numbers, so:

```text
0 1111111 11111111 11111111 11111111   =  2³¹ - 1  = +2,147,483,647  (Integer.MAX_VALUE)
1 1111111 11111111 11111111 11111111   =  (32 ones) = -1              (Two's Complement)
1 0000000 00000000 00000000 00000000   = -2³¹      = -2,147,483,648  (Integer.MIN_VALUE)
```

:::note{title="Signed vs. Unsigned: How Java Differs From C++"}
In C++, writing `unsigned int x` tells the compiler "this variable never holds negative numbers," freeing bit `31` for magnitude and doubling the positive ceiling from `2³¹ - 1` (`~2.14 × 10⁹`) to `2³² - 1` (`4,294,967,295`).

**Java deliberately has NO `unsigned int` or `unsigned long` keyword.** Every integral primitive except `char` (which is unsigned 16-bit UTF-16 `0 .. 65,535`) is **strictly signed Two's Complement**:
- Need values above `2.14 × 10⁹`? Use a 64-bit **`long`** (max `~9.22 × 10¹⁸`).
- Want to inspect raw 32-bit unsigned bits? Java 8+ provides `Integer.toUnsignedLong(x)` and `Integer.toUnsignedString(x)` (for example, `Integer.toUnsignedLong(-1)` returns `4294967295L`).
:::

---

## 5. Integer Overflow in Java Explained

**Integer overflow** happens whenever an arithmetic operation produces a result outside the fixed bit-width range of its target data type (`byte`, `short`, `int`, `long`).

### Complete Java Integer Primitive Limits

| Type | Width | Signed? | Exact Minimum (`MIN_VALUE`) | Exact Maximum (`MAX_VALUE`) | Safe Decimal Ceiling |
|---|---|---|---|---|---|
| `byte` | 8 bits | Signed | `-128` (`-2⁷`) | `127` (`2⁷ - 1`) | `~10²` |
| `short` | 16 bits | Signed | `-32,768` (`-2¹⁵`) | `32,767` (`2¹⁵ - 1`) | `~3 × 10⁴` |
| `char` | 16 bits | **Unsigned** | `0` (`'\u0000'`) | `65,535` (`2¹⁶ - 1`) | `~6 × 10⁴` |
| `int` | 32 bits | Signed | `-2,147,483,648` (`-2³¹`) | `2,147,483,647` (`2³¹ - 1`) | **`~2.14 × 10⁹`** |
| `long` | 64 bits | Signed | `-9,223,372,036,854,775,808` (`-2⁶³`) | `9,223,372,036,854,775,807` (`2⁶³ - 1`) | **`~9.22 × 10¹⁸`** |

### Why Overflow Wraps Like a Clock (Zero Exceptions!)

Per the Java Language Specification (JLS §4.2.2), Java's integer operators (`+`, `-`, `*`, `<<`, `++`, `--`) **never throw an overflow exception**. Instead, binary addition keeps only the lower `32` (or `64`) bits, creating circular modulo-`2³²` wraparound:

```text
   Integer.MAX_VALUE:  01111111 11111111 11111111 11111111  (+2,147,483,647)
+                  1:  00000000 00000000 00000000 00000001  (+1)
---------------------------------------------------------------------------
   Result (32 bits):   10000000 00000000 00000000 00000000  (-2,147,483,648 = MIN_VALUE!)
```

One extra carry ripples all the way into bit `31`, flipping a huge positive integer straight into the most negative integer! Likewise, **underflow** works in reverse: `Integer.MIN_VALUE - 1` wraps straight back around to `Integer.MAX_VALUE`.

---

## 6. The 5 Sneakiest Java Overflow Bugs in Interviews & CP

Knowing the definition isn't enough — these five bugs sneak into real interview solutions every day:

### Bug 1: `int * int` Assigned to `long` Still Overflows!

```java
int n = 100_000;
long broken = n * n;          // BUG! Evaluates 100_000 * 100_000 as 32-bit int FIRST -> 1410065408!
long fixed  = (long) n * n;   // OK! Promotes left operand to long BEFORE multiplying -> 10_000_000_000L
```

Java determines operator width from the **operands on the right-hand side**, completely ignoring the `long` type on the left of `=` until multiplication has already overflowed!

### Bug 2: Binary Search Midpoint `(low + high) / 2`

```java
// BUG: When low = 1_500_000_000 and high = 2_000_000_000:
// low + high = 3_500_000_000 > Integer.MAX_VALUE -> wraps negative -> ArrayIndexOutOfBoundsException!
int midBug = (low + high) / 2;

// FIX 1 (Subtract first):
int midSafe = low + (high - low) / 2;

// FIX 2 (Java's unsigned right shift treats the 32-bit sum as unsigned [0 .. 2^32 - 1]!):
int midBitwise = (low + high) >>> 1;
```

Notice how awesome `>>> 1` is: `(1_500_000_000 + 2_000_000_000)` sets bit `31` (`1` sign bit), making it negative temporarily, and `>>> 1` shifts a **`0`** into bit `31` — returning the exact `1,750,000,000` midpoint!

### Bug 3: `Math.abs(Integer.MIN_VALUE)` Stays Negative!

Because signed `int` ranges from **`-2³¹` to `+2³¹ - 1`**, there is one more negative value than positive values: `+2,147,483,648` **does not fit** in an `int`!

```java
int x = Integer.MIN_VALUE;               // -2,147,483,648
System.out.println(-x);                  // -2,147,483,648 (still negative!)
System.out.println(Math.abs(x));         // -2,147,483,648 (still negative!)
```

- **Fix:** Cast to `long` first (`Math.abs((long) x)`), or use Java 15+'s `Math.absExact(x)` when you want an exception instead of silent corruption.

### Bug 4: Java `1 << 32` Masks Shift Count Mod 32

In Java, `shiftLeft` on an `int` uses only the **lowest 5 bits** (`distance & 31`), and on a `long` uses only the **lowest 6 bits** (`distance & 63`):

```java
System.out.println(1 << 32);    // Prints 1   (32 & 31 == 0!)
System.out.println(1 << 31);    // Prints -2147483648 (shifts into sign bit!)
System.out.println(1L << 32);   // Prints 4294967296  (correct 2^32!)
```

Always write **`1L << k`** whenever `k` can reach `31` or higher (even up to `62`), and remember `(1L << 63)` enters `Long.MIN_VALUE`.

### Bug 5: Cumulative Products & Sums Without `% MOD`

Even a `64`-bit `long` holds only up to `~9.22 × 10¹⁸`:
- **`20!`** fits in `long`, while **`21!`** wraps negative.
- Two reduced modulo operands (`< 10⁹ + 7`) produce `~10¹⁸` when multiplied — safe in `long`, **broken in `int`**. (See [Lesson 4.4](/notes/modular-arithmetic-and-modulo-1e9-plus-7-in-java) for the complete `% 1_000_000_007L` patterns!)

---

## 7. How to Prevent & Detect Overflow in Java

Choose the right defense for your problem:

```java
// File: JavaOverflowGuards.java
import java.math.BigInteger;

public class JavaOverflowGuards {
    // 1. Pre-check guard (classic Reverse Integer / Atoi pattern):
    static int safeMultiply10AndAdd(int rev, int digit) {
        if (rev > Integer.MAX_VALUE / 10 ||
           (rev == Integer.MAX_VALUE / 10 && digit > 7)) {
            return 0; // Would overflow positive int
        }
        if (rev < Integer.MIN_VALUE / 10 ||
           (rev == Integer.MIN_VALUE / 10 && digit < -8)) {
            return 0; // Would underflow negative int
        }
        return rev * 10 + digit;
    }

    public static void main(String[] args) {
        // 2. Widen operands before arithmetic:
        long prod = 1_000_000_000L * 3; // 3_000_000_000L

        // 3. Java 8+ Exact Math (throws ArithmeticException instead of wrapping!):
        try {
            int boom = Math.multiplyExact(100_000, 100_000);
        } catch (ArithmeticException ex) {
            System.out.println("Caught overflow: " + ex.getMessage());
        }

        // 4. BigInteger for arbitrary precision (when modulo isn't used):
        BigInteger fact25 = BigInteger.ONE;
        for (int i = 2; i <= 25; i++) {
            fact25 = fact25.multiply(BigInteger.valueOf(i));
        }
        System.out.println("Exact 25! = " + fact25);
    }
}
```

:::tip{title="Rule of Thumb for Selecting Your Strategy"}
- **Competitive Programming / LeetCode with `% 10⁹ + 7`:** Keep accumulators in `long` and reduce `% 1_000_000_007L` after every `+`, `-`, and `*`.
- **Binary Search / Prefix Sums / Grid Areas (`N ≤ 10⁵`):** Promote indices or intermediate products with `long` (`(long) a * b`) or use `low + (high - low) / 2`.
- **Reversing digits / Parsing integers within 32-bit bounds:** Check **before** multiplying (`rev > Integer.MAX_VALUE / 10`).
- **Financial / Production code where silent wraparound is fatal:** Use `Math.addExact`, `Math.subtractExact`, `Math.multiplyExact`, or `BigInteger` / `BigDecimal`.
:::

---

## 8. Quick Self-Check

:::solution{title="Check Your Understanding (Click to Reveal Answers)"}
1. **What does `System.out.println(Integer.MAX_VALUE + 2);` print in Java?**
   - `Integer.MAX_VALUE + 1` wraps to `Integer.MIN_VALUE` (`-2,147,483,648`), and adding `1` more advances to **`-2,147,483,647`** (`Integer.MIN_VALUE + 1`).

2. **Without running code, what does `long x = 1 << 35;` store in Java?**
   - `8`! Because `1` is an `int` literal, Java masks the shift distance with `35 & 31 = 3`, computing `1 << 3 = 8` before widening `8` to `long`. Write `1L << 35` to get `34,359,738,368L` (`2³⁵`).

3. **Why does `(low + high) >>> 1` work in Java even when `low + high` overflows `Integer.MAX_VALUE`?**
   - Suppose `low = 2_000_000_000` and `high = 2_000_000_000`. Their sum `4,000,000,000` fits inside an *unsigned* 32-bit pattern (`< 2³²`), setting bit `31` to `1`. Java's unsigned right shift `>>> 1` shifts every bit right by 1 and fills bit `31` with `0`, yielding exact `2,000,000,000`! (Warning: this assumes `low` and `high` are both non-negative.)
:::

---

## Summary & Next Steps

- [ ] Remember `k` bits give `2ᵏ` bit patterns, `1L << n` computes `2ⁿ` without `Math.pow`, and bit `31` (MSB) is reserved as the **sign bit** in Java `int`.
- [ ] Watch out for all 5 Java overflow traps: `int * int` before `long`, `(low + high) / 2`, `Math.abs(Integer.MIN_VALUE)`, `1 << 32 == 1`, and cumulative products without `% 1_000_000_007L`.
- [ ] Next up: continue to [Lesson 4.6: GCD, LCM & Euclid's Algorithm in Java](/notes/gcd-lcm-euclid-algorithm-and-applications-in-java), then combine bits (`1 << n`) with `% M` for **Binary Exponentiation** (`(a^b) % M`)!
