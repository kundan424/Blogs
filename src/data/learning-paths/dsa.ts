import { LearningPath, LearningModule } from '../../types';

export const dsaModules: LearningModule[] = [
  // -----------------------------------------------------------------------
  // Module 01 — Recursion
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-01',
    number: '01',
    title: 'Recursion',
    description:
      'Master recursion from first principles: Call Stack mechanics, base conditions, recurrence relations, stack unwinding, helper functions, array reference passing, sorting, strings, subsets, and variable-call permutations.',
    lessons: [
      {
        id: 'dsa-1-1',
        number: '1.1',
        title: 'Introduction to Recursion: Call Stack Mechanics, Base Conditions & Recurrence Relations',
        description:
          'Why recursion powers 90% of DSA (Trees, Linked Lists, BSTs, Heaps, Graphs, DP), tracing function call stacks step-by-step, transforming print1–print5 into print(n), base conditions & StackOverflowError, tail recursion, the 5-step problem-solving framework, full dry runs of Fibonacci & Binary Search, and Linear vs. Divide-and-Conquer recurrence relations.',
        status: 'published',
        noteSlug: 'recursion-introduction-call-stack-and-recurrence-relations',
        readTime: '22m read',
        topics: ['dsa', 'recursion', 'call-stack', 'fibonacci', 'binary-search', 'java'],
      },
      {
        id: 'dsa-1-2',
        number: '1.2',
        title: 'Recursion Level 1 (Easy Problems): Stack Unwinding, Helper Functions & Propagating Values',
        description:
          'Master core recursive patterns through 8 foundational problems—N to 1, 1 to N (post-call unwinding), Factorial & Sum, Sum & Product of Digits, the n-- vs --n infinite-recursion trap, Reversing a Number (external state vs. pure helper function), Palindrome check, Counting Zeros, and Number of Steps to Reduce to Zero.',
        status: 'published',
        noteSlug: 'recursion-level-1-easy-problems-and-patterns',
        readTime: '24m read',
        topics: ['dsa', 'recursion', 'call-stack', 'helper-functions', 'java'],
      },
      {
        id: 'dsa-1-3',
        number: '1.3',
        title: 'Recursion with Arrays: Sorted Check, Linear Search, Returning ArrayLists & Rotated Binary Search',
        description:
          'How array and ArrayList references behave across recursive frames, checking if an array is sorted, forward & backward recursive Linear Search, passing an ArrayList in arguments vs. creating a fresh ArrayList in every frame and merging ansFromBelowCalls on unwind, and Rotated Binary Search with recursion.',
        status: 'published',
        noteSlug: 'recursion-with-arrays-arraylist-and-rotated-binary-search',
        readTime: '25m read',
        topics: ['dsa', 'recursion', 'arrays', 'arraylist', 'binary-search', 'java'],
      },
      {
        id: 'dsa-1-4',
        number: '1.4',
        title: 'Recursion Patterns, Bubble Sort & Selection Sort',
        description:
          'Convert nested-loop star triangles into (row, col) recursive functions, flip inverted to upright triangles using stack unwinding, and map that exact 2D recursive traversal directly onto Bubble Sort and Selection Sort (tracking max index across arguments).',
        status: 'published',
        noteSlug: 'recursion-patterns-bubble-sort-and-selection-sort',
        readTime: '22m read',
        topics: ['dsa', 'recursion', 'patterns', 'sorting', 'bubble-sort', 'selection-sort', 'java'],
      },
      {
        id: 'dsa-1-5',
        number: '1.5',
        title: 'Merge Sort Using Recursion: Array Copying vs. In-Place Index Merging & O(N log N) Analysis',
        description:
          'Divide, sort both halves recursively, and merge with two pointers—comparing Arrays.copyOfRange new-array returning vs. in-place [s .. mid) and [mid .. e) index-range merging, plus full [5, 4, 3, 2, 1] dry runs and O(N log N) time & O(N) space complexity proofs.',
        status: 'published',
        noteSlug: 'recursion-merge-sort-divide-and-conquer-in-place',
        readTime: '24m read',
        topics: ['dsa', 'recursion', 'merge-sort', 'divide-and-conquer', 'sorting', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-1-6',
        number: '1.6',
        title: 'Quick Sort Using Recursion: Pivot Partitioning, Complexity, Merge Sort Comparison & Hybrid Sorts',
        description:
          'Master Quick Sort from first principles: placing a pivot in its sorted position via two-pointer violation swaps (low/high vs. s/e), full dry runs on unsorted and sorted arrays, best O(N log N) vs. worst O(N²) recurrence analysis, Quick Sort vs. Merge Sort (arrays, linked lists, stability), and hybrid algorithms like TimSort & Dual-Pivot Quicksort.',
        status: 'published',
        noteSlug: 'recursion-quick-sort-partitioning-complexity-and-hybrid-sorts',
        readTime: '24m read',
        topics: ['dsa', 'recursion', 'quick-sort', 'divide-and-conquer', 'sorting', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-1-7',
        number: '1.7',
        title: 'Recursion with Strings, Subsets & Subsequences (Take-It-or-Ignore-It Pattern)',
        description:
          'Processed vs. Unprocessed string recursion (skipping characters, words, and conditional substrings), the Take-It-or-Ignore-It Subset & Subsequence tree, merging left and right ArrayLists upward, 3-branch ASCII subsequences, iterative subset generation in O(N · 2^N), and eliminating duplicate subsets via sorting and start = end + 1.',
        status: 'published',
        noteSlug: 'recursion-strings-subsets-and-subsequences',
        readTime: '26m read',
        topics: ['dsa', 'recursion', 'strings', 'subsets', 'subsequences', 'arraylist', 'java'],
      },
      {
        id: 'dsa-1-8',
        number: '1.8',
        title: 'Recursion Permutations: Variable Function Calls, Returning Lists & Counting',
        description:
          'Move from fixed 2-branch recursion to variable (p.length() + 1) branching using a for loop—inserting characters at every substring slot to generate all n! permutations, returning ArrayList<String> via addAll, and counting permutations recursively.',
        status: 'published',
        noteSlug: 'recursion-permutations-variable-calls-and-counting',
        readTime: '20m read',
        topics: ['dsa', 'recursion', 'permutations', 'strings', 'arraylist', 'java'],
      },
      {
        id: 'dsa-1-9',
        number: '1.9',
        title: 'Recursion Interview Problems: Phone Keypad Combinations & Dice Target Sum',
        description:
          'Apply Processed vs. Unprocessed + variable-loop recursion to classic Google & Amazon interview questions: Letter Combinations of a Phone Number (pad, padRet, padCount with ASCII character range mapping) and Dice Throw Target Sum (dice, diceRet, custom diceFace, and overlapping subproblems preview).',
        status: 'published',
        noteSlug: 'recursion-phone-keypad-and-dice-combinations',
        readTime: '22m read',
        topics: ['dsa', 'recursion', 'strings', 'combinations', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-1-10',
        number: '1.10',
        title: 'Backtracking Introduction: Maze Problems, Obstacles & All-Direction Paths',
        description:
          'Master Backtracking from first principles using Maze problems: counting paths, printing & returning Right/Down/Diagonal routes, pruning river obstacles with boolean matrices, diagnosing the infinite loop & shared Heap mutation bugs in 4-direction traversal, and fixing them by restoring state on stack unwind.',
        status: 'published',
        noteSlug: 'recursion-backtracking-maze-problems-and-paths',
        readTime: '28m read',
        topics: ['dsa', 'recursion', 'backtracking', 'maze', 'matrix', 'java'],
      },
      {
        id: 'dsa-1-11',
        number: '1.11',
        title: 'Backtracking Interview Classics: N-Queens, N-Knights & Sudoku Solver',
        description:
          'Complete the Recursion & Backtracking module by solving three flagship FAANG interview problems with one unified template: N-Queens (row-by-row placement & O(N!) analysis), N-Knights (eliminating loops with (row, col, knights) arguments), and Sudoku Solver (sub-box modulo arithmetic & boolean early-exit backtracking).',
        status: 'published',
        noteSlug: 'recursion-backtracking-nqueens-nknights-sudoku',
        readTime: '32m read',
        topics: ['dsa', 'recursion', 'backtracking', 'n-queens', 'sudoku', 'java'],
      },
    ],
  },
  // -----------------------------------------------------------------------
  // Module 02 — Linked Lists
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-02',
    number: '02',
    title: 'Linked Lists',
    description:
      'Master Linked List internals from scratch: non-contiguous Heap nodes, pointer mutation vs. reassignment, and custom Singly, Doubly, and Circular Linked List implementations with full complexity analysis.',
    lessons: [
      {
        id: 'dsa-2-1',
        number: '2.1',
        title: 'Linked Lists Deep Dive: Custom Singly, Doubly & Circular Implementations',
        description:
          'Why arrays & ArrayLists struggle with fixed size and resizing, how Node references link scattered Heap memory, maintaining head vs. tail for O(1) operations, why temp = head prevents structural corruption, and full Java implementations of Singly (LL), Doubly (DLL), and Circular (CLL) Linked Lists.',
        status: 'published',
        noteSlug: 'linked-list-singly-doubly-circular-implementation',
        readTime: '34m read',
        topics: ['dsa', 'linked-list', 'doubly-linked-list', 'circular-linked-list', 'pointers', 'java'],
      },
      {
        id: 'dsa-2-2',
        number: '2.2',
        title: 'Linked List Interview Patterns: Recursion, Fast & Slow Pointers, In-Place Reversal & Sorting',
        description:
          'Master the 3 patterns that crack FAANG Linked List interviews: recursive node insertion & Bubble/Merge Sort on lists, Fast & Slow pointers (Cycle Detection, Cycle Length/Start, Happy Number, Middle Node), and 3-pointer In-Place Reversal (Reverse I & II, Palindrome, Reorder List, k-Group, and Rotate List).',
        status: 'published',
        noteSlug: 'linked-list-interview-patterns-fast-slow-reversal',
        readTime: '42m read',
        topics: ['dsa', 'linked-list', 'two-pointers', 'recursion', 'sorting', 'interview-questions', 'java'],
      },
    ],
  },
  // -----------------------------------------------------------------------
  // Module 03 — Trees
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-03',
    number: '03',
    title: 'Trees',
    description:
      'Master Binary Trees, Binary Search Trees (BSTs), and recursive DFS traversals from first principles: tree anatomy, mathematical properties, Linked vs. Array memory layout, custom implementations, and Pre/In/Post-Order patterns.',
    lessons: [
      {
        id: 'dsa-3-1',
        number: '3.1',
        title: 'Binary Trees Deep Dive: Anatomy, Properties, Custom Implementation, BSTs & Traversals',
        description:
          'Why Trees dominate FAANG interviews, core tree terminology & mathematical proofs, Linked vs. Sequential memory layout, custom Java implementations of BinaryTree (populate, prettyDisplay) and BST (insert, balanced check, populateSorted), and Pre-Order, In-Order & Post-Order traversals.',
        status: 'published',
        noteSlug: 'binary-trees-introduction-traversals-and-bst',
        readTime: '38m read',
        topics: ['dsa', 'binary-trees', 'binary-search-tree', 'tree-traversal', 'recursion', 'data-structures', 'java'],
      },
      {
        id: 'dsa-3-2',
        number: '3.2',
        title: 'Self-Balancing Binary Trees (AVL): Balance Factors, All 4 Rotation Cases & Full Code',
        description:
          'Why naive BSTs collapse to O(N) on sequential data, formal height-balance invariant, the 3-step bottom-up rebalancing algorithm, all 4 rotation cases (LL, LR, RR, RL) with pointer-rewiring traces, O(log N) complexity proof, and complete AVL.java tested on 1,000 ascending insertions.',
        status: 'published',
        noteSlug: 'avl-trees-rotations-and-self-balancing-bst',
        readTime: '34m read',
        topics: ['dsa', 'avl-tree', 'self-balancing-bst', 'binary-search-tree', 'binary-trees', 'recursion', 'java'],
      },
      {
        id: 'dsa-3-3',
        number: '3.3',
        title: 'Segment Trees Deep Dive: Range Queries & O(log N) Updates in Java',
        description:
          'Why naive O(N) range scans fail dynamic update workloads, building a Full Binary Segment Tree in O(N), the 3 query overlap cases with full dry runs of query(2, 6) and update(3, 14), complete SegmentTree.java implementation, and adapting for Range Max/Min/Product.',
        status: 'published',
        noteSlug: 'segment-trees-range-queries-and-updates',
        readTime: '28m read',
        topics: ['dsa', 'segment-tree', 'binary-trees', 'range-queries', 'recursion', 'data-structures', 'java'],
      },
      {
        id: 'dsa-3-4',
        number: '3.4',
        title: 'Binary Tree Interview Patterns: Master BFS & DFS to Solve FAANG Questions',
        description:
          'Stop memorizing isolated tree solutions: master repeatable BFS (Queue, Deque Zigzag, O(1) Next Right Pointers, Symmetric), DFS (Diameter, Invert, O(1) Flatten, BST Bounds, LCA, Kth Smallest, Build Tree, Serialize/Deserialize, Path Sums I–III, Max Path Sum), and Explicit Stack DFS across 25 interview problems in Java.',
        status: 'published',
        noteSlug: 'binary-trees-bfs-dfs-interview-patterns',
        readTime: '60m read',
        topics: ['dsa', 'binary-trees', 'binary-search-tree', 'tree-traversal', 'bfs', 'dfs', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-3-5',
        number: '3.5',
        title: 'Construct Binary Tree from Preorder & Inorder Traversal (O(N) HashMap Optimization)',
        description:
          'Level up from O(N²) array slicing to an O(N) single-pass tree reconstruction: combine Pre-Order root selection, In-Order partitioning via a HashMap<Integer, Integer>, (left, right) range pointers, and Java\'s int[] index = {0} cursor pattern for LeetCode #105.',
        status: 'published',
        noteSlug: 'construct-binary-tree-preorder-inorder-hashmap',
        readTime: '18m read',
        topics: ['dsa', 'binary-trees', 'hashmap', 'tree-traversal', 'recursion', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-3-6',
        number: '3.6',
        title: 'Vertical Order Traversal of a Binary Tree (Google Interview Question — O(N) BFS + HashMap)',
        description:
          'Why this "Hard"-labeled Google interview question is actually straightforward: assign (col - 1, col + 1) coordinates via BFS Queue<Map.Entry>, group nodes in a HashMap, and collect columns with min/max bounds in O(N) time.',
        status: 'published',
        noteSlug: 'vertical-order-traversal-binary-tree',
        readTime: '16m read',
        topics: ['dsa', 'binary-trees', 'bfs', 'hashmap', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-3-7',
        number: '3.7',
        title: 'Word Ladder (Google Phone Screen — Shortest Transformation via Level-Order BFS)',
        description:
          'Why LeetCode #127 ("Hard") is actually a clean Level-Order BFS template: model 1-letter word mutations as an implicit tree, probe a..z per character slot, prevent cycles with a HashSet, and return the shortest sequence length.',
        status: 'published',
        noteSlug: 'word-ladder-bfs-shortest-transformation',
        readTime: '16m read',
        topics: ['dsa', 'bfs', 'hashmap', 'strings', 'interview-questions', 'java'],
      },
    ],
  },
  // -----------------------------------------------------------------------
  // Module 04 — Maths for DSA
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-04',
    number: '04',
    title: 'Maths for DSA',
    description:
      'Master binary & mathematical algorithms for interviews: number systems, bitwise operators, Two\'s Complement, bit masking, fast exponentiation, primes, Sieve of Eratosthenes, GCD/LCM, and modular arithmetic.',
    lessons: [
      {
        id: 'dsa-4-1',
        number: '4.1',
        title: "Bitwise Operators, Number Systems, Two's Complement & 12 Interview Bit Tricks",
        description:
          'Decimal/Binary/Octal/Hex conversions, all 6 bitwise operators (&, |, ^, ~, <<, >>), Two\'s Complement negative numbers & signed integer range asymmetry, plus 12 classic bit manipulation patterns including Unique (2x & 3x), Bit Masking, n & -n, Power of 2, Binary Exponentiation, Range XOR, and Flipping an Image (#832).',
        status: 'published',
        noteSlug: 'bitwise-operators-number-systems-and-bit-manipulation',
        readTime: '44m read',
        topics: ['dsa', 'bit-manipulation', 'bitwise-operators', 'number-systems', 'mathematics', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-4-2',
        number: '4.2',
        title: 'Primes, Sieve of Eratosthenes, Square Roots, Factors, Modulo Arithmetic, GCD & LCM',
        description:
          'O(sqrt(N)) primality testing via factor symmetry, Sieve of Eratosthenes and its O(N log(log N)) harmonic proof, Binary Search and Newton-Raphson square roots, sorted factors in O(sqrt(N)), modulo arithmetic identities & multiplicative inverses, and deriving Euclidean GCD & LCM from water-jug linear combinations.',
        status: 'published',
        noteSlug: 'primes-sieve-sqrt-modulo-gcd-lcm',
        readTime: '40m read',
        topics: ['dsa', 'prime-numbers', 'sieve-of-eratosthenes', 'euclidean-algorithm', 'gcd-lcm', 'mathematics', 'java'],
      },
      {
        id: 'dsa-4-3',
        number: '4.3',
        title: 'Sieve Algorithm Deep Dive: Finding Primes Optimally & Answering Q Queries in O(1)',
        description:
          'Why O(sqrt(N)) trial division fails on Q <= 10^7 queries, complete 1..30 elimination trace & uncrossed-prime intuition, full Java Sieve precomputation with true-initialized isPrime[], O(N log N) vs. O(N log(log N)) proof, and setup for prime factorization & divisor variations.',
        status: 'published',
        noteSlug: 'sieve-algorithm-optimal-primes-and-queries',
        readTime: '24m read',
        topics: ['dsa', 'sieve-of-eratosthenes', 'prime-numbers', 'mathematics', 'competitive-programming', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-4-4',
        number: '4.4',
        title: 'Modular Arithmetic in Java: Why Contests Say Print Answer Modulo 10⁹ + 7',
        description:
          'Why 21! silently overflows Java long, the 4 modular arithmetic rules (+, *, -, and division via modular inverse), Java negative-remainder + M proof, step-by-step associative trace with M = 47, and why 10^9 + 7 fits int/long while remaining prime.',
        status: 'published',
        noteSlug: 'modular-arithmetic-and-modulo-1e9-plus-7-in-java',
        readTime: '18m read',
        topics: ['dsa', 'modular-arithmetic', 'modulo', '1e9-plus-7', 'overflow', 'java', 'competitive-programming'],
      },
      {
        id: 'dsa-4-5',
        number: '4.5',
        title: 'Binary Bits, Signed Ranges & Integer Overflow in Java',
        description:
          'Why k bits give 2^k values, O(1) powers of 2 via 1L << n, why 32-bit signed Java int peaks at 2^31 - 1 instead of 2^32 - 1, Java shift-masking (1 << 32 == 1), and the 5 silent integer overflow traps with exact Math & BigInteger fixes.',
        status: 'published',
        noteSlug: 'binary-numbers-signed-ranges-and-overflow-in-java',
        readTime: '22m read',
        topics: ['dsa', 'binary', 'bit-manipulation', 'overflow', 'java', 'integers', 'twos-complement'],
      },
      {
        id: 'dsa-4-6',
        number: '4.6',
        title: "GCD, LCM & Euclid's Algorithm in Java: Prime Exponents to O(log N) Recursion",
        description:
          'Why GCD takes min prime exponents and LCM takes max prime exponents, proving (a * b) / GCD = LCM, deriving Euclid long-division recursion gcd(b, a % b), auto-swap when a < b, O(log(min(a, b))) complexity, and array GCD & minimum fraction applications in Java.',
        status: 'published',
        noteSlug: 'gcd-lcm-euclid-algorithm-and-applications-in-java',
        readTime: '18m read',
        topics: ['dsa', 'euclidean-algorithm', 'gcd-lcm', 'mathematics', 'recursion', 'java', 'competitive-programming'],
      },
      {
        id: 'dsa-4-7',
        number: '4.7',
        title: 'Binary Exponentiation in Java (Recursive): Computing aᵇ % M in O(log b)',
        description:
          'Why Java Math.pow() fails exact integer precision, Divide & Conquer exponentiation for even (2^16) and odd (3^13) powers, avoiding the 2-call O(b) recursion blunder, and overflow-safe 64-bit long + % M implementation.',
        status: 'published',
        noteSlug: 'binary-exponentiation-recursive-in-java',
        readTime: '18m read',
        topics: ['dsa', 'binary-exponentiation', 'divide-and-conquer', 'modular-arithmetic', 'recursion', 'java', 'competitive-programming'],
      },
      {
        id: 'dsa-4-8',
        number: '4.8',
        title: 'Binary Exponentiation in Java (Iterative): Bitwise Powers in O(log b) & O(1) Space',
        description:
          'Why iterative binary exponentiation beats recursion, decomposing b into binary bits (3^13 via 1101_2), step-by-step dry-run table, Java long & 1L overflow safety, and previewing huge moduli (10^18) & exponent towers.',
        status: 'published',
        noteSlug: 'binary-exponentiation-iterative-in-java',
        readTime: '16m read',
        topics: ['dsa', 'binary-exponentiation', 'bit-manipulation', 'modular-arithmetic', 'java', 'competitive-programming'],
      },
    ],
  },
  // -----------------------------------------------------------------------
  // Module 05 — Sorting
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-05',
    number: '05',
    title: 'Sorting',
    description:
      'Master O(N) & O(N log N) sorting patterns for coding interviews: Cyclic Sort for [1..N] / [0..N] range problems and FAANG array-index invariants.',
    lessons: [
      {
        id: 'dsa-5-1',
        number: '5.1',
        title: 'Cyclic Sort Deep Dive: Sort in O(N) & Solve 6 Amazon, Google & Microsoft Questions (Including LeetCode Hard)',
        description:
          'Master the Cyclic Sort pattern: whenever numbers fall in range [1..N] or [0..N], sort in-place in O(N) time and O(1) space—then solve Missing Number, Find All Missing, Find Duplicate, All Duplicates, Set Mismatch, and First Missing Positive (LC #41 Hard) with the same 6-line core.',
        status: 'published',
        noteSlug: 'cyclic-sort-and-faang-interview-patterns',
        readTime: '32m read',
        topics: ['dsa', 'sorting', 'cyclic-sort', 'arrays', 'interview-questions', 'java'],
      },
      {
        id: 'dsa-5-2',
        number: '5.2',
        title: 'Bubble Sort Deep Dive: Intuition, Pass-by-Pass Dry Run, Early-Exit O(N) & Stability',
        description:
          'Understand Bubble Sort (Sinking / Exchange Sort) from first principles: adjacent swaps, why the largest element sinks to the end every pass, shrinking inner bounds (N - i), O(N) best case via boolean swapped, O(N²) arithmetic proof, O(1) in-place space, and sorting stability.',
        status: 'published',
        noteSlug: 'bubble-sort-algorithm-dry-run-and-stability',
        readTime: '18m read',
        topics: ['dsa', 'sorting', 'bubble-sort', 'arrays', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-5-3',
        number: '5.3',
        title: 'Selection Sort Deep Dive: Intuition, Max-Index Swapping, Complexity & Unstability',
        description:
          'Master Selection Sort from first principles: selecting the maximum (or minimum) element and placing it at its correct index in N - 1 swaps, full dry run on [4, 5, 1, 2, 3], modular getMaxIndex() Java code, O(N²) Best & Worst case proof, why it is unstable, and when it outperforms Bubble Sort.',
        status: 'published',
        noteSlug: 'selection-sort-algorithm-dry-run-and-complexity',
        readTime: '16m read',
        topics: ['dsa', 'sorting', 'selection-sort', 'arrays', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-5-4',
        number: '5.4',
        title: 'Insertion Sort Deep Dive: Partial Prefix Sorting, Early Break, O(N) Best Case & Hybrid Sorts',
        description:
          'Master Insertion Sort from first principles: growing a sorted left-hand prefix [0 .. i + 1], why i stops at N - 2, why else break; works safely, complete [5, 3, 4, 1, 2] dry run, O(N) Best Case vs O(N²) Worst Case, and why TimSort and hybrid production sorts rely on it.',
        status: 'published',
        noteSlug: 'insertion-sort-algorithm-dry-run-and-hybrid-sorts',
        readTime: '16m read',
        topics: ['dsa', 'sorting', 'insertion-sort', 'arrays', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-5-5',
        number: '5.5',
        title: 'Count Sort Deep Dive: Non-Comparison Sorting in O(N + M) Using Frequency Arrays & HashMaps',
        description:
          'Break past O(N log N) comparison sorting for small integer ranges: build Count Sort step-by-step using a frequency array countArray[max + 1] and a HashMap + [min..max] variant, walk through complete dry runs, analyze O(N + M) complexity, and weigh advantages vs. disadvantages (Radix Sort setup).',
        status: 'published',
        noteSlug: 'count-sort-non-comparison-sorting-array-hashmap',
        readTime: '20m read',
        topics: ['dsa', 'sorting', 'count-sort', 'hashmap', 'arrays', 'time-complexity', 'java'],
      },
      {
        id: 'dsa-5-6',
        number: '5.6',
        title: 'Radix Sort Deep Dive: Digit-by-Digit Counting, Prefix Sums, Stability & O(d · (N + B)) Analysis',
        description:
          'Fix Count Sort\'s large-integer memory bottleneck: build Radix Sort step-by-step from LSD to MSD, extract any digit via (arr[i] / exp) % 10, derive cumulative prefix sums & reverse placement for stability, dry-run [29, 83, 471, 36, 91, 8], and analyze O(d · (N + B)) tradeoffs.',
        status: 'published',
        noteSlug: 'radix-sort-digit-by-digit-stable-count-sort',
        readTime: '22m read',
        topics: ['dsa', 'sorting', 'radix-sort', 'count-sort', 'arrays', 'time-complexity', 'java'],
      },
    ],
  },
  // -----------------------------------------------------------------------
  // Module 06 — Data Structures
  // -----------------------------------------------------------------------
  {
    id: 'dsa-mod-06',
    number: '06',
    title: 'Data Structures',
    description:
      'Master core Java data structures and memory internals: Strings, String Pool, immutability, StringBuilder, operator overloading, and interview essentials.',
    lessons: [
      {
        id: 'dsa-6-1',
        number: '6.1',
        title: 'Strings & StringBuilder Deep Dive: String Pool, Immutability, == vs .equals(), Operators & Palindrome',
        description:
          'Master Java Strings from first principles: Stack vs. Heap & String Pool internals, why immutability exists for security, == vs. .equals(), println/valueOf/toString internals, printf formatting, + operator overloading, why String loops degrade to O(N²), StringBuilder in O(N), essential String methods, and Palindrome Check.',
        status: 'published',
        noteSlug: 'strings-and-stringbuilder-in-java',
        readTime: '30m read',
        topics: ['dsa', 'strings', 'stringbuilder', 'data-structures', 'memory', 'java'],
      },
      {
        id: 'dsa-6-2',
        number: '6.2',
        title: 'Solve Any Pattern Problem with One 3-Step Framework (Intuition, Formulas & Java Code)',
        description:
          'Why pattern questions build loop & matrix intuition: master the universal 3-step approach (rows, column count formula, cell value + newline) across 9 patterns — Squares, Triangles, Inverted, Number Pyramids, Spaces/Diamonds, and Concentric 4-Wall Distance Grids.',
        status: 'published',
        noteSlug: 'solve-any-pattern-problem-3-step-framework',
        readTime: '22m read',
        topics: ['dsa', 'patterns', 'loops', 'arrays', 'java'],
      },
    ],
  },
];

export const dsaPath: LearningPath = {
  id: 'dsa-mastery',
  slug: 'data-structures-algorithms',
  title: 'Data Structures & Algorithms',
  description:
    'First-principles DSA & interview preparation: mastering recursion, call-stack memory mechanics, core problem patterns, and algorithmic thinking.',
  subjectSlug: 'data-structures-algorithms',
  icon: 'account_tree',
  level: 'Intermediate',
  estimatedDuration: '6 Modules • 36 Lessons',
  modules: dsaModules,
};
