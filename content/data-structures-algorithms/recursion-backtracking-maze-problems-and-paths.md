---
title: "Backtracking Introduction: Maze Problems, Obstacles & All-Direction Paths"
slug: "recursion-backtracking-maze-problems-and-paths"
subject: "data-structures-algorithms"
abstract: "Build true intuition for Backtracking from first principles using Google, Amazon, and Meta Maze problems—starting from pure-recursion path counting, Down/Right/Diagonal path generation, and River obstacle pruning, then exposing why 4-direction traversal requires marking visited cells and restoring shared Heap arrays as stack frames unwind."
tags:
  - dsa
  - recursion
  - backtracking
  - maze
  - matrix
  - java
published: true
publishDate: "2026-12-09"
updatedDate: "2026-12-09"
readTime: "28m read"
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
  lesson: "1.10"
---

## 01. Pure Recursion vs. Backtracking: Seeing the Difference First

Most tutorials treat every Maze question as "Backtracking." That blurs the single most important distinction in recursion:

- When you can only move **Down** and **Right** (or **Diagonally**), your coordinates move strictly toward the goal. You can never step onto a cell you already visited, and you never mutate the grid—so **counting paths, printing paths, and avoiding static obstacles are still 100% pure `p / up` recursion** from [Lesson 1.7](/notes/recursion-strings-subsets-and-subsequences) and [Lesson 1.8](/notes/recursion-permutations-variable-calls-and-counting).
- **Backtracking** begins the moment choices mutate shared state (such as marking a cell visited in a **4-direction maze** so you don't walk in infinite circles), requiring you to **undo that mutation when returning up the Call Stack**.

Let's walk through all five Maze progression levels step by step.

---

## 02. Counting Paths & Printing Routes (Right, Down, Diagonal)

### Level 1: Counting Paths in a Grid (`count`)

Suppose you stand at `(3, 3)` (top-left of a `3 × 3` grid, counting down toward `(1, 1)` at the bottom-right) and can only step **Down (`r - 1`)** or **Right (`c - 1`)**. How many distinct paths reach `(1, 1)`?

Look at the borders of the grid:
- If you reach the **last row (`r == 1`)**, you can no longer move Down—there is **only 1 path** left (go straight Right to `(1, 1)`).
- If you reach the **last column (`c == 1`)**, you can no longer move Right—there is **only 1 path** left (go straight Down to `(1, 1)`).
- Anywhere else, total ways from `(r, c)` = `count(r - 1, c) + count(r, c - 1)`.

```java
static int count(int r, int c) {
    if (r == 1 || c == 1) {
        return 1;
    }
    int left = count(r - 1, c);  // Move Down
    int right = count(r, c - 1); // Move Right
    return left + right;
}
```

For `count(3, 3)`, the result is **`6`**. Notice also that `(2, 2)` is evaluated twice—just like `dice` in [Lesson 1.9](/notes/recursion-phone-keypad-and-dice-combinations), those overlapping subproblems are what **Dynamic Programming** will later memoize!

### Level 2: Printing & Returning Every Path (`path` & `pathRet`)

If we need the actual move sequences (e.g., `"DDRR"`, `"DRDR"`, ...), returning early at `r == 1 || c == 1` wouldn't give us the remaining `'R'`s or `'D'`s! So the base case tightens to **`r == 1 && c == 1`**, while `if (r > 1)` and `if (c > 1)` guard each direction.

Using the `p` (Processed path string so far) and `(r, c)` (remaining grid position) pattern:

```java
static void path(String p, int r, int c) {
    if (r == 1 && c == 1) {
        System.out.println(p);
        return;
    }
    if (r > 1) {
        path(p + 'D', r - 1, c);
    }
    if (c > 1) {
        path(p + 'R', r, c - 1);
    }
}

static ArrayList<String> pathRet(String p, int r, int c) {
    if (r == 1 && c == 1) {
        ArrayList<String> list = new ArrayList<>();
        list.add(p);
        return list;
    }
    ArrayList<String> list = new ArrayList<>();
    if (r > 1) {
        list.addAll(pathRet(p + 'D', r - 1, c));
    }
    if (c > 1) {
        list.addAll(pathRet(p + 'R', r, c - 1));
    }
    return list;
}
```

For `pathRet("", 3, 3)`, this merges and returns `[DDRR, DRDR, DRRD, RDDR, RDRD, RRDD]`.

### Level 3: Allowing Diagonal Moves (`pathRetDiagonal`)

Now suppose you can also move **Diagonally** (`r - 1, c - 1`) whenever `r > 1 && c > 1`. Using `'D'` for Diagonal, `'V'` for Vertical (Down), and `'H'` for Horizontal (Right) keeps every character unambiguous:

```java
static ArrayList<String> pathRetDiagonal(String p, int r, int c) {
    if (r == 1 && c == 1) {
        ArrayList<String> list = new ArrayList<>();
        list.add(p);
        return list;
    }
    ArrayList<String> list = new ArrayList<>();
    if (r > 1 && c > 1) {
        list.addAll(pathRetDiagonal(p + 'D', r - 1, c - 1));
    }
    if (r > 1) {
        list.addAll(pathRetDiagonal(p + 'V', r - 1, c));
    }
    if (c > 1) {
        list.addAll(pathRetDiagonal(p + 'H', r, c - 1));
    }
    return list;
}
```

For a `3 × 3` grid, unlocking diagonal moves increases the total routes from `6` to **`13`**.

---

## 03. Level 4: Maze with River Obstacles (`pathRestrictions`)

Now suppose certain cells contain a river/obstacle (`false` in a `boolean[][] maze` where `true` means open), and we use standard `0`-indexed coordinates starting at `(0, 0)` to reach `(maze.length - 1, maze[0].length - 1)`:

![Maze Path Counting: count(3, 3)](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.10_maze-count-paths.svg)

![Maze with River Obstacles: pathRestrictions](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.10_maze-river-obstacles.svg)

Whenever a call lands on a blocked cell (`!maze[r][c]`), simply **stop that recursive branch and `return`**:

```java
static void pathRestrictions(String p, boolean[][] maze, int r, int c) {
    if (r == maze.length - 1 && c == maze[0].length - 1) {
        System.out.println(p);
        return;
    }

    if (!maze[r][c]) {
        return; // River/obstacle reached — prune this branch!
    }

    if (r < maze.length - 1) {
        pathRestrictions(p + 'D', maze, r + 1, c);
    }
    if (c < maze[0].length - 1) {
        pathRestrictions(p + 'R', maze, r, c + 1);
    }
}
```

On a `3 × 3` board with center `(1, 1) = false`:

```java
boolean[][] board = {
    {true, true, true},
    {true, false, true},
    {true, true, true}
};
pathRestrictions("", board, 0, 0);
// Output:
// DDRR
// RRDD
```

:::callout{type="note" title="Check Base Case Order"}
Here the goal `(2, 2)` is open (`true`), so checking `(r == maze.length - 1 && c == maze[0].length - 1)` first works cleanly. If the destination itself could ever be blocked (`false`), place `if (!maze[r][c]) return;` **before** the goal check!
:::

---

## 04. Level 5: Unlocking All 4 Directions — Why Backtracking Exists

Now consider the **real interview leap**: you can move **Down (`D`)**, **Right (`R`)**, **Up (`U`, when `r > 0`)**, and **Left (`L`, when `c > 0`)**. Look at what breaks in two naive attempts before we arrive at Backtracking:

![Backtracking State Mark and Restore Mechanics](/images/content/data-structures-algorithms/recursion/data-structures-algorithms_recursion_mod-01_lesson-1.10_backtracking-mark-restore.svg)

1. **Attempt 1 — No visited tracking:** From `(0, 0)`, go Down to `(1, 0)`, then Up back to `(0, 0)`, then Down to `(1, 0)` forever → **`StackOverflowError`**. You must never step onto a cell already inside your current path.
2. **Attempt 2 — Set `maze[r][c] = false` on entry, never restore it:** Loops stop! **But a subtle Heap bug ruins sibling branches:** remember from [Lesson 1.3](/notes/recursion-with-arrays-arraylist-and-rotated-binary-search) that `boolean[][] maze` is an object reference pointing to a **single array on the Heap**. Once Path 1 (`DDRR`) marks `(1, 0)`, `(2, 0)`, and `(2, 1)` as `false`, those cells remain `false` after Path 1 returns! Every later branch trying to pass through `(2, 1)` sees it permanently blocked and misses valid routes.

### The Backtracking Rule: Record on Entry, Restore on Exit

Think carefully about what `maze[r][c] = false` actually means: *"This cell belongs to my **current** active path."*

When a recursive call reaches the end of its body and is about to **pop off the Call Stack** (`return`), that frame's participation in the current path is finished—so we **undo the change** (`maze[r][c] = true`) right before returning!

:::formula{title="The Backtracking Mantra"}
1. **Mark state (going down recursion):** `maze[r][c] = false;`
2. **Explore all recursive choices:** `D`, `R`, `U`, `L`
3. **Revert state (coming back up / unwinding):** `maze[r][c] = true;`
:::

```java
static void allPath(String p, boolean[][] maze, int r, int c) {
    if (r == maze.length - 1 && c == maze[0].length - 1) {
        System.out.println(p);
        return;
    }

    if (!maze[r][c]) {
        return;
    }

    // I am considering this cell in my current path
    maze[r][c] = false;

    if (r < maze.length - 1) {
        allPath(p + 'D', maze, r + 1, c);
    }
    if (c < maze[0].length - 1) {
        allPath(p + 'R', maze, r, c + 1);
    }
    if (r > 0) {
        allPath(p + 'U', maze, r - 1, c);
    }
    if (c > 0) {
        allPath(p + 'L', maze, r, c - 1);
    }

    // This line runs just before the function returns from the Call Stack.
    // Undo all changes made by this frame so other paths can use (r, c)!
    maze[r][c] = true;
}
```

---

## 05. Bonus Variant: Printing Every Path as a Numbered Matrix (`allPathPrint`)

What if the interviewer asks you to also print the step-by-step path grid (`1, 2, 3, ...`) for every valid route?

Just pass two extra parameters:
- **`int[][] path`** — a matrix the same size as `maze` (shared on the **Heap**, so we must reset `path[r][c] = 0;` alongside `maze[r][c] = true;` when backtracking!).
- **`int step`** — the current step number starting at `1` (a primitive passed by value on the **Stack**, so every frame keeps its own `step` automatically!).

```java
import java.util.Arrays;

public class AllPaths {
    public static void main(String[] args) {
        boolean[][] board = {
            {true, true, true},
            {true, true, true},
            {true, true, true}
        };
        int[][] path = new int[board.length][board[0].length];
        allPathPrint("", board, 0, 0, path, 1);
    }

    static void allPathPrint(String p, boolean[][] maze, int r, int c, int[][] path, int step) {
        if (r == maze.length - 1 && c == maze[0].length - 1) {
            path[r][c] = step; // Destination cell is also part of the path!
            for (int[] arr : path) {
                System.out.println(Arrays.toString(arr));
            }
            System.out.println(p);
            System.out.println();
            return;
        }

        if (!maze[r][c]) {
            return;
        }

        // Mark visited & record step number
        maze[r][c] = false;
        path[r][c] = step;

        if (r < maze.length - 1) {
            allPathPrint(p + 'D', maze, r + 1, c, path, step + 1);
        }
        if (c < maze[0].length - 1) {
            allPathPrint(p + 'R', maze, r, c + 1, path, step + 1);
        }
        if (r > 0) {
            allPathPrint(p + 'U', maze, r - 1, c, path, step + 1);
        }
        if (c > 0) {
            allPathPrint(p + 'L', maze, r, c - 1, path, step + 1);
        }

        // Backtrack: restore both shared Heap matrices before leaving this frame
        maze[r][c] = true;
        path[r][c] = 0;
    }
}
```

:::callout{type="tip" title="Watch the Destination Step Detail!"}
Notice `path[r][c] = step;` inside the base case! Because the base case returns immediately before reaching `path[r][c] = 0;` at the bottom, we write the final step (`5`, `7`, etc.) so the printed grid shows the destination cell accurately—and then the very next frame's `DRURDD` or backtracking reset cleans up earlier steps cleanly. (Even cleaner: setting `path[r][c] = 0;` right after printing in the base case keeps the final cell `0` between prints too, though subsequent calls only overwrite or backtrack `path[r][c]` if they reach `(2, 2)`—where the base case sets `path[2][2] = step` again anyway!)
:::

---

## 06. Check Your Understanding & What Comes Next

:::solution{title="Question 1: Why does `count(r, c)` use `r == 1 || c == 1` as its base case, whereas `path(p, r, c)` must use `r == 1 && c == 1`?"}
When **counting** paths with only Down and Right moves, hitting the bottom row (`r == 1`) or rightmost column (`c == 1`) leaves **only 1 straight-line path** to `(1, 1)`, so we immediately know the count is `1`. When **printing** the actual path string `p`, stopping early at `r == 1` would omit all the remaining `'R'` steps needed to reach `(1, 1)`—so recursion must continue until `r == 1 && c == 1`.
:::

:::solution{title="Question 2: In `allPathPrint`, why do we revert `path[r][c] = 0` when backtracking, yet we NEVER have to subtract `1` from `step` or pop a character from `p`?"}
Because `path` (and `maze`) are arrays stored on the **Heap**—every stack frame edits the *exact same* matrix objects via reference variables. By contrast, `int step` is a primitive and `String p` is immutable in Java: passing `step + 1` or `p + 'D'` creates new frame-local values on the **Call Stack**, leaving the caller's `step` and `p` untouched automatically when the child returns!
:::

:::solution{title="Question 3: Suppose `board` has size `R × C` and allows all 4 directions (`D, R, U, L`). Roughly how fast does the number of paths grow?"}
Exponentially! In the worst case (an open grid), every cell has up to `3` unvisited neighbors (excluding the direction you entered from), giving a branching upper bound around `O(3^(R·C))` with maximum Call Stack depth **`O(R · C)`** (visiting every cell once before hitting the goal or dead ends). Because the search space is exponential, interviewers often inspect how you keep state updates & restorations `O(1)` per move.
:::

**What Comes Next:** Now that you have seen the core Backtracking template (**mark choice → recurse → restore state on unwind**) on Maze paths, we scale this exact idea in the module finale—[Lesson 1.11: N-Queens, N-Knights & Sudoku Solver](/notes/recursion-backtracking-nqueens-nknights-sudoku)!

---

## 07. Practice Action Plan Before the Next Lesson

- [ ] Trace **`allPath("", board, 0, 0)`** on a `2 × 2` grid by hand, explicitly drawing `maze[][]` turning `false` down the Call Stack and flipping back to `true` as frames pop.
- [ ] Modify **`allPath`** to return an **`ArrayList<String>`** of all valid 4-direction paths on a `3 × 3` grid (`12` total paths) using `list.addAll(...)`.
- [ ] Run **`allPathPrint`** with an obstacle at `(1, 1) = false` and verify all 4-direction routes navigate cleanly around the blocked cell without leaving stale step numbers in `path[][]`.
