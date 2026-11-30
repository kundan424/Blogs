import { LearningPath, LearningModule } from '../../types';

export const typescriptModules: LearningModule[] = [
  // -----------------------------------------------------------------------
  // Chapter 01 — Introduction & Mental Model (Java vs. TypeScript)
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-01',
    number: '01',
    title: 'Introduction & Mental Model (Java vs. TypeScript)',
    description:
      'See why TypeScript exists, how it turns back into plain JavaScript, and the big mindset shifts from Java before writing app code.',
    lessons: [
      {
        id: 'ts-1-1',
        number: '1.1',
        title: 'Why TypeScript Exists (and How It Relates to JavaScript)',
        description:
          'Why JavaScript lets silent bugs slip through, how TypeScript catches them before running, and how it helps in React apps.',
        status: 'published',
        noteSlug: 'why-typescript-for-java-developers',
        readTime: '08m read',
        topics: ['typescript', 'javascript', 'static-typing', 'java-comparison'],
      },
      {
        id: 'ts-1-2',
        number: '1.2',
        title: 'Your First TypeScript Program: No Main Method, Top-Level Code & Type Erasure',
        description:
          'Comparing Java’s class-and-main boilerplate with top-level TypeScript files, running tsc vs tsx, and watching types disappear in emitted JavaScript.',
        status: 'published',
        noteSlug: 'first-typescript-program-and-type-erasure',
        readTime: '09m read',
        topics: ['typescript', 'type-erasure', 'tsc', 'java-comparison'],
      },
      {
        id: 'ts-1-3',
        number: '1.3',
        title: 'Structural Typing vs. Java’s Nominal Typing',
        description:
          'Why TypeScript checks object shape instead of class names or implements clauses, extra property checks on literals, and branded types.',
        status: 'published',
        noteSlug: 'structural-typing-vs-java-nominal-typing',
        readTime: '11m read',
        topics: ['typescript', 'structural-typing', 'type-system', 'java-comparison'],
      },
      {
        id: 'ts-1-4',
        number: '1.4',
        title: 'Setting Up the Compiler: tsconfig.json & Strict Mode',
        description:
          'Mapping pom.xml and javac flags to tsconfig.json: strict, noImplicitAny, strictNullChecks, target, module, and noEmit.',
        status: 'published',
        noteSlug: 'configuring-tsconfig-and-strict-mode',
        readTime: '10m read',
        topics: ['typescript', 'tsconfig', 'strict-mode', 'tooling'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 02 — Variables, Basic Types & Null Safety
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-02',
    number: '02',
    title: 'Variables, Basic Types & Null Safety',
    description:
      'Learn variables, type inference, basic JavaScript types, strict equality, null vs undefined, and special boundary types.',
    lessons: [
      {
        id: 'ts-2-1',
        number: '2.1',
        title: 'Variables: const, let & Type Inference (Stopping Java Over-Annotation)',
        description:
          'Comparing const to Java’s final, why var is gone, and when to let TypeScript guess types for you.',
        status: 'upcoming',
        noteSlug: 'variables-const-let-and-type-inference',
        readTime: '08m read',
        topics: ['typescript', 'variables', 'type-inference', 'best-practices'],
      },
      {
        id: 'ts-2-2',
        number: '2.2',
        title: 'Basic Types: string, number, boolean, bigint & Template Strings',
        description:
          'One number type vs Java’s int/long/double, lowercase string vs wrapper String, === vs ==, and backtick template strings.',
        status: 'upcoming',
        noteSlug: 'basic-types-string-number-boolean-template-literals',
        readTime: '08m read',
        topics: ['typescript', 'primitives', 'operators', 'strings'],
      },
      {
        id: 'ts-2-3',
        number: '2.3',
        title: 'null, undefined & strictNullChecks (Stopping Null Crashes Early)',
        description:
          'Why JavaScript has two empty values, how strictNullChecks prevents NullPointerException-style crashes, optional chaining (?.), and ?? vs ||.',
        status: 'upcoming',
        noteSlug: 'null-undefined-and-strict-null-checks',
        readTime: '09m read',
        topics: ['typescript', 'null-safety', 'strict-null-checks', 'operators'],
      },
      {
        id: 'ts-2-4',
        number: '2.4',
        title: 'Special Types: any, unknown, void & never',
        description:
          'Thinking of types as sets: why unknown is safer than any, why () => void callbacks can still return values, and what never means.',
        status: 'upcoming',
        noteSlug: 'special-types-any-unknown-void-never',
        readTime: '09m read',
        topics: ['typescript', 'unknown', 'any', 'never', 'void'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 03 — Arrays, Tuples, Objects & Collections
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-03',
    number: '03',
    title: 'Arrays, Tuples, Objects & Collections',
    description:
      'Work cleanly with lists, fixed tuples, plain data objects, and key-value collections used across TypeScript and React.',
    lessons: [
      {
        id: 'ts-3-1',
        number: '3.1',
        title: 'Arrays, readonly & Array Methods (Instead of Java Streams)',
        description:
          'T[] vs Array<T>, readonly arrays, copying with spread ([...arr, item]) instead of mutating, and map/filter/reduce vs Java Streams.',
        status: 'upcoming',
        noteSlug: 'arrays-readonly-and-functional-pipelines',
        readTime: '09m read',
        topics: ['typescript', 'arrays', 'immutability', 'functional-programming'],
      },
      {
        id: 'ts-3-2',
        number: '3.2',
        title: 'Tuples, Destructuring & Spread (Why useState Returns [state, setState])',
        description:
          'Fixed-position tuples, as const, and the object/array destructuring and spread syntax used in almost every React file.',
        status: 'upcoming',
        noteSlug: 'tuples-destructuring-and-spread',
        readTime: '09m read',
        topics: ['typescript', 'tuples', 'destructuring', 'react'],
      },
      {
        id: 'ts-3-3',
        number: '3.3',
        title: 'Object Types, Optional Fields & interface vs type',
        description:
          'Modeling plain data without Java POJO classes, ? and readonly fields, extending shapes, and when to pick interface vs type.',
        status: 'upcoming',
        noteSlug: 'object-types-interfaces-vs-type-aliases',
        readTime: '09m read',
        topics: ['typescript', 'interfaces', 'type-aliases', 'objects'],
      },
      {
        id: 'ts-3-4',
        number: '3.4',
        title: 'Dictionaries, Record<K, V>, Map & Set (Replacing HashMap & HashSet)',
        description:
          'Plain objects and index signatures vs ES Map and Set, object reference equality gotchas, and how noUncheckedIndexedAccess protects lookups.',
        status: 'upcoming',
        noteSlug: 'records-maps-and-sets-in-typescript',
        readTime: '09m read',
        topics: ['typescript', 'collections', 'record', 'maps-sets'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 04 — Unions, Literals & Control-Flow Narrowing
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-04',
    number: '04',
    title: 'Unions, Literals & Control-Flow Narrowing',
    description:
      'Think in value sets and let TypeScript narrow types inside if/switch blocks—the key pattern behind safe React state.',
    lessons: [
      {
        id: 'ts-4-1',
        number: '4.1',
        title: 'Types as Sets: Unions (|), Intersections (&) & Literal Types',
        description:
          'Visualizing types as sets of allowed values, and why string literal unions ("idle" | "loading" | "error") usually replace Java-style enums.',
        status: 'upcoming',
        noteSlug: 'types-as-sets-unions-intersections-literals',
        readTime: '09m read',
        topics: ['typescript', 'unions', 'literal-types', 'enums'],
      },
      {
        id: 'ts-4-2',
        number: '4.2',
        title: 'Narrowing Types: typeof, Truthiness, Equality, in & instanceof',
        description:
          'How TypeScript shrinks a union inside if/else checks, plus the typeof null === "object" quirk and 0 / "" truthiness traps.',
        status: 'upcoming',
        noteSlug: 'control-flow-narrowing-type-guards',
        readTime: '09m read',
        topics: ['typescript', 'narrowing', 'type-guards', 'control-flow'],
      },
      {
        id: 'ts-4-3',
        number: '4.3',
        title: 'Discriminated Unions & Exhaustive Checks with never',
        description:
          'TypeScript’s version of Java sealed interfaces and pattern matching: modeling API states and actions so missing switch cases fail to compile.',
        status: 'upcoming',
        noteSlug: 'discriminated-unions-and-exhaustiveness',
        readTime: '10m read',
        topics: ['typescript', 'discriminated-unions', 'never', 'react-state'],
      },
      {
        id: 'ts-4-4',
        number: '4.4',
        title: 'Custom Type Guards (x is T), Type Assertions (as) & satisfies',
        description:
          'Why "as" is NOT a Java runtime cast, writing x is User helper functions, and checking config shapes with satisfies.',
        status: 'upcoming',
        noteSlug: 'custom-type-guards-assertions-satisfies',
        readTime: '09m read',
        topics: ['typescript', 'type-predicates', 'assertions', 'satisfies'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 05 — Functions & Async TypeScript
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-05',
    number: '05',
    title: 'Functions & Async TypeScript',
    description:
      'Pass functions as values without Java functional interfaces, write flexible parameters, and type async/await code cleanly.',
    lessons: [
      {
        id: 'ts-5-1',
        number: '5.1',
        title: 'Functions as Values, Arrow Functions & Contextual Typing',
        description:
          'Passing functions directly without @FunctionalInterface, arrow syntax, and how callbacks automatically get parameter types from context.',
        status: 'upcoming',
        noteSlug: 'functions-arrows-and-contextual-typing',
        readTime: '09m read',
        topics: ['typescript', 'functions', 'callbacks', 'contextual-typing'],
      },
      {
        id: 'ts-5-2',
        number: '5.2',
        title: 'Optional, Default, Rest Parameters & Function Overloads',
        description:
          'Parameter ordering rules, destructured options objects instead of Java builders, rest params (...args), and reading vs writing overloads.',
        status: 'upcoming',
        noteSlug: 'function-parameters-defaults-rest-overloads',
        readTime: '09m read',
        topics: ['typescript', 'functions', 'parameters', 'overloads'],
      },
      {
        id: 'ts-5-3',
        number: '5.3',
        title: 'Async TypeScript: Promises, async/await & Error Handling',
        description:
          'Mapping CompletableFuture<T> to Promise<T>, typing async functions, why catch (err) gives unknown, and typing fetch() calls.',
        status: 'upcoming',
        noteSlug: 'promises-async-await-and-errors',
        readTime: '10m read',
        topics: ['typescript', 'async', 'promises', 'error-handling'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 06 — Object-Oriented TypeScript (For Java Developers)
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-06',
    number: '06',
    title: 'Object-Oriented TypeScript (For Java Developers)',
    description:
      'Map your Java OOP knowledge onto TypeScript classes—constructors, encapsulation, inheritance, "this" rules, and when to skip classes.',
    lessons: [
      {
        id: 'ts-6-1',
        number: '6.1',
        title: 'Classes, Constructors & Parameter Properties',
        description:
          'Fields, strictPropertyInitialization, constructor parameter shorthand, readonly fields, getters/setters, and why there is only one constructor body.',
        status: 'upcoming',
        noteSlug: 'oop-classes-constructors-parameter-properties',
        readTime: '09m read',
        topics: ['typescript', 'oop', 'classes', 'constructors'],
      },
      {
        id: 'ts-6-2',
        number: '6.2',
        title: 'Encapsulation: public, private, protected vs. JavaScript #private',
        description:
          'Compile-time private vs real runtime #private fields, how private fields break structural typing, and package-private differences from Java.',
        status: 'upcoming',
        noteSlug: 'oop-encapsulation-private-protected-hash-private',
        readTime: '09m read',
        topics: ['typescript', 'oop', 'encapsulation', 'access-modifiers'],
      },
      {
        id: 'ts-6-3',
        number: '6.3',
        title: 'Inheritance, implements, abstract Classes & static Members',
        description:
          'Extending classes with super(), method override checks, implementing multiple interfaces, abstract base classes, and static helpers.',
        status: 'upcoming',
        noteSlug: 'oop-inheritance-implements-abstract-static',
        readTime: '10m read',
        topics: ['typescript', 'oop', 'inheritance', 'abstract-classes'],
      },
      {
        id: 'ts-6-4',
        number: '6.4',
        title: 'The "this" Trap & OOP vs. Plain Functions in TypeScript and React',
        description:
          'Why detaching a method loses "this" (unlike Java), arrow methods vs bind, and why modern React uses functions and plain data instead of class hierarchies.',
        status: 'upcoming',
        noteSlug: 'oop-this-binding-and-when-to-skip-classes',
        readTime: '09m read',
        topics: ['typescript', 'oop', 'this-keyword', 'react'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 07 — Generics & Type Composition
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-07',
    number: '07',
    title: 'Generics & Type Composition',
    description:
      'Write reusable generic functions, classes, and interfaces, and build new types from existing ones without duplicating code.',
    lessons: [
      {
        id: 'ts-7-1',
        number: '7.1',
        title: 'Generic Functions & Call-Site Type Inference',
        description:
          'Using <T> without Java wildcard headaches (? extends / ? super), letting TypeScript guess T automatically, and passing <User> when needed.',
        status: 'upcoming',
        noteSlug: 'generic-functions-and-inference',
        readTime: '09m read',
        topics: ['typescript', 'generics', 'type-inference', 'functions'],
      },
      {
        id: 'ts-7-2',
        number: '7.2',
        title: 'Generic Interfaces, Classes, Constraints (extends) & Defaults',
        description:
          'Designing reusable types like ApiResponse<T> and Box<T>, limiting T with extends, and setting default type parameters (<T = string>).',
        status: 'upcoming',
        noteSlug: 'generic-types-classes-constraints-defaults',
        readTime: '09m read',
        topics: ['typescript', 'generics', 'constraints', 'classes'],
      },
      {
        id: 'ts-7-3',
        number: '7.3',
        title: 'Deriving Types: keyof, typeof & Indexed Access (T[K])',
        description:
          'Writing a safe get<T, K extends keyof T>(obj: T, key: K) helper, grabbing types from runtime constants with typeof, and reading nested fields.',
        status: 'upcoming',
        noteSlug: 'keyof-typeof-and-indexed-access',
        readTime: '09m read',
        topics: ['typescript', 'keyof', 'typeof', 'indexed-access'],
      },
      {
        id: 'ts-7-4',
        number: '7.4',
        title: 'Built-in Utility Types: Partial, Pick, Omit, Record, ReturnType & Awaited',
        description:
          'The everyday helpers for React forms and API patches—plus a quick tour of mapped and conditional types so library docs make sense.',
        status: 'upcoming',
        noteSlug: 'built-in-utility-types-for-everyday-code',
        readTime: '10m read',
        topics: ['typescript', 'utility-types', 'mapped-types', 'dry-code'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 08 — Modules, Tooling & Runtime Boundaries
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-08',
    number: '08',
    title: 'Modules, Tooling & Runtime Boundaries',
    description:
      'Split code cleanly across files, read .d.ts library headers and compiler errors, and validate real API JSON at runtime.',
    lessons: [
      {
        id: 'ts-8-1',
        number: '8.1',
        title: 'ES Modules (import/export), import type & .ts vs .tsx',
        description:
          'Named vs default exports compared to Java packages, import type with verbatimModuleSyntax, and JSX angle-bracket rules in .tsx.',
        status: 'upcoming',
        noteSlug: 'es-modules-import-type-and-tsx',
        readTime: '08m read',
        topics: ['typescript', 'es-modules', 'import-type', 'tsx'],
      },
      {
        id: 'ts-8-2',
        number: '8.2',
        title: 'Declaration Files (.d.ts) & Reading TypeScript Error Messages',
        description:
          'How @types/* packages supply type info for JavaScript libraries, and a step-by-step trick for reading long TypeScript error messages.',
        status: 'upcoming',
        noteSlug: 'declaration-files-and-reading-ts-errors',
        readTime: '09m read',
        topics: ['typescript', 'declaration-files', 'debugging', 'compiler'],
      },
      {
        id: 'ts-8-3',
        number: '8.3',
        title: 'Validating External JSON at Runtime (Bridging the Java Jackson Gap)',
        description:
          'Why TypeScript vanishes before fetch() runs, why "res.json() as User" is risky, and checking real payloads with schemas like Zod.',
        status: 'upcoming',
        noteSlug: 'runtime-validation-and-zod-boundaries',
        readTime: '09m read',
        topics: ['typescript', 'zod', 'validation', 'api-boundaries'],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Chapter 09 — TypeScript in React (Components, Hooks & Events)
  // -----------------------------------------------------------------------
  {
    id: 'ts-mod-09',
    number: '09',
    title: 'TypeScript in React (Components, Hooks & Events)',
    description:
      'Use everything you learned to build real, strict React applications with typed components, hooks, events, context, and API state.',
    lessons: [
      {
        id: 'ts-9-1',
        number: '9.1',
        title: 'Typed Components, Props, children & Native HTML Attributes',
        description:
          'Components as typed functions, props interfaces with defaults, React.ReactNode vs React.ReactElement, ComponentPropsWithoutRef, and skipping React.FC.',
        status: 'upcoming',
        noteSlug: 'react-typed-components-props-and-children',
        readTime: '10m read',
        topics: ['react', 'typescript', 'props', 'components'],
      },
      {
        id: 'ts-9-2',
        number: '9.2',
        title: 'Typing Core Hooks: useState, useRef, useEffect & useReducer',
        description:
          'Union state types, DOM vs mutable refs, why useEffect rejects async callbacks directly, and discriminated union actions in useReducer.',
        status: 'upcoming',
        noteSlug: 'react-typing-usestate-useref-useeffect-usereducer',
        readTime: '11m read',
        topics: ['react', 'typescript', 'hooks', 'state-management'],
      },
      {
        id: 'ts-9-3',
        number: '9.3',
        title: 'Typing DOM & Form Events (ChangeEvent, FormEvent, MouseEvent)',
        description:
          'Strongly typed event handlers, inline callback inference vs separate handler functions, and safely reading form inputs on submit.',
        status: 'upcoming',
        noteSlug: 'react-typing-dom-and-form-events',
        readTime: '09m read',
        topics: ['react', 'typescript', 'events', 'forms'],
      },
      {
        id: 'ts-9-4',
        number: '9.4',
        title: 'Typing Context, Custom Hooks & Generic Components (List<T>)',
        description:
          'Handling undefined defaults in createContext cleanly, as const returns in custom hooks, and writing reusable generic components.',
        status: 'upcoming',
        noteSlug: 'react-typing-context-custom-hooks-generics',
        readTime: '10m read',
        topics: ['react', 'typescript', 'context-api', 'generic-components'],
      },
      {
        id: 'ts-9-5',
        number: '9.5',
        title: 'End-to-End Mini-App: Typed React Task & API Explorer',
        description:
          'Combine Chapters 1–9 into one complete, strict React + TypeScript mini-app with validated data fetching, discriminated UI states, and forms.',
        status: 'upcoming',
        noteSlug: 'react-typescript-capstone-mini-app',
        readTime: '14m read',
        topics: ['react', 'typescript', 'capstone', 'mini-app'],
      },
    ],
  },
];

export const typescriptPath: LearningPath = {
  id: 'typescript',
  slug: 'typescript',
  title: 'TypeScript for Java Programmers',
  description:
    'A clear, tutor-led TypeScript guide for Java developers—covering static checking, structural typing, OOP, generics, and building typed React apps.',
  subjectSlug: 'typescript',
  icon: 'data_object',
  level: 'Intermediate',
  estimatedDuration: '9 Modules • 35 Lessons',
  modules: typescriptModules,
};
