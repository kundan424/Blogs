---
title: "Git Architecture & Production Workflows: Under the Hood, DAG & Branching"
slug: git-architecture-advanced-workflows-branching-merging-rebase
subject: backend-distributed-systems
abstract: An interactive, tutor-led deep dive into how Git actually works under the hood. Demystify Blobs, Trees, Commits, snapshots vs. diffs, the Three Trees, branching, fast-forward vs. 3-way merges, rebasing, git push -u, and emergency reflog recovery—without memorizing magic commands.
tags:
  - git
  - version-control
  - devops
  - backend
  - software-engineering
published: true
publishDate: Nov 12, 2026
updatedDate: Dec 05, 2026
readTime: 26m read
author:
  name: Kundan
  role: Software Engineer
  handle: '@kundan'
blueprint: deep-dive
---

In Lesson 1.1, we learned how Maven packages your code cleanly with `pom.xml`. Now suppose you and three teammates are editing `pom.xml` and Java services at the same time. If someone says *"my branch has a detached `HEAD`"*, or Git throws merge conflicts across forty files, it is easy to panic and start copying project folders to `backup-final-v2/`.

Why do so many developers find Git scary? Because most tutorials teach Git **backwards**—handing you a cheat sheet of commands (`add`, `commit`, `push`, `rebase`) to memorize like magic spells. Everything works fine until one unusual error breaks the spell.

Here is the truth: **Git is actually simple once you look inside `.git/` first.** At its core, Git is just a key-value object store with a graph of snapshots and a few tiny pointer files riding on top. Let's open the hood together—once you see *what Git physically stores*, commands like `git rebase`, `git push -u`, and `git reflog` become completely obvious.

---

## 01. Why Git Was Built This Way (The 2005 Problem)

Before opening `.git/`, ask yourself: **what annoyed Linus Torvalds so much about older tools like CVS and Subversion (SVN) in 2005?**

When the Linux kernel lost its free BitKeeper license in 2005, older open-source tools had two painful bottlenecks:
1. **Central server dependency:** In CVS and SVN, the full history lived on one remote server. Making a branch meant copying huge folder trees over the network—slow, fragile, and impossible offline on a flight.
2. **Storing line-by-line diffs:** Older tools tracked changes as lists of edits (*"Line 12 added; Line 44 deleted"*). To reconstruct version 400 of a file, the tool had to replay 399 diff patches one by one—brutally slow on large repos.

So Git was designed around three goals:
- **Zero-wait branching & commits** (milliseconds on your local machine).
- **Offline-first distributed copies** (every laptop holds the full project history).
- **Tamper-proof integrity** (every snapshot is checksummed cryptographically—changing one byte five years back breaks every hash after it).

To make all three happen, Git isn't a "diff tracker" at all—**Git is a content-addressable filesystem.**

---

## 02. Under the Hood: `.git/objects/` as a Key-Value Store

Run `ls -la .git/` inside any repository on your laptop and look at what makes Git tick:

```text
.git/
├── HEAD         <-- Says which branch/commit you have checked out right now
├── config       <-- Repo settings & remote URLs (like origin)
├── index        <-- The Staging Area binary cache
├── objects/     <-- The heart of Git: all compressed file/dir/commit data
└── refs/        <-- Branch pointers (heads/) & bookmarks of remote branches (remotes/)
```

Look closely inside **`.git/objects/`**—it is literally a tiny key-value database:
- **Key:** A 40-character hexadecimal SHA hash calculated directly from the data (`Hash = SHA-1("blob " + byte_count + "\0" + raw_content)`).
- **Value:** The zlib-compressed content.

Git uses the **first 2 characters** of that hash as a subfolder name and the **remaining 38 characters** as the filename:

```text
.git/objects/
├── 4b/
│   └── 825dc642cb6eb9a060e54bf8d69288fbee4904
├── 8a/
│   └── 1f2c4...
```

Why split off the first 2 characters into folders? Because filesystems slow down when one directory holds hundreds of thousands of files—splitting by two hex digits fans objects across $16^2 = 256$ folders automatically. And because every key is hashed from the exact bytes inside:
1. **Duplicate files are stored once:** Five copies of the same PNG or boilerplate file share **one** object on disk.
2. **History cannot be silently altered:** Change one comma in an old file and its hash changes completely.

---

## 03. The Only 4 Object Types in Git

Inside `.git/objects/`, Git stores everything using just four simple building blocks:
1. **Blob** (file bytes)
2. **Tree** (directory listing)
3. **Commit** (timestamped snapshot + parent link)
4. **Annotated Tag** (fixed release label like `v1.0.0`)

```text
   ┌─────────────────────────────────────────────────────────────┐
   │                     COMMIT OBJECT                           │
   │  tree: d8329f...                                            │
   │  parent: 5a1b0c...                                          │
   │  author: Kundan <kundan@example.com> 1700000000 +0000       │
   │  message: feat: add order processing service                │
   └──────────────────────────────┬──────────────────────────────┘
                                  │ points to root tree
                                  ▼
   ┌─────────────────────────────────────────────────────────────┐
   │                       TREE OBJECT                           │
   │  040000 tree 8a1f2c...   src/                               │
   │  100644 blob 4b825d...   pom.xml                            │
   │  100644 blob c39e01...   README.md                          │
   └───────────────┬─────────────────────────────────────────────┘
                   │ points to subtree
                   ▼
   ┌─────────────────────────────────────────────────────────────┐
   │                       TREE OBJECT (src/)                    │
   │  100644 blob e712a8...   OrderService.java                  │
   │  100644 blob 9f03b2...   PaymentGateway.java                │
   └───────────────┬─────────────────────────────────────────────┘
                   │ points to raw content
                   ▼
   ┌─────────────────────────────────────────────────────────────┐
   │                       BLOB OBJECT                           │
   │  public class OrderService {                                │
   │      public void process(Order order) { ... }               │
   │  }                                                          │
   └─────────────────────────────────────────────────────────────┘
```

Notice a subtle twist between Blobs and Trees:
- **Blob:** Holds **only raw file bytes**—no filename (`OrderService.java`), no folder path, no permissions. If `a.txt` and `b.txt` both contain `"hello"`, Git stores one shared Blob!
- **Tree:** Holds the **directory map**—file modes (`100644` file vs `040000` folder), object type, SHA hash, and human-readable names (`pom.xml`, `src/`). Trees point to Blobs or nested Trees (forming a Merkle Tree).
- **Commit:** Ties a root Tree SHA to its **parent commit(s)** (0 parents on the first commit, 1 parent normally, 2 parents on a merge commit), author/timestamps, and message.
- **Annotated Tag:** A permanent pointer pinned to one commit (like `v1.0.0`) that never moves as you keep committing.

---

## 04. Snapshots, Not Diffs (And Why `.git` Doesn't Explode in Size)

Unlike SVN, **Git saves a full snapshot of your whole repository on every commit**, not a diff patch.

*"Wait,"* you might ask, *"if every commit saves a full snapshot of all 500 files, won't `.git/` swell to hundreds of gigabytes?"*

Look at what happens when you edit just **one** file (`OrderService.java`) and leave `pom.xml` and `README.md` untouched:

```text
Commit #1 (Initial)                Commit #2 (Edited OrderService.java)
┌──────────────────────┐           ┌──────────────────────┐
│ Root Tree            │           │ Root Tree (NEW)      │
│  ├── pom.xml   (Blob A) ───────────► pom.xml   (Blob A) │ [REUSED!]
│  ├── README.md (Blob B) ───────────► README.md (Blob B) │ [REUSED!]
│  └── src/      (Tree 1)  │       │  └── src/    (Tree 2)│ [NEW TREE]
│       └── OrderService   │       │       └── OrderService
│           (Blob C)   │           │           (Blob D)   │ [NEW BLOB]
└──────────────────────┘           └──────────────────────┘
```

Because `pom.xml` and `README.md` didn't change, their SHA hashes didn't change—so Commit #2's new Root Tree simply **reuses the existing pointers** to `Blob A` and `Blob B` for zero extra storage! And switching back to Commit #1 is instant: Git doesn't replay 500 diffs; it unpacks Commit #1's Tree straight to disk.

:::solution{title="Checkpoint: If two files named v1.txt and v2.txt have identical text, how many Blobs does Git save?"}
Just **one Blob** in `.git/objects/`. Both filenames live inside the **Tree** object and point to the exact same Blob hash!
:::

---

## 05. The Three Trees & Where Your Code Physically Lives

Every time you edit a file, stage it, commit it, and push it, your code moves across **three local areas** (and finally the remote server). Think of it like packing a shipment:

```text
 ┌──────────────────────┐       git add        ┌──────────────────────┐
 │   WORKING DIRECTORY  │ ───────────────────► │   INDEX / STAGING    │
 │  (Loose on your desk)│ ◄─────────────────── │ (Packed shipping box)│
 └──────────────────────┘  git checkout/restore└──────────┬───────────┘
                                                          │ git commit
                                                          ▼
 ┌──────────────────────┐       git push       ┌──────────────────────┐
 │   REMOTE (GitHub)    │ ◄─────────────────── │  LOCAL REPOSITORY    │
 │ (Shared warehouse)   │                      │ (Sealed vault/HEAD)  │
 └──────────────────────┘                      └──────────────────────┘
```

| Stage | Command | Where Code Lives | Can You Lose It? | Who Sees It? |
| :--- | :--- | :--- | :--- | :--- |
| **Working Directory** | Editing in IDE | Only loose files on disk | **Yes** (accidental delete/overwrite) | Only you |
| **Staging (Index)** | `git add` | `.git/index` + compressed Blobs in `.git/objects/` | **Harder** (Blobs already hashed & saved!) | Only you |
| **Committed** | `git commit` | Tree + Commit snapshot inside local DAG | **Nearly impossible** (immutable history) | Only you |
| **Pushed** | `git push` | Uploaded as a binary **Packfile** to GitHub/GitLab | **Backed up remotely** | Team & CI |

Notice what **`git add`** secretly does before you even commit: it compresses the file into a **Blob** inside `.git/objects/` and updates `.git/index`! Then **`git commit`** builds Trees from `.git/index`, wraps them in a Commit object, and slides your current branch pointer forward by one commit. And **`git status`** simply compares Working Directory ↔ Index ↔ `HEAD`.

---

## 06. Branches and `HEAD` (Just 41-Byte Sticker Notes)

Remember how SVN copied entire 500 MB folders just to make a branch? In Git:

> **A branch is literally a 41-byte text file holding one 40-character commit SHA.**

Check it yourself in any repo:

```bash
cat .git/refs/heads/main
# 8198ac3d84a7e4e1a06716fbbcfcf4273d61b369
```

And **`HEAD`** (`.git/HEAD`) simply answers *"Which branch am I standing on right now?"*:

```bash
cat .git/HEAD
# ref: refs/heads/main
```

That is why `HEAD` is called a **symbolic reference**—it points to `main`, and `main` points to your latest commit (`Commit C`). When you run `git switch -c feature-auth` (or legacy `git checkout -b feature-auth`), Git doesn't copy a single source file. It writes one tiny 41-byte text file `feature-auth` with the same commit hash and moves `HEAD` to point at it—taking **0 milliseconds**!

```text
HEAD ──► feature-auth ──┐
                        ▼
         main ────────► Commit C (8198ac3) ──► Commit B ──► Commit A
```

*(Bonus mystery solved: a **"detached `HEAD`"** simply means you checked out a raw commit hash instead of a branch name, so `HEAD` points straight to a commit instead of a branch sticker!)*

---

## 07. Merging: Fast-Forward vs. 3-Way Merge

When `feature-payment` is ready to join `main`, Git checks the commit graph and picks one of two strategies:

### 1. Fast-Forward Merge (Nobody Else Changed `main`)

Suppose you branched `feature-payment` from `Commit C` and made `D` and `E`, while `main` stayed at `C`:

```text
main ────────► Commit C
                 \
feature-payment ──► Commit D ──► Commit E
```

When you switch to `main` and run `git merge feature-payment`, Git sees `main` is a direct ancestor with zero divergence—so it simply **slides the `main` sticker forward to `E`**. No merge commit, zero conflicts!

### 2. 3-Way Merge (History Diverged)

Now suppose someone else (or you) added `Commit F` onto `main` while you built `D` and `E` on `feature-payment`:

```text
                  Commit F (on main)
                 /
Commit C (Base)
                 \
                  Commit D ──► Commit E (on feature-payment)
```

Git cannot slide `main` forward without losing `F`. So it runs a **3-Way Merge** comparing three snapshots:
1. **Common Base (`C`)** where both branches split
2. **Current `main` (`F`)**
3. **Incoming `feature-payment` (`E`)**

If `F` edited `DatabaseConfig.java` and `E` edited `PaymentService.java`, Git blends both cleanly and creates **Merge Commit `M`** with **two parents (`F` and `E`)**. Conflicts pause *only* when both `F` and `E` changed the exact same lines of the same file.

```text
main ──────────────────────────────► Commit M (HEAD)
                                    /        \
                    Commit F ──────┘          └── Commit E ──► Commit D
                       │                                         │
                       └──────────────► Commit C ◄───────────────┘
```

:::callout{type="tip" title="Never push main before merging your feature locally"}
Merge locally first, run `mvn clean test` (or your test suite) on the combined code, fix any integration bugs privately, and *then* run one clean `git push origin main`.
:::

---

## 08. Merge vs. Rebase (History vs. Clean Line)

If `feature` fell behind `main` (`F`), running **`git rebase main`** while standing on `feature` takes a very different path from `merge`:

1. Git temporarily lifts your commits `D` and `E` off `C`.
2. Moves `feature`'s base up to `F` (the tip of `main`).
3. Replays `D` and `E` on top of `F`, creating **brand-new commits `D'` and `E'`** with new SHA hashes!

```text
MERGE (Preserves exact branch history)       REBASE (Linear chronological story)
       ┌── D ── E ──┐
── C ──┴────── F ───┴── M ──►                ── C ── F ── D' ── E' ──►
```

- **`git merge`** never modifies old commit hashes—great for shared history, though large teams get noisy criss-crossing graphs.
- **`git rebase`** rewrites commit hashes (`D'` ≠ `D`) to keep your log clean and linear.

:::callout{type="warning" title="The Golden Rule of Rebase"}
**Never rebase commits you have already pushed to a shared branch (`main`, `develop`).** Because rebase generates new commit hashes, rewriting shared history breaks every teammate's clone! Rebase freely on your own private feature branch; merge on shared branches.
:::

---

## 09. Four Production Emergencies (And Exact Fixes)

When deadlines hit and things break, skip panic and use what you just learned about `.git/`:

### Emergency 1: *"Need to switch branches for a hotfix, but my work is half-done!"*
Running `git switch main` refuses to overwrite uncommitted changes, and you don't want a junk `"wip"` commit. Run:
```bash
git stash        # Saves Working Dir + Index to .git/refs/stash and cleans working tree
git switch main  # Fix hotfix & deploy safely
git switch -     # Jump back to your feature branch
git stash pop    # Restores changes cleanly (use "git stash list" if you saved several)
```

### Emergency 2: *"Just committed, but forgot to add a migration file!"*
Use **`--soft`**, NOT `--hard`! Look at why using our Three Trees model:
- `git reset --hard HEAD~1` moves `HEAD` back **and wipes out your Index + Working Directory** (data loss!).
- `git reset --soft HEAD~1` **only slides the branch pointer back one commit**, leaving every edit staged inside `.git/index`!
```bash
git reset --soft HEAD~1
git add V2__add_users_table.sql
git commit -m "feat: add user registration with migration"
```

### Emergency 3: *"Already pushed a broken commit to `main`! How do I undo it safely?"*
Never `reset` and force-push shared `main`. Run **`git revert`** instead:
```bash
git revert <bad-commit-sha>
```
`git revert` creates a **new forward commit** (`Commit C`) applying the exact inverse of `Commit B`—safe for the whole team with zero rewritten hashes!

### Emergency 4: *"Accidentally ran `git branch -D` on an unmerged branch!"*
Wait—remember branches are just 41-byte sticker notes! Deleting the pointer does **not** delete your commits inside `.git/objects/`. Inspect Git's local `HEAD` history log:
```bash
git reflog
# 8198ac3 (HEAD -> main) HEAD@{0}: checkout: moving from feature-order to main
# 6562075 HEAD@{1}: commit: feat: complete order pipeline logic

git switch -c feature-order 6562075
```
All your commits, trees, and files come right back in five seconds! *(Git keeps unreferenced commits for at least 30–90 days before `git gc` cleans them.)*

:::solution{title="Checkpoint: Why is git revert safe on shared main when git reset --hard isn't?"}
`git reset --hard` rewrites branch history backwards, forcing teammates' local repos out of sync. `git revert` preserves all existing commit hashes and adds a **new** commit that reverses the buggy change forward.
:::

---

## 10. Syncing with Remotes (`fetch` vs. `pull`) & Flags (`git push -u`)

Git tracks remote state using bookmarks under `.git/refs/remotes/origin/main`:
- **`git fetch origin`**: Downloads new commits (`D`, `E`) from GitHub and updates `origin/main`, **without touching your local `main` or Working Directory**. Safe to run anytime (`git log main..origin/main` lets you preview teammates' commits first!).
- **`git pull origin main`**: Literally **`git fetch` + `git merge origin/main`** in one step—downloading and merging immediately.

### What Does `-u` in `git push -u origin main` Actually Do?

`-u` stands for **`--set-upstream`**:
- **Without `-u` (`git push origin main`):** Uploads commits once, then forgets the link. Next time you run `git push`, Git says *"current branch has no upstream branch."*
- **With `-u` (`git push -u origin main`):** Uploads commits **and** writes a tracking link into `.git/config` (`remote = origin`, `merge = refs/heads/main`). After that first push, plain `git push`, `git pull`, and *"Your branch is ahead of origin/main by 2 commits"* work automatically!

### Everyday Production Flags Reference

| Flag | Full Name | Plain Meaning |
| :--- | :--- | :--- |
| **`-u`** | `--set-upstream` | Saves upstream link in `.git/config` so future `git push`/`pull` need no arguments. |
| **`-b` / `-c`** | `--create` | Creates a branch and switches to it (`git switch -c`). |
| **`-m`** | `--message` | Passes commit message inline without opening Vim/Nano. |
| **`-a`** | `--all` | Auto-stages modified *tracked* files on commit (`git commit -am`). |
| **`-d` vs `-D`** | `--delete` vs `--force` | Safe delete (fails if unmerged) vs forced branch pointer delete. |
| **`--soft` vs `--hard`** | Reset mode | Moves branch pointer keeping files (`--soft`) vs wiping disk changes (`--hard`). |
| **`--force-with-lease`** | Safe force push | Only force-pushes your private rebased branch if nobody else pushed newer commits first. |

---

## 11. Summary & Quick Check

| Concept | First-Principles Reality |
| :--- | :--- |
| **Repository** | Key-value object store in `.git/objects/` |
| **Blob / Tree / Commit** | Raw file bytes / folder map / snapshot + parent link |
| **Branch & `HEAD`** | 41-byte commit hash pointer + symbolic ref saying where you stand |
| **Staging (`git add`)** | Hashes Blobs into `.git/objects/` and updates `.git/index` |
| **Merge (FF vs 3-way)** | Moves pointer forward vs creates 2-parent merge commit |
| **Rebase vs Revert** | Replays local commits on new base vs adds inverse commit on shared branches |

### Quick Check

1. If you create a new branch `feature-login`, how many files in your codebase does Git duplicate on disk?
2. You run `git reset --soft HEAD~1`. What happens to your edited code?

:::solution{title="Check Your Answers"}
1. **Zero!** Git only writes one tiny 41-byte file at `.git/refs/heads/feature-login` containing the current commit SHA.
2. Only the branch pointer moves back one commit—all your edits remain intact and already staged inside `.git/index`.
:::

---

## 12. What Comes Next?

You now know both how Maven builds your project (`Lesson 1.1`) and how Git versions every change safely (`Lesson 1.2`). Remember how Lesson 1.1 introduced the **Maven Wrapper (`./mvnw`)** so everyone on a team builds with the exact same Maven binary?

In **Lesson 1.3**, we bring Maven, Git-tracked wrappers, and Spring Boot together inside the terminal: bootstrapping apps with **`curl`**, running profiles and JVM flags via **`./mvnw spring-boot:run`**, building zero-Dockerfile OCI images, and slashing Docker push times with **Layertools**.

---

## 13. References & Official Docs

- [Pro Git Book (Official Git Documentation) — Ch. 10 Git Internals](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain)
- [Pro Git Book — Ch. 3 Git Branching & Rebasing](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [Git Official Reference — `git-reset`, `git-revert`, and `git-reflog`](https://git-scm.com/docs)

---

## 14. Glossary

| Term | Plain Meaning |
| :--- | :--- |
| **Blob** | Compressed raw file bytes stored in `.git/objects/`, without filename or folder path. |
| **Tree** | Directory snapshot mapping filenames and permissions to Blobs and nested Trees. |
| **Commit** | Immutable snapshot pointing to a root Tree, parent commit(s), author metadata, and message. |
| **`HEAD`** | Symbolic pointer (`.git/HEAD`) showing which branch or commit you currently have checked out. |
| **Index (Staging)** | Preparation cache (`.git/index`) holding file paths and Blob hashes for the next commit. |
| **Packfile** | Compressed bundle sent over the wire during `git push` or `git fetch` containing missing objects. |
| **`reflog`** | Local safety log recording every time `HEAD` moved, allowing recovery of deleted branches. |
