---
title: "Recursion Interview Problems: Phone Keypad Combinations & Dice Target Sum"
slug: "recursion-phone-keypad-and-dice-combinations"
subject: "data-structures-algorithms"
abstract: "Apply the Processed vs. Unprocessed variable-loop pattern to two classic Google and Amazon recursion questions—Letter Combinations of a Phone Number (pad, padRet, padCount) and Number of Dice Rolls With Target Sum (dice, diceRet, custom diceFace)—with complete call-tree traces and a preview of overlapping subproblems for Dynamic Programming."
tags:
  - dsa
  - recursion
  - strings
  - combinations
  - interview-questions
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "22m read"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-01"
  moduleName: "Recursion"
  lesson: "1.9"
---

## 01. Pattern Recognition Over Memorization

When a Google or Amazon interviewer asks **Letter Combinations of a Phone Number** or **Dice Target Sum**, students who memorize solutions freeze the moment a constraint changes—for instance, switching from a 6-sided die to a custom `k`-sided die, or asking for a count instead of a list.

The good news is you **already know the blueprint**. In [Lesson 1.7](/notes/recursion-strings-subsets-and-subsequences) and [Lesson 1.8](/notes/recursion-permutations-variable-calls-and-counting), we saw how the **Processed (`p`) vs. Unprocessed (`up`)** pattern adapts whenever each recursive level faces multiple choices:

| Problem | Processed (`p`) | Unprocessed (`up`) | Choices per Frame (`for` loop) | Base Case |
| :--- | :--- | :--- | :--- | :--- |
| **Subsequences** (Lesson 1.7) | `String p` | `String up` | Fixed `2` calls (take / skip) | `up.isEmpty()` |
| **Permutations** (Lesson 1.8) | `String p` | `String up` | Variable `p.length() + 1` slots | `up.isEmpty()` |
| **Phone Keypad** (This Lesson) | `String p` | `String up` (digits) | Letters mapped to `up.charAt(0)` | `up.isEmpty()` |
| **Dice Target Sum** (This Lesson) | `String p` | `int target` (remaining sum) | Die faces `i = 1 .. face` (`i <= target`) | `target == 0` |

Notice how **nothing about the recursive skeleton changed**—only what `up` represents and which `for` loop generates the branches at each level!

---

## 02. Google Question: Letter Combinations of a Phone Number

**Problem Statement:** Given a digit string (for example `"12"`), output every possible letter combination the digits can represent on a phone keypad.

Suppose each digit maps to 3 consecutive lowercase letters starting from `'a'`:
- `'1'` → `"abc"` (indices `0, 1, 2`)
- `'2'` → `"def"` (indices `3, 4, 5`)
- `'3'` → `"ghi"` (indices `6, 7, 8`)
- ...
- `'8'` → `"vwx"` (indices `21, 22, 23`)
- `'9'` → `"yz"` (indices `24, 25`)

For input `"12"`, picking one letter from `'1'` (`a, b, c`) and one letter from `'2'` (`d, e, f`) gives `3 × 3 = 9` combinations:
`ad, ae, af, bd, be, bf, cd, ce, cf`.

### Converting a Digit Character into Character Offsets

At each recursive call, we look at the first remaining digit `up.charAt(0)` and convert it from a `char` (`'1'`, `'2'`, ...) to an `int`:

```java
int digit = up.charAt(0) - '0'; // '1' - '0' = 1, '2' - '0' = 2
```

Why does this work? In Unicode/ASCII, digits `'0'` through `'9'` occupy consecutive codes (`48` through `57`). Subtracting `'0'` converts `'2'` directly into integer `2`.

Once we have `digit`, the 3 character offsets relative to `'a'` sit in the half-open interval `[(digit - 1) * 3, digit * 3)`:

:::formula{title="Keypad Offset Formula"}
- **Start index (inclusive):** `(digit - 1) * 3`
- **End index (exclusive):** `digit * 3`
- **Character at step `i`:** `char ch = (char) ('a' + i)`

For `digit = 1`: `i` runs `0, 1, 2` → `'a'+0 = 'a'`, `'a'+1 = 'b'`, `'a'+2 = 'c'`.
For `digit = 2`: `i` runs `3, 4, 5` → `'a'+3 = 'd'`, `'a'+4 = 'e'`, `'a'+5 = 'f'`.
:::

:::callout{type="tip" title="Adapting to Standard Phone Keypads (LeetCode #17)"}
On LeetCode #17, `'0'` and `'1'` have no letters, `'2'` starts at `"abc"`, and `'7'` (`"pqrs"`) / `'9'` (`"wxyz"`) have **4 letters**.
- In the formula above, if someone passes `'9'`, `i` hits `24, 25, 26` (`'y'`, `'z'`, `'{'`)—so either skip `i == 26`, or use an explicit lookup table:
  `String[] MAP = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};`
  Then simply loop over `for (char ch : MAP[digit].toCharArray())`! The recursion tree logic stays 100% identical.
:::

### Complete Java Implementation (`PhonePad.java`)

Just like [Lesson 1.8](/notes/recursion-permutations-variable-calls-and-counting), we write all three variants side by side:
1. **`pad`** — prints each completed string at the leaf.
2. **`padRet`** — builds a local `ArrayList<String>` per frame and merges child results upward via `list.addAll(...)`.
3. **`padCount`** — returns `1` at each valid leaf and sums child counts upward.

```java
import java.util.ArrayList;

public class PhonePad {
    public static void main(String[] args) {
        pad("", "12");
        System.out.println(padRet("", "12"));
        System.out.println("Count: " + padCount("", "12"));
    }

    // 1. Print all combinations directly
    static void pad(String p, String up) {
        if (up.isEmpty()) {
            System.out.println(p);
            return;
        }
        int digit = up.charAt(0) - '0';
        for (int i = (digit - 1) * 3; i < digit * 3; i++) {
            if (i == 26) continue; // Guard for digit '9' (only 'y' & 'z')
            char ch = (char) ('a' + i);
            pad(p + ch, up.substring(1));
        }
    }

    // 2. Return combinations as an ArrayList<String> created inside the body
    static ArrayList<String> padRet(String p, String up) {
        if (up.isEmpty()) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        int digit = up.charAt(0) - '0';
        ArrayList<String> list = new ArrayList<>();

        for (int i = (digit - 1) * 3; i < digit * 3; i++) {
            if (i == 26) continue;
            char ch = (char) ('a' + i);
            list.addAll(padRet(p + ch, up.substring(1)));
        }
        return list;
    }

    // 3. Count total combinations recursively
    static int padCount(String p, String up) {
        if (up.isEmpty()) {
            return 1;
        }
        int count = 0;
        int digit = up.charAt(0) - '0';
        for (int i = (digit - 1) * 3; i < digit * 3; i++) {
            if (i == 26) continue;
            char ch = (char) ('a' + i);
            count += padCount(p + ch, up.substring(1));
        }
        return count;
    }
}
```

### Recursion Tree & Step-by-Step Trace on `"12"`

![Phone Keypad Recursion Tree for "12"](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.9_phone-keypad-combinations-tree.svg)

Tracing `padRet("", "12")`:
1. Root `("", "12")` reads `digit = 1` → loops `i = 0, 1, 2` (`'a'`, `'b'`, `'c'`).
2. Branch `i = 0` calls `padRet("a", "2")`:
   - Reads `digit = 2` → loops `i = 3, 4, 5` (`'d'`, `'e'`, `'f'`).
   - Calls `("ad", "")`, `("ae", "")`, `("af", "")` → each hits `up.isEmpty()` and returns a 1-element list.
   - `padRet("a", "2")` merges them via `list.addAll(...)` into `["ad", "ae", "af"]` (`padCount` returns `3`).
3. Branch `i = 1` (`"b"`) similarly returns `["bd", "be", "bf"]` (`3`).
4. Branch `i = 2` (`"c"`) similarly returns `["cd", "ce", "cf"]` (`3`).
5. Root merges all 3 sublists into `["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]` and `padCount` returns `3 + 3 + 3 = 9`.

**Complexity:** For an input of `k` digits where each digit maps to at most `M` letters (`M = 3` here, `M = 4` on standard keypads), there are `M^k` leaves, and building strings of length `k` gives **Time `O(k · M^k)`**. Maximum Call Stack depth is **`O(k)`** frames.

---

## 03. Amazon Question: Number of Dice Rolls With Target Sum

**Problem Statement:** You have a standard 6-sided die (`1` through `6`) and an integer `target` (for example `4`). Print or return every roll sequence whose values add up to `target`.

For `target = 4`, the 8 valid roll sequences are:
`"1111"`, `"112"`, `"121"`, `"13"`, `"211"`, `"22"`, `"31"`, `"4"`.

### What Changes in the `p / up` Pattern?

Students often hesitate here because there is **no input string** for `up`—only a number `4`! Look closely:
- What have we chosen so far? The roll sequence string **`String p`** (starts as `""`).
- What remains to be processed? Not characters in a string, but the **remaining sum `int target`**!
- Whenever you pick die face `i` (`1 <= i <= 6`), you append `i` to `p` (`p + i`) and **reduce the unprocessed target** by `i` (`target - i`).

:::callout{type="warning" title="Why the Guard `i <= target` Is Mandatory"}
Suppose `target = 2`. Can a die roll of `3, 4, 5,` or `6` ever reach `target = 0` without overshooting into negative numbers? No!
- Without `i <= target`, `dice("2" + 3, 2 - 3)` calls `dice("23", -1)` and keeps subtracting `i` forever until `StackOverflowError`!
- Adding `i <= 6 && i <= target` both **guarantees termination** at `target == 0` and **prunes invalid branches** immediately.
:::

### Complete Java Implementation (`Dice.java`) + Custom Face Variant

What if the interviewer asks: *"Now solve it for an `F`-sided die (e.g., 7 faces or 8 faces) instead of 6"*? Just replace hardcoded `6` with a parameter `int face`!

```java
import java.util.ArrayList;

public class Dice {
    public static void main(String[] args) {
        dice("", 4);
        System.out.println(diceRet("", 4));
        System.out.println("8-sided die count for target 4: " + diceFaceRet("", 4, 8).size());
    }

    // 1. Print all sequences summing to target (6-sided die)
    static void dice(String p, int target) {
        if (target == 0) {
            System.out.println(p);
            return;
        }
        for (int i = 1; i <= 6 && i <= target; i++) {
            dice(p + i, target - i);
        }
    }

    // 2. Return all sequences as an ArrayList<String>
    static ArrayList<String> diceRet(String p, int target) {
        if (target == 0) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        ArrayList<String> list = new ArrayList<>();
        for (int i = 1; i <= 6 && i <= target; i++) {
            list.addAll(diceRet(p + i, target - i));
        }
        return list;
    }

    // 3. Custom die faces (e.g., 7-sided or F-sided die)
    static void diceFace(String p, int target, int face) {
        if (target == 0) {
            System.out.println(p);
            return;
        }
        for (int i = 1; i <= face && i <= target; i++) {
            diceFace(p + i, target - i, face);
        }
    }

    // 4. Return list for custom F-sided die
    static ArrayList<String> diceFaceRet(String p, int target, int face) {
        if (target == 0) {
            ArrayList<String> list = new ArrayList<>();
            list.add(p);
            return list;
        }
        ArrayList<String> list = new ArrayList<>();
        for (int i = 1; i <= face && i <= target; i++) {
            list.addAll(diceFaceRet(p + i, target - i, face));
        }
        return list;
    }
}
```

### Recursion Tree Trace on `dice("", 4)` & Overlapping Subproblems Preview

![Dice Target Sum Recursion Tree for target = 4](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.9_dice-target-sum-tree.svg)

Tracing `dice("", 4)` depth-first:
1. From `("", 4)`, loop tries `i = 1, 2, 3, 4`:
   - `i = 1` → `("1", 3)` tries `1, 2, 3`:
     - `("11", 2)` → `("111", 1)` → **`("1111", 0)`** (Leaf #1) and **`("112", 0)`** (Leaf #2)
     - `("12", 1)` → **`("121", 0)`** (Leaf #3)
     - **`("13", 0)`** (Leaf #4)
   - `i = 2` → `("2", 2)` tries `1, 2`:
     - `("21", 1)` → **`("211", 0)`** (Leaf #5)
     - **`("22", 0)`** (Leaf #6)
   - `i = 3` → `("3", 1)` tries `1`:
     - **`("31", 0)`** (Leaf #7)
   - `i = 4` → **`("4", 0)`** hits base case immediately! (Leaf #8)

**Complexity:** With `target = T` and `F` faces, in the worst case every unit step branches up to `F` ways, producing up to `O(2^(T-1))` sequences when `T <= F` (or bounded by `O(F^T)` generally), with maximum Call Stack depth **`O(T)`** (when rolling `1` every time).

:::callout{type="important" title="Notice Something Amber in the Tree? (Future Dynamic Programming Preview)"}
Look at the amber nodes in the diagram above: **`target = 2`** is computed twice (`("11", 2)` and `("2", 2)`), and **`target = 1`** is computed four times! Because the remaining number of ways to make `target` depends *only* on `target` (not on how you got there), **Dynamic Programming** will later let us store the answer for `target = 1, 2, 3...` once instead of recomputing identical subtrees!
:::

---

## 04. Check Your Understanding & What Comes Next

:::solution{title="Question 1: In `PhonePad`, why can't we use `(digit - 1) * 3` cleanly if the keypad includes `'0'` or 4-letter digits like `'7'` and `'9'` on a real phone?"}
The `(digit - 1) * 3 .. digit * 3` arithmetic assumes **every** digit maps to **exactly 3 consecutive letters** starting at `'1'`. On a real phone keypad (LeetCode #17), `'0'` and `'1'` have 0 letters, `'7'` has 4 letters (`pqrs`), shifting `'8'` (`tuv`) and `'9'` (`wxyz`) by +1. Switching the loop to read from a lookup array `MAP[digit]` handles arbitrary letter counts per digit in one line while keeping the `p + ch, up.substring(1)` recursion identical.
:::

:::solution{title="Question 2: How would `diceFaceRet("", 4, 8)` compare to `diceRet("", 4)`?"}
Both return the **exact same 8 sequences**! Why? Because the loop condition `i <= face && i <= target` stops at `target = 4` regardless of whether `face` is `6` or `8`. Rolling `7` or `8` on a die can never help sum to `4`, so faces above `target` are never entered.
:::

:::solution{title="Question 3: Suppose you need to return the COUNT of dice combinations for `target` without building strings. What happens if you run recursive `diceCount(40)` without memoization?"}
For `target = 40`, the unmemoized tree re-evaluates small targets (`1, 2, 3, ...`) trillions of times (`O(2^39)` leaf paths—over 500 billion calls!), causing Time Limit Exceeded (TLE). Recognizing these **overlapping subproblems** in the recursion tree is the exact gateway to **Dynamic Programming** later in the bootcamp!
:::

**What Comes Next:** With **Strings, Subsets, Permutations, Phone Keypad, and Dice Combinations** complete, we now move into the climax of the Recursion module in [Lesson 1.10: Backtracking Introduction — Maze Problems, Obstacles & All-Direction Paths](/notes/recursion-backtracking-maze-problems-and-paths), before tackling **N-Queens, N-Knights, and Sudoku Solver**!

---

## 05. Practice Action Plan Before the Next Lesson

- [ ] Trace **`padCount("", "123")`** by hand and verify why `3 × 3 × 3 = 27` returns cleanly through the Call Stack.
- [ ] Update `PhonePad.java` to support the **LeetCode #17 keypad mapping** (`2="abc"`, ..., `7="pqrs"`, `9="wxyz"`) using a `String[]` lookup array and handle empty input `""` returning `[]`.
- [ ] Write a **`diceCount(int target, int face)`** method in `Dice.java` (mirroring `padCount`) and verify `diceCount(4, 6) == 8` and `diceCount(5, 6) == 16`.
