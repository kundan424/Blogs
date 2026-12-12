---
title: "Word Ladder (Google Phone Screen — Shortest Transformation via Level-Order BFS)"
description: "Why LeetCode #127 ('Hard') is actually a clean Level-Order BFS template: model 1-letter word mutations as an implicit tree, probe 'a'..'z' per character slot, prevent cycles with a HashSet, and return the shortest sequence length."
subject: "data-structures-algorithms"
topic: "Word Ladder BFS"
published: true
publishDate: "2026-12-11"
updatedDate: "2026-12-11"
author:
  name: "Kundan"
  role: "Software Engineer"
  handle: "@kundan"
tags: ["dsa", "bfs", "hashmap", "strings", "interview-questions", "java"]
blueprint: "deep-dive"
learningPath:
  slug: "data-structures-algorithms"
  name: "Data Structures & Algorithms"
  module: "dsa-mod-03"
  moduleName: "Trees"
  lesson: "3.7"
---

**Word Ladder (`LeetCode #127`)** is one of the most popular **Google phone-screen** questions and carries a **"Hard"** tag on LeetCode. Just like Vertical Order Traversal in [Lesson 3.6](/notes/vertical-order-traversal-binary-tree), it is not conceptually hard — once you recognize that transforming one word into another **one letter at a time** is simply **Level-Order BFS**, the entire solution falls out of our standard BFS template.

---

## 01. Problem Statement & Core Rules

You are given:
- A starting word `beginWord`
- A target word `endWord`
- A dictionary `wordList`

Your goal is to return the **number of words in the shortest transformation sequence** from `beginWord` to `endWord` (or `0` if no valid sequence exists), subject to three rules:
1. Every adjacent pair of words differs by **exactly one letter**.
2. Every intermediate word (and `endWord` itself) must exist in `wordList`.
3. `beginWord` does not need to be in `wordList`.

### Classic Example

```text
beginWord = "hit"
endWord   = "cog"
wordList  = ["hot", "dot", "dog", "lot", "log", "cog"]
```

One shortest transformation is:

```text
"hit" → "hot" → "dot" → "dog" → "cog"
```

Count the words in the sequence: **`5`**.

---

## 02. The Intuition: Why BFS Guarantees the Shortest Path

Think of `beginWord` (`"hit"`) as the **root** of an implicit tree:
- **Level 1 (`length = 1`):** `"hit"`
- **Level 2 (`length = 2`):** all dictionary words 1 letter away from `"hit"` → `"hot"`
- **Level 3 (`length = 3`):** all unvisited dictionary words 1 letter away from `"hot"` → `"dot"`, `"lot"`
- **Level 4 (`length = 4`):** `"dog"` (from `"dot"`), `"log"` (from `"lot"`)
- **Level 5 (`length = 5`):** `"cog"` (from `"dog"`) — **match!**

Because **Breadth-First Search (BFS)** explores every 1-step transformation before any 2-step transformation, and every 2-step transformation before any 3-step transformation, the **very first time** we generate `endWord`, we are guaranteed to have found the **shortest possible sequence** (`length + 1`).

![Word Ladder as Level-Order BFS](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.7_word-ladder-bfs-levels.svg)

---

## 03. Generating Neighbors: The 26-Character Mutation Probe

When we poll `current` (e.g., `"hit"`) from the queue, how do we find all dictionary words that differ by 1 letter?

Instead of comparing `current` against every word in `wordList`, loop over each character index `j` (`0` to `current.length() - 1`) and try all **26 lowercase letters** `'a'..'z'`:

1. Copy `current` into a mutable `char[] temp = current.toCharArray()`.
2. Replace `temp[j]` with `ch` (`'a'` through `'z'`).
3. Build `String newWord = new String(temp)`.
4. Check:
   - If `newWord.equals(endWord)` → return `length + 1` immediately!
   - Otherwise, if `wordSet.contains(newWord)` and `!visited.contains(newWord)`, add `newWord` to both `queue` and `visited`.

![26-Character Mutation Probe](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.7_26-char-mutation-lookup.svg)

> **Important Performance Detail:** Converting `wordList` (`List<String>`) into a `HashSet<String> wordSet` upfront is critical! Calling `wordList.contains(newWord)` directly scans the list in `O(N)` per probe (`O(N² · M)` total), whereas `wordSet.contains(newWord)` is `O(1)` average (`O(N · M²)` total).

---

## 04. Step-by-Step Dry Run & Preventing Cycles

Why do we need a `visited` `HashSet` (or to remove matched words from `wordSet`)?
Because `"hit" → "hot"` could otherwise mutate `'o'` back to `'i'` or bounce between `"dot" ↔ "lot"` forever! Marking each word as `visited` the moment it is enqueued guarantees every dictionary word is processed **at most once**.

Walk through `[hit → cog]`:
1. **Quick guard:** Is `"cog"` in `wordSet`? Yes. Enqueue `"hit"`, `length = 0`.
2. **`length = 1` (`size = 1`):** Poll `"hit"`. Mutating `j = 1` to `'o'` finds `"hot"`. Enqueue `"hot"`, mark `"hot"` visited.
3. **`length = 2` (`size = 1`):** Poll `"hot"`. Mutating `j = 0` finds `"dot"` and `"lot"`. Enqueue both, mark both visited.
4. **`length = 3` (`size = 2`):**
   - Poll `"dot"` → finds `"dog"`, enqueues `"dog"`.
   - Poll `"lot"` → finds `"log"`, enqueues `"log"`.
5. **`length = 4` (`size = 2`):**
   - Poll `"dog"` → mutating `j = 0` to `'c'` produces `"cog"`, which equals `endWord`!
   - Immediately return `length + 1` = **`5`**.

![BFS Queue and Visited Set Dry Run](/images/content/data-structures-algorithms/trees/data-structures-algorithms_trees_mod-03_lesson-3.7_bfs-queue-visited-dryrun.svg)

---

## 05. Complete Java Implementation (`WordLadder.java`)

```java
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;
import java.util.Set;

public class WordLadder {

    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        // Store dictionary in a HashSet for O(1) lookups
        Set<String> wordSet = new HashSet<>(wordList);

        // If endWord is not in the dictionary, no valid transformation exists
        if (!wordSet.contains(endWord)) {
            return 0;
        }

        Set<String> visited = new HashSet<>();
        Queue<String> queue = new LinkedList<>();
        queue.offer(beginWord);
        visited.add(beginWord);

        int length = 0;

        while (!queue.isEmpty()) {
            int size = queue.size();
            length++;

            for (int i = 0; i < size; i++) {
                String current = queue.poll();

                for (int j = 0; j < current.length(); j++) {
                    char[] temp = current.toCharArray();

                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        temp[j] = ch;
                        String newWord = new String(temp);

                        if (newWord.equals(endWord)) {
                            return length + 1;
                        }

                        if (wordSet.contains(newWord) && !visited.contains(newWord)) {
                            queue.offer(newWord);
                            visited.add(newWord);
                        }
                    }
                }
            }
        }

        return 0;
    }
}
```

### Complexity Analysis

Let `N` = number of words in `wordList`, and `M` = length of each word:

- **Time Complexity:**
  - **With `HashSet<String> wordSet`:** Each of the at most `N` words is polled once. For each word, we test `26 × M` mutations, each building a length-`M` string and hashing it (`O(M)`). Total: **`O(N · M²)`** (since `26` is a constant).
  - *(Without `HashSet`, calling `List.contains()` adds an extra `O(N)` factor → `O(N² · M)`.)*
- **Space Complexity: `O(N · M)`** (or `O(N)` words) for `wordSet`, `visited`, and the BFS `queue`.

---

## 06. Check Your Understanding

1. **Why can we return `length + 1` the instant `newWord.equals(endWord)` instead of waiting for `endWord` to be polled from the queue?**

:::solution{title="Click to reveal answer"}
At the moment we poll `current`, `length` already equals the number of words in the path up to and including `current`. Since `newWord` (`endWord`) is 1 step beyond `current`, its sequence length is `length + 1`. Because BFS explores strictly by increasing distance, no shorter path to `endWord` can exist.
:::

2. **Why is checking `if (!wordSet.contains(endWord)) return 0;` at the start important?**

:::solution{title="Click to reveal answer"}
Even if `beginWord` is one letter away from `endWord`, the problem requires `endWord` to be in `wordList`. Returning `0` upfront handles this edge case in `O(1)` time without running BFS at all.
:::

3. **What happens if you call `wordList.contains(newWord)` directly on the input `List<String>` instead of copying `wordList` into a `HashSet<String>`?**

:::solution{title="Click to reveal answer"}
`List.contains()` performs a linear `O(N)` scan on every single one of the `26 × M` character probes, degrading total time complexity from `O(N · M²)` to `O(N² · M)` and causing Time Limit Exceeded (TLE) on large LeetCode dictionaries.
:::

---

## 07. Practice Action Plan

1. **Solve [`LeetCode #127 — Word Ladder`](https://leetcode.com/problems/word-ladder/)** using the `HashSet` + BFS template above.
2. **Optimize further (Optional Follow-up):** Try **Bidirectional BFS** (expanding from both `beginWord` and `endWord`, always expanding the smaller frontier) — a favorite Google follow-up to cut the search space dramatically.
3. **Move to [`LeetCode #126 — Word Ladder II`](https://leetcode.com/problems/word-ladder-ii/)** once comfortable, which asks for *all* shortest transformation sequences using BFS + parent map + DFS backtracking.
