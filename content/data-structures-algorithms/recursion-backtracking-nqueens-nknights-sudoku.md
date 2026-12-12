---
title: "Backtracking Interview Classics: N-Queens, N-Knights & Sudoku Solver"
slug: "recursion-backtracking-nqueens-nknights-sudoku"
subject: "data-structures-algorithms"
abstract: "Master the three flagship FAANG Backtracking problems—N-Queens, N-Knights, and Sudoku Solver—by recognizing that all three reuse the exact Maze backtracking skeleton from Lesson 1.10 and differ only in their isSafe() rules, argument styles (row loop vs. cell-by-cell recursion vs. argument-free scanning), and complexity bounds."
tags:
  - dsa
  - recursion
  - backtracking
  - n-queens
  - sudoku
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "32m read"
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
  lesson: "1.11"
---

## 01. When to Use Backtracking (And Why Nothing Here Is Magic)

Across Google, Amazon, Meta, and Microsoft interviews, **N-Queens**, **N-Knights**, and **Sudoku Solver** look intimidating only until you spot the pattern we built in [Lesson 1.10](/notes/recursion-backtracking-maze-problems-and-paths):

:::callout{type="important" title="Golden Identification Rule"}
**Whenever a choice you make at the current step can invalidate or constrain future answers, use Backtracking:** try a candidate choice → mutate state → recurse → **restore the state when unwinding**.
:::

Look closely at how all three problems reuse the exact same skeleton—and notice three clean styles of passing coordinates:

| Problem | What Changes Each Frame | Loop vs. Explicit Cell Recursion | Base Case | `isSafe` Inspects |
| :--- | :--- | :--- | :--- | :--- |
| **N-Queens** | `int row` (`col` via `for` loop) | `for (col = 0 .. N-1)` | `row == board.length` | Vertical up, ↖ diagonal, ↗ diagonal |
| **N-Knights** | `(int row, int col, int knights)` | **No `for` loop** (place / skip cell) | `knights == 0` | 4 upward L-shaped knight offsets |
| **Sudoku Solver** | `int[][] board` only! | Scans next `0`, loops `1 .. 9` | No `0` left (`emptyLeft == true`) | Row, column, enclosing `3 × 3` sub-box |

---

## 02. Problem 1: N-Queens (`NQueens.java`)

**Problem Statement:** Given an `N × N` chessboard, place `N` queens so that **no two queens attack each other** (horizontally, vertically, or diagonally). Display every valid board configuration and return the total number of ways.

### Step 1: Common-Sense Pruning (1 Queen Per Row)

Because a queen attacks horizontally across her entire row, **no row can ever hold more than one queen**. That immediately cuts our problem down cleanly:
- Function signature: `static int queens(boolean[][] board, int row)` (`col` starts at `0` in every row, so we don't pass `col`).
- **Base case:** Once `row == board.length`, all `N` rows have one safely placed queen → display the board and `return 1;`!
- For each column `col = 0 .. board.length - 1`:
  - Check `isSafe(board, row, col)`.
  - If safe: mark `board[row][col] = true;`, add `queens(board, row + 1)` to `count`, and then **backtrack** (`board[row][col] = false;`) before testing the next column!

### Step 2: Why `isSafe` Only Checks Rows *Above* (`0 .. row - 1`)

![N-Queens Upward Safety Checks](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.11_nqueens-safety-checks.svg)

![N-Knights Upward L-Jump Checks](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.11_nknights-checks.svg)

Since we fill queens strictly top-to-bottom (`row = 0, 1, 2, ...`), **no queens exist in rows below `row` yet**! At candidate cell `(row, col)`, we only inspect **3 upward directions**:
1. **Vertical Up:** `for (int i = 0; i < row; i++)` → check `board[i][col]`.
2. **Diagonal Left (`row - i, col - i`):** How many steps can we step up-left without leaving the board? `int maxLeft = Math.min(row, col);`! (If `row = 2, col = 3`, you hit row `0` in `2` steps; if `row = 3, col = 2`, you hit col `0` in `2` steps—so `Math.min(row, col)` always keeps you in bounds.)
3. **Diagonal Right (`row - i, col + i`):** Steps remaining before hitting the top row (`row`) or right wall (`board.length - col - 1`): `int maxRight = Math.min(row, board.length - col - 1);`.

### Complete Java Code (`NQueens.java`)

```java
public class NQueens {
    public static void main(String[] args) {
        int n = 4;
        boolean[][] board = new boolean[n][n];
        System.out.println("Total ways: " + queens(board, 0));
    }

    static int queens(boolean[][] board, int row) {
        if (row == board.length) {
            display(board);
            System.out.println();
            return 1;
        }

        int count = 0;
        // Placing a queen column by column in the current row
        for (int col = 0; col < board.length; col++) {
            if (isSafe(board, row, col)) {
                board[row][col] = true;
                count += queens(board, row + 1);
                board[row][col] = false; // Backtrack on unwind!
            }
        }
        return count;
    }

    private static boolean isSafe(boolean[][] board, int row, int col) {
        // 1. Check vertical row above
        for (int i = 0; i < row; i++) {
            if (board[i][col]) {
                return false;
            }
        }

        // 2. Check diagonal left
        int maxLeft = Math.min(row, col);
        for (int i = 1; i <= maxLeft; i++) {
            if (board[row - i][col - i]) {
                return false;
            }
        }

        // 3. Check diagonal right
        int maxRight = Math.min(row, board.length - col - 1);
        for (int i = 1; i <= maxRight; i++) {
            if (board[row - i][col + i]) {
                return false;
            }
        }

        return true;
    }

    private static void display(boolean[][] board) {
        for (boolean[] row : board) {
            for (boolean element : row) {
                System.out.print(element ? "Q " : "X ");
            }
            System.out.println();
        }
    }
}
```

For `n = 4`, this prints **`2`** solutions; for `n = 5`, it prints **`10`** solutions!

### Complexity Analysis of N-Queens

:::formula{title="N-Queens Recurrence & Complexity"}
- **Recurrence Relation:** At level `N`, we make at most `N` recursive calls for size `N - 1`, doing `O(N)` `isSafe` checks per cell (`O(N^2)` work across a row):
  `T(N) = N · T(N - 1) + O(N^2)`
- **Intuition & Solution:** Row 0 tries `N` columns, row 1 has at most `N - 1` free columns, row 2 has `N - 2`, down to `1` → **`O(N!)` Time Complexity** (confirmable via Akra-Bazzi).
- **Space Complexity:** **`O(N^2)`** for the `boolean[][]` board (plus `O(N)` recursion stack).
:::

---

## 03. Problem 2: N-Knights (`NKnights.java`)

Just like converting Pattern Loops in [Lesson 1.4](/notes/recursion-patterns-bubble-sort-and-selection-sort), you can **eliminate the `for` loop** completely by passing `col` and `knights` (remaining pieces to place) as arguments!

**Why does N-Knights differ from N-Queens?** Because multiple knights *can* sit in the same row (`2` per row on `4×4`!). Instead of picking 1 column per row, at every cell `(row, col)` we make a binary **Take-It-or-Ignore-It** decision:
1. **If `knights == 0`**: all knights placed → `display(board); return;`!
2. **If `row == board.length - 1 && col == board.length`**: past the final cell with knights still left → `return;`.
3. **If `col == board.length`**: finished this row → jump to `(row + 1, 0, knights)` and `return;`.
4. **If `isSafe(board, row, col)`**: place `board[row][col] = true;`, call `knight(board, row, col + 1, knights - 1);`, and **backtrack** `board[row][col] = false;`.
5. **Always explore skipping `(row, col)`**: call `knight(board, row, col + 1, knights);` without decrementing `knights`.

### The 4 Upward Knight L-Checks + `isValid` Helper

Because cells are filled left-to-right, top-to-bottom, any previously placed knight threatening `(row, col)` can only sit in **4 upward positions**:
- `(row - 2, col - 1)` and `(row - 2, col + 1)`
- `(row - 1, col - 2)` and `(row - 1, col + 2)`

Writing a tiny `isValid(board, row, col)` bounds checker keeps `isSafe` clean and DRY instead of repeating `row >= 0 && col >= 0 && ...` four times.

```java
public class NKnights {
    public static void main(String[] args) {
        int n = 4;
        boolean[][] board = new boolean[n][n];
        knight(board, 0, 0, 4);
    }

    static void knight(boolean[][] board, int row, int col, int knights) {
        if (knights == 0) {
            display(board);
            System.out.println();
            return;
        }

        if (row == board.length - 1 && col == board.length) {
            return;
        }

        if (col == board.length) {
            knight(board, row + 1, 0, knights);
            return;
        }

        if (isSafe(board, row, col)) {
            board[row][col] = true;
            knight(board, row, col + 1, knights - 1);
            board[row][col] = false; // Backtrack!
        }

        // Skip (row, col) and move to next cell regardless
        knight(board, row, col + 1, knights);
    }

    private static boolean isSafe(boolean[][] board, int row, int col) {
        if (isValid(board, row - 2, col - 1) && board[row - 2][col - 1]) return false;
        if (isValid(board, row - 2, col + 1) && board[row - 2][col + 1]) return false;
        if (isValid(board, row - 1, col - 2) && board[row - 1][col - 2]) return false;
        if (isValid(board, row - 1, col + 2) && board[row - 1][col + 2]) return false;
        return true;
    }

    // Bounds helper to avoid repeating index checks (DRY)
    static boolean isValid(boolean[][] board, int row, int col) {
        return row >= 0 && row < board.length && col >= 0 && col < board.length;
    }

    private static void display(boolean[][] board) {
        for (boolean[] row : board) {
            for (boolean element : row) {
                System.out.print(element ? "K " : "X ");
            }
            System.out.println();
        }
    }
}
```

---

## 04. Problem 3: Sudoku Solver (LeetCode #37 — `SudokuSolver.java`)

**Problem Statement:** Fill an incomplete `9 × 9` grid (using `0` for empty cells) with digits `1..9` such that no digit repeats in:
1. Any **row**
2. Any **column**
3. Any **`3 × 3` sub-box**

### Next-Level Trick: Argument-Free `solve(int[][] board)`

Notice we saw two ways to pass positions earlier:
- **N-Queens:** passed `(board, row)` and looped `col`.
- **N-Knights:** passed `(board, row, col, knights)`.
- **Sudoku Solver:** passes **only `board`**! Every recursive call simply scans `board` for the **first cell still equal to `0`**. If none exist (`emptyLeft == true`), the entire Sudoku is solved (`return true`)!

### Deriving the `3 × 3` Sub-Box Start Formula

![Sudoku 3x3 Sub-Box Start Formula](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.11_sudoku-subbox-formula.svg)

![Sudoku Solver Recursive Backtrack Flow](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.11_sudoku-backtrack-flow.svg)

Given any cell `(row, col)` in an `N × N` grid (where `sqrt = (int) Math.sqrt(board.length) = 3`), how do we jump to the top-left corner `(rowStart, colStart)` of its enclosing `3 × 3` box?

:::formula{title="Enclosing Box Top-Left Formula"}
- **`rowStart = row - row % sqrt`**
- **`colStart = col - col % sqrt`**

Subtracting `index % 3` strips off the offset inside the current block!
- For **`(7, 4)`**: `rowStart = 7 - (7 % 3) = 7 - 1 = 6`, `colStart = 4 - (4 % 3) = 4 - 1 = 3` → box starts at **`(6, 3)`** and spans rows `6..8`, cols `3..5`.
- For **`(6, 8)`**: `rowStart = 6 - (6 % 3) = 6`, `colStart = 8 - (8 % 3) = 8 - 2 = 6` → box starts at **`(6, 6)`**!
:::

### Complete Java Code (`SudokuSolver.java`)

```java
public class SudokuSolver {
    public static void main(String[] args) {
        int[][] board = new int[][]{
            {3, 0, 6, 5, 0, 8, 4, 0, 0},
            {5, 2, 0, 0, 0, 0, 0, 0, 0},
            {0, 8, 7, 0, 0, 0, 0, 3, 1},
            {0, 0, 3, 0, 1, 0, 0, 8, 0},
            {9, 0, 0, 8, 6, 3, 0, 0, 5},
            {0, 5, 0, 0, 9, 0, 6, 0, 0},
            {1, 3, 0, 0, 0, 0, 2, 5, 0},
            {0, 0, 0, 0, 0, 0, 0, 7, 4},
            {0, 0, 5, 2, 0, 6, 3, 0, 0}
        };

        if (solve(board)) {
            display(board);
        } else {
            System.out.println("Cannot solve");
        }
    }

    static boolean solve(int[][] board) {
        int n = board.length;
        int row = -1;
        int col = -1;
        boolean emptyLeft = true;

        // Replacing (r, c) arguments by finding the first empty cell (0)
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (board[i][j] == 0) {
                    row = i;
                    col = j;
                    emptyLeft = false;
                    break;
                }
            }
            if (!emptyLeft) {
                break;
            }
        }

        if (emptyLeft) {
            return true; // Sudoku is completely solved!
        }

        // Backtrack: try digits 1..9 in this empty cell
        for (int number = 1; number <= n; number++) {
            if (isSafe(board, row, col, number)) {
                board[row][col] = number;
                if (solve(board)) {
                    return true; // Found valid solution — stop searching!
                } else {
                    board[row][col] = 0; // Undo and try next digit
                }
            }
        }
        return false; // No digit worked → trigger backtracking in caller
    }

    static boolean isSafe(int[][] board, int row, int col, int num) {
        // 1. Check the row
        for (int i = 0; i < board.length; i++) {
            if (board[row][i] == num) {
                return false;
            }
        }

        // 2. Check the column
        for (int[] nums : board) {
            if (nums[col] == num) {
                return false;
            }
        }

        // 3. Check the enclosing 3x3 sub-box
        int sqrt = (int) Math.sqrt(board.length);
        int rowStart = row - row % sqrt;
        int colStart = col - col % sqrt;

        for (int r = rowStart; r < rowStart + sqrt; r++) {
            for (int c = colStart; c < colStart + sqrt; c++) {
                if (board[r][c] == num) {
                    return false;
                }
            }
        }
        return true;
    }

    private static void display(int[][] board) {
        for (int[] row : board) {
            for (int num : row) {
                System.out.print(num + " ");
            }
            System.out.println();
        }
    }
}
```

:::callout{type="tip" title="Adapting for LeetCode #37 (`char[][] board`)"}
LeetCode passes a `char[][]` grid with `'.'` for empty cells instead of `int[][]` with `0`. Keep the exact same algorithm—just check `board[i][j] == '.'`, compare `board[row][i] == (char)(number + '0')` inside `isSafe`, set `board[row][col] = (char)(number + '0')`, and reset to `'.'` on backtrack!
:::

**Complexity of Sudoku Solver:** On an `N × N` (`9 × 9`) board, there are up to `N^2` cells and up to `9` candidates per cell, giving a worst-case bound of **`O(9^(N^2))` Time** (vastly pruned in real puzzles by `isSafe`) and **`O(N^2)` Space** for the Call Stack.

---

## 05. Check Your Understanding & Module Wrap-Up

:::solution{title="Question 1: Why does `NQueens.isSafe()` check `0 .. row - 1` instead of scanning the entire column `0 .. board.length - 1`?"}
Because `queens(board, row)` fills the board strictly row by row from `0` down to `row - 1`. At the moment we evaluate `(row, col)`, rows `row + 1 .. N - 1` are guaranteed to contain only `false`—so scanning downward would be wasted work!
:::

:::solution{title="Question 2: In `NKnights`, why can't we use the same row-by-row `for` loop (`knight(board, row + 1)`) that N-Queens uses?"}
Because in N-Queens, two queens on the same row **always** attack each other, guaranteeing at most 1 queen per row. Two knights on the same row (`(0, 0)` and `(0, 1)`, for instance!) **do NOT attack each other**—so multiple knights can share a row, meaning each cell `(row, col)` needs its own place/skip decision!
:::

:::solution{title="Question 3: In `SudokuSolver.solve()`, why must we keep `board[row][col] = 0;` inside the `else` branch (rather than unconditionally after `solve(board)`)?"}
Unlike N-Queens (which prints *all* solutions and resets every board state to find the next one), Sudoku stops as soon as **`solve(board)` returns `true`**. If we erased `board[row][col] = 0` unconditionally even after `solve(board)` returned `true`, calling `display(board)` in `main()` would print an empty `0` board! Keeping `board[row][col] = 0;` strictly inside the failure (`else`) branch preserves the solved grid intact.
:::

**Module 1 Complete — What Comes Next:** You have now mastered the entire **Core Recursion & Backtracking** foundation (`1.1` through `1.11`): Call Stack frames, Recurrence Relations, Helper patterns, Array/String `p / up` recursion, Merge Sort & Quick Sort, Subsets & Permutations, Interview problems, Maze paths, and **N-Queens / N-Knights / Sudoku Solver**. From here onward, recursion powers every major topic ahead—**Trees, Binary Search Trees, Heaps, Graphs, and Dynamic Programming**!

---

## 06. Practice Action Plan

- [ ] Run **`NQueens.java`** in your IDE debugger for `n = 4` and watch the exact moment row `2` fails all columns and **backtracks** to move row `1`'s queen.
- [ ] Add a `return` count version to **`NKnights.java`** (`static int knightCount(...)`) and compare placement counts for `n = 3, k = 3` and `n = 4, k = 4`.
- [ ] Adapt **`SudokuSolver.java`** to accept `char[][] board` and pass **LeetCode #37 (Sudoku Solver)**!
