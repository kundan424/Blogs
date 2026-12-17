---
title: "Solve Any Pattern Problem with One 3-Step Framework (Intuition, Formulas & Java Code)"
description: "Why pattern questions build loop & matrix intuition: master the universal 3-step approach (rows, column count formula, cell value + newline) across 9 patterns — Squares, Triangles, Inverted, Number Pyramids, Spaces/Diamonds, and Concentric 4-Wall Distance Grids."
subject: "data-structures-algorithms"
topic: "Pattern Printing Framework"
published: true
publishDate: "2026-12-15"
updatedDate: "2026-12-15"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "patterns", "loops", "arrays", "problem-solving", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-06"
  moduleName: "Data Structures"
  lesson: "6.2"
---

Why practice star and number patterns if big tech interviews rarely ask you to print a diamond directly? Because patterns train **loop-index reasoning, 2D `(row, col)` matrix mapping, and formula derivation** — the exact mental muscles you will later use in **recursion** ([Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort)), **2D DP tables**, and **matrix traversals**.

Patterns look intimidating only if you try to memorize each one. With **one 3-step framework**, every pattern collapses into the exact same workflow.

---

## 01. The Universal 3-Step Framework

Every 2D pattern is just a grid of rows and columns:

1. **Step 1 — Count Rows (Outer Loop):**
   Count the **number of lines** in the pattern. That equals the number of times the **outer loop (`row`)** runs.
2. **Step 2 — Relate Columns to `row` and `n` (Inner Loop):**
   For each `row`, write down how many columns (and leading spaces, if any) exist, then find the algebraic formula connecting `col` to `row` and `n`.
3. **Step 3 — Identify What to Print & Add Newline:**
   Inside the inner loop, print the character/number for `(row, col)` using `System.out.print(...)`. After the inner loop finishes a row, print **`System.out.println()`** to advance to the next line.

![The 3-Step Pattern Framework](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.2_3-step-pattern-framework.svg)

---

## 02. Core Patterns (`Pattern 1` through `Pattern 4`)

### Pattern 2: Right-Angled Triangle (`n = 4`)

```text
*
* *
* * *
* * * *
```

- **Step 1:** `4` lines → `for (int row = 1; row <= n; row++)`
- **Step 2:** Row `1` has `1` col, Row `2` has `2` cols, ..., Row `r` has `r` cols → `for (int col = 1; col <= row; col++)`
- **Step 3:** Print `"* "`, then `println()`.

#### Debugger Dry Run (`n = 4`)
- `row = 1`: inner loop runs `col = 1..1` → prints `* `, exits → `println()`.
- `row = 2`: inner loop runs `col = 1..2` → prints `* * `, exits → `println()`.
- `row = 3`: inner loop runs `col = 1..3` → prints `* * * `, exits → `println()`.
- `row = 4`: inner loop runs `col = 1..4` → prints `* * * * `, exits → `println()`.

### Pattern 1 (Solid Square), Pattern 3 (Inverted), Pattern 4 (Numbers)

Notice how `Pattern 3` demonstrates the **0-indexed vs. 1-indexed formula shift**:
- When `row` runs `1 .. n`: row `1` needs `n` stars, row `2` needs `n - 1` → **`col <= n - row + 1`**.
- When `row` runs `0 .. n - 1`: row `0` needs `n` stars, row `1` needs `n - 1` → **`col < n - row`**.

```java
static void pattern1(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= n; col++) {
            System.out.print("* ");
        }
        System.out.println();
    }
}

static void pattern2(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            System.out.print("* ");
        }
        System.out.println();
    }
}

static void pattern3(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= n - row + 1; col++) {
            System.out.print("* ");
        }
        System.out.println();
    }
}

static void pattern4(int n) {
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            System.out.print(col + " ");
        }
        System.out.println();
    }
}
```

---

## 03. Symmetric Diamonds & Leading Spaces (`Pattern 5` & `Pattern 28`)

### Pattern 5: Half-Diamond (`2N - 1` Rows)

For `n = 5`, total lines = **`2 * n - 1 = 9`**: columns grow `1, 2, 3, 4, 5`, then shrink `4, 3, 2, 1`.

**Deriving the Formula:**
- While `row <= n`: `totalColsInRow = row`.
- Once `row > n` (e.g., `row = 6, 7, 8`): how many columns are left? **`totalColsInRow = 2 * n - row`** (e.g., for `n = 5, row = 7`: `10 - 7 = 3`!).

### Pattern 28: Full Diamond (Just Add Spaces!)

A centered diamond uses the **exact same `totalColsInRow`** as Pattern 5 — we simply print **`noOfSpaces = n - totalColsInRow`** spaces before the stars on each row!

![Diamond and Spaces Formula](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.2_spaces-and-diamond-formula.svg)

```java
static void pattern5(int n) {
    for (int row = 0; row < 2 * n; row++) {
        int totalColsInRow = row > n ? 2 * n - row : row;
        for (int col = 0; col < totalColsInRow; col++) {
            System.out.print("* ");
        }
        System.out.println();
    }
}

static void pattern28(int n) {
    for (int row = 0; row < 2 * n; row++) {
        int totalColsInRow = row > n ? 2 * n - row : row;
        int noOfSpaces = n - totalColsInRow;

        for (int s = 0; s < noOfSpaces; s++) {
            System.out.print(" ");
        }
        for (int col = 0; col < totalColsInRow; col++) {
            System.out.print("* ");
        }
        System.out.println();
    }
}
```

---

## 04. Number Pyramids & Number Diamonds (`Pattern 30` & `Pattern 17`)

**Tip:** Whenever a pattern prints **numbers related to the row**, start your `row` loop at **`1`** (`1`-indexed) so you can print `col` directly without adding `+ 1` everywhere!

For `Pattern 30` (`n = 5`), row `4` looks like `  4 3 2 1 2 3 4`:
1. **Spaces:** `n - row` leading spaces (`"  "`).
2. **Left half (descending):** `col` from `row` down to `1`.
3. **Right half (ascending):** `col` from `2` up to `row`.

And **`Pattern 17`** (Number Diamond) simply swaps `row` with `c = row > n ? 2 * n - row : row` across `2 * n - 1` rows!

```java
static void pattern30(int n) {
    for (int row = 1; row <= n; row++) {
        for (int space = 0; space < n - row; space++) {
            System.out.print("  ");
        }
        for (int col = row; col >= 1; col--) {
            System.out.print(col + " ");
        }
        for (int col = 2; col <= row; col++) {
            System.out.print(col + " ");
        }
        System.out.println();
    }
}

static void pattern17(int n) {
    for (int row = 1; row <= 2 * n - 1; row++) {
        int c = row > n ? 2 * n - row : row;

        for (int space = 0; space < n - c; space++) {
            System.out.print("  ");
        }
        for (int col = c; col >= 1; col--) {
            System.out.print(col + " ");
        }
        for (int col = 2; col <= c; col++) {
            System.out.print(col + " ");
        }
        System.out.println();
    }
}
```

---

## 05. Pattern 31: Concentric Square via 4-Wall Minimum Distance

Consider the famous concentric number grid for `n = 4` (`(2n - 1) × (2n - 1) = 7 × 7`):

```text
4 4 4 4 4 4 4
4 3 3 3 3 3 4
4 3 2 2 2 3 4
4 3 2 1 2 3 4
4 3 2 2 2 3 4
4 3 3 3 3 3 4
4 4 4 4 4 4 4
```

### The Geometric Observation

Imagine **4 walls** around the grid! At any cell `(row, col)` (0-indexed from `0` to `size = 2 * n - 2`):
- **Distance from Top wall:** `row`
- **Distance from Left wall:** `col`
- **Distance from Bottom wall:** `size - row`
- **Distance from Right wall:** `size - col`

Notice that the **minimum distance** from any of the 4 walls is `0` on the outer ring, `1` on the second ring, `2` on the third ring, and `3` at the very center! Subtracting that minimum distance from `originalN` (`4`) yields **`4, 3, 2, 1`** at every single cell in **one line**!

![Pattern 31 Concentric Square via 4-Wall Minimum Distance](/images/content/data-structures-algorithms/data-structures/data-structures-algorithms_ds_mod-06_lesson-6.2_concentric-wall-distance.svg)

```java
static void pattern31(int n) {
    int originalN = n;
    int maxIndex = 2 * n - 2;

    for (int row = 0; row <= maxIndex; row++) {
        for (int col = 0; col <= maxIndex; col++) {
            int minDist = Math.min(
                Math.min(row, col),
                Math.min(maxIndex - row, maxIndex - col)
            );
            int atEveryIndex = originalN - minDist;
            System.out.print(atEveryIndex + " ");
        }
        System.out.println();
    }
}
```

*(Note: Using `0 .. 2 * n` instead of `0 .. 2 * n - 2` produces the same ring structure with an extra `0` outer frame — switching the bound to `2 * n - 2` cleanly keeps the outermost border at `n`.)*

---

## 06. Check Your Understanding

1. **In `Pattern 3` (Inverted Triangle), why does switching `row` from `1..n` to `0..n-1` change the column bound from `n - row + 1` to `n - row`?**

:::solution{title="Click to reveal answer"}
When `row = 1` (`1`-indexed), `n - row` equals `n - 1` — one too small, so we add `+ 1` (`n - 1 + 1 = n`). When `row = 0` (`0`-indexed), `n - row` already equals `n - 0 = n`, so no `+ 1` offset is needed.
:::

2. **In `Pattern 28` (Full Diamond), why do spaces equal `n - totalColsInRow` for BOTH the top half and bottom half?**

:::solution{title="Click to reveal answer"}
Once `totalColsInRow` shrinks symmetrically past the midpoint (`2 * n - row`), `n - totalColsInRow` automatically grows back (`0 → 1 → 2 → 3 → 4`), pushing the shrinking lower triangle back toward the center without a second spaces formula.
:::

3. **In `Pattern 31`, what value sits at `(row = 1, col = 5)` when `n = 4` (`maxIndex = 6`)?**

:::solution{title="Click to reveal answer"}
Wall distances at `(1, 5)`: Top = `1`, Left = `5`, Bottom = `6 - 1 = 5`, Right = `6 - 5 = 1`. Minimum = `1`, so `originalN - minDist = 4 - 1 = 3` (second ring from the edge!).
:::

---

## 07. Practice Action Plan

1. Implement all 8 patterns (`1, 2, 3, 4, 5, 28, 30, 17, 31`) in one `Patterns.java` file using the 3-step approach (`rows`, `col formula`, `print + println`).
2. Try hourglass and hollow-diamond variants by reusing `totalColsInRow` + `noOfSpaces`.
3. Next, see how this exact `(row, col)` pattern grid converts directly into **recursive triangle printing, Bubble Sort, and Selection Sort** in [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort)!
