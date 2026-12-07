import { LearningPath } from '../../types';

export const javaCorePath: LearningPath = {
  id: 'java-core-oop-deep-dives',
  slug: 'java-core-oop-deep-dives',
  title: 'Java Core',
  description:
    'From virtual method tables and JVM memory layouts to the Java Collections Framework, lambda functional mechanics, and clean code architecture.',
  subjectSlug: 'backend-distributed-systems',
  icon: 'terminal',
  level: 'Intermediate',
  estimatedDuration: '4 Modules • 33 Lessons',
  modules: [
    {
      id: 'java-mod-01',
      number: '01',
      title: 'Object Oriented Programming',
      description:
        'Practical introduction to OOP in Java: classes and objects, stack vs. heap memory, constructors, this and final, packages, static, Singleton, and the four pillars of OOP (Inheritance, Polymorphism, Encapsulation, and Abstraction).',
      lessons: [
        {
          id: 'java-1-1',
          number: '1.1',
          title: 'Why OOP? Classes, Objects, Stack vs. Heap & The new Keyword',
          description:
            'Moving from parallel arrays to class Student, logical blueprint vs. memory object, state/identity/behavior, Stack vs. Heap, default values, the dot operator, and reference assignment.',
          status: 'published',
          noteSlug: 'java-oop-classes-objects-stack-heap-new-keyword',
          readTime: '09m read',
          topics: ['java', 'oop', 'classes', 'objects', 'memory'],
        },
        {
          id: 'java-1-2',
          number: '1.2',
          title: 'Constructors, Constructor Overloading & The this Keyword',
          description:
            'How constructors initialize objects at creation, default vs. parameterized constructors, overloading and copy constructors, and resolving shadowing and chaining with this.',
          status: 'published',
          noteSlug: 'java-oop-constructors-overloading-and-this-keyword',
          readTime: '09m read',
          topics: ['java', 'oop', 'constructors', 'this-keyword'],
        },
        {
          id: 'java-1-3',
          number: '1.3',
          title: 'Primitives, Wrapper Classes & The swap() Pass-by-Value Nuance',
          description:
            'Why primitives live on the stack without new, turning primitives into objects with Wrapper classes like Integer, and why swap(Integer a, Integer b) cannot change caller variables.',
          status: 'published',
          noteSlug: 'java-oop-primitives-wrapper-classes-and-pass-by-value',
          readTime: '08m read',
          topics: ['java', 'oop', 'wrappers', 'pass-by-value'],
        },
        {
          id: 'java-1-4',
          number: '1.4',
          title: 'The final Keyword, Garbage Collection & finalize()',
          description:
            'Locking primitives vs. object references with final, how the Garbage Collector frees unreferenced heap objects automatically, and why finalize() is deprecated in modern Java.',
          status: 'published',
          noteSlug: 'java-oop-final-keyword-garbage-collection-and-finalize',
          readTime: '08m read',
          topics: ['java', 'oop', 'final-keyword', 'garbage-collection'],
        },
        {
          id: 'java-1-5',
          number: '1.5',
          title: 'Printing Objects, toString() & Packages (import & Visibility)',
          description:
            'How System.out.println(obj) calls String.valueOf() and Object.toString(), overriding toString(), organizing code into packages/folders, and importing public classes cleanly.',
          status: 'published',
          noteSlug: 'java-oop-tostring-printing-objects-and-packages',
          readTime: '09m read',
          topics: ['java', 'oop', 'tostring', 'packages', 'import'],
        },
        {
          id: 'java-1-6',
          number: '1.6',
          title: 'The static Keyword: Variables, Methods, main() & Static Blocks',
          description:
            'Class-level shared members with Human.population, why main() is static, static vs. non-static context rules, and one-time class initialization with static blocks.',
          status: 'published',
          noteSlug: 'java-oop-static-variables-methods-main-and-static-blocks',
          readTime: '10m read',
          topics: ['java', 'oop', 'static', 'static-block', 'main-method'],
        },
        {
          id: 'java-1-7',
          number: '1.7',
          title: 'Static Nested Classes & The Singleton Design Pattern',
          description:
            'Outer vs. inner class static rules, why static nested classes work without an outer instance, and building a single-instance Singleton class with private constructor and getInstance().',
          status: 'published',
          noteSlug: 'java-oop-static-nested-classes-and-singleton-pattern',
          readTime: '09m read',
          topics: ['java', 'oop', 'nested-classes', 'singleton', 'design-patterns'],
        },
        {
          id: 'java-1-8',
          number: '1.8',
          title: 'Inheritance Fundamentals, super & Reference vs. Object Type',
          description:
            'Extending classes with Box and BoxWeight, constructor chaining via super(), private member boundaries, why reference type controls member access, and copy constructors with super(other).',
          status: 'published',
          noteSlug: 'java-oop-inheritance-extends-super-and-reference-types',
          readTime: '10m read',
          topics: ['java', 'oop', 'inheritance', 'super', 'extends'],
        },
        {
          id: 'java-1-9',
          number: '1.9',
          title: 'Types of Inheritance in Java & Why Multiple Inheritance Uses Interfaces',
          description:
            'Single, Multilevel (BoxPrice), and Hierarchical (BoxColor) inheritance chains, plus why Java forbids multiple/hybrid class inheritance (the Diamond Problem) in favor of interfaces.',
          status: 'published',
          noteSlug: 'java-oop-types-of-inheritance-and-diamond-problem',
          readTime: '08m read',
          topics: ['java', 'oop', 'inheritance', 'diamond-problem', 'interfaces'],
        },
        {
          id: 'java-1-10',
          number: '1.10',
          title: 'Polymorphism: Overloading, Dynamic Method Dispatch, final & static',
          description:
            'Shapes hierarchy (Circle, Square, Triangle), compile-time overloading and type promotion vs. runtime @Override and dynamic method dispatch, Object.toString(), and final/static method rules.',
          status: 'published',
          noteSlug: 'java-oop-polymorphism-overloading-overriding-final-static',
          readTime: '11m read',
          topics: ['java', 'oop', 'polymorphism', 'overriding', 'overloading'],
        },
        {
          id: 'java-1-11',
          number: '1.11',
          title: 'Encapsulation, Abstraction & Data Hiding',
          description:
            'Clearing up three commonly confused OOP concepts: encapsulation at the implementation level, abstraction at the design level, and data hiding with private fields and getters/setters.',
          status: 'published',
          noteSlug: 'java-oop-encapsulation-abstraction-and-data-hiding',
          readTime: '08m read',
          topics: ['java', 'oop', 'encapsulation', 'abstraction', 'data-hiding'],
        },
        {
          id: 'java-1-12',
          number: '1.12',
          title: 'Access Modifiers, Protected Nuance & Inbuilt Packages',
          description:
            'Why private protects internals like ArrayList.elementData, full 4-level visibility rules across classes and packages, the cross-package protected subclass rule, and inbuilt packages.',
          status: 'published',
          noteSlug: 'java-oop-access-modifiers-protected-and-inbuilt-packages',
          readTime: '09m read',
          topics: ['java', 'oop', 'access-modifiers', 'protected', 'packages'],
        },
        {
          id: 'java-1-13',
          number: '1.13',
          title: 'The Object Root Class: hashCode(), equals(), instanceof & getClass()',
          description:
            'How java.lang.Object anchors Java’s class tree, and practical deep dives into hashCode() vs. memory addresses, == vs. equals(), instanceof, final getClass(), toString(), and finalize().',
          status: 'published',
          noteSlug: 'java-oop-object-class-hashcode-equals-instanceof-getclass',
          readTime: '10m read',
          topics: ['java', 'oop', 'object-class', 'equals-hashcode', 'reflection'],
        },
        {
          id: 'java-1-14',
          number: '1.14',
          title: 'Abstract Classes & Abstract Methods: Contracts, Constructors & Rules',
          description:
            'Enforcing contracts without implementation using Parent, Son, and Daughter, abstract class instantiation rules, constructors with super(), static/final restrictions, and single-inheritance limits.',
          status: 'published',
          noteSlug: 'java-oop-abstract-classes-methods-constructors-and-rules',
          readTime: '09m read',
          topics: ['java', 'oop', 'abstract-classes', 'abstraction', 'super'],
        },
        {
          id: 'java-1-15',
          number: '1.15',
          title: 'Interfaces, Modular Composition (NiceCar) & Abstract Class vs. Interface',
          description:
            'Solving multiple inheritance cleanly with Engine, Brake, and Media, fixing colliding methods via PowerEngine/ElectricEngine/CDPlayer composition in NiceCar, and comparing Abstract Classes vs. Interfaces.',
          status: 'published',
          noteSlug: 'java-oop-interfaces-multiple-inheritance-composition-vs-abstract',
          readTime: '10m read',
          topics: ['java', 'oop', 'interfaces', 'composition', 'multiple-inheritance'],
        },
        {
          id: 'java-1-16',
          number: '1.16',
          title: 'Advanced Interfaces: Inheritance, default/static Methods & Nested Interfaces',
          description:
            'Extending interfaces with extends, Java 8+ default and static interface methods, overriding access-modifier rules, and implementing nested interfaces inside classes.',
          status: 'published',
          noteSlug: 'java-oop-advanced-interfaces-default-static-and-nested-interfaces',
          readTime: '09m read',
          topics: ['java', 'oop', 'interfaces', 'default-methods', 'nested-interfaces'],
        },
        {
          id: 'java-1-17',
          number: '1.17',
          title: 'Custom ArrayList, Java Generics, Type Erasure & Wildcards',
          description:
            'Building CustomArrayList with dynamic resizing, generalizing to CustomGenArrayList<T>, understanding compile-time type erasure and primitive restrictions, and upper-bounded wildcards.',
          status: 'published',
          noteSlug: 'java-oop-custom-arraylist-generics-type-erasure-and-wildcards',
          readTime: '11m read',
          topics: ['java', 'oop', 'generics', 'wildcards', 'type-erasure'],
        },
        {
          id: 'java-1-18',
          number: '1.18',
          title: 'Comparing Objects (Comparable) & Lambda Expressions',
          description:
            'Implementing Comparable<Student> for Arrays.sort(), overriding sort order with inline Comparator lambdas, ArrayList.forEach() with Consumer, and custom functional interfaces.',
          status: 'published',
          noteSlug: 'java-oop-comparable-object-comparison-and-lambda-expressions',
          readTime: '09m read',
          topics: ['java', 'oop', 'comparable', 'lambdas', 'functional-interfaces'],
        },
        {
          id: 'java-1-19',
          number: '1.19',
          title: 'Exception Handling: Throwable Hierarchy, try/catch/finally & Custom Exceptions',
          description:
            'Error vs. Exception (checked vs. unchecked), try/catch ordering and finally cleanup, throw vs. throws, and building user-defined exceptions with super(message).',
          status: 'published',
          noteSlug: 'java-oop-exception-handling-throw-throws-and-custom-exceptions',
          readTime: '09m read',
          topics: ['java', 'oop', 'exceptions', 'try-catch-finally', 'custom-exceptions'],
        },
        {
          id: 'java-1-20',
          number: '1.20',
          title: 'Object Cloning: Cloneable Marker Interface, Shallow Copy vs. Deep Copy',
          description:
            'Using java.lang.Cloneable and Object.clone(), why super.clone() creates shared array references (shallow copy), and copying nested arrays cleanly for independent deep copies.',
          status: 'published',
          noteSlug: 'java-oop-object-cloning-shallow-vs-deep-copy',
          readTime: '09m read',
          topics: ['java', 'oop', 'cloning', 'shallow-copy', 'deep-copy'],
        },
        {
          id: 'java-1-21',
          number: '1.21',
          title: 'Java Collections Framework Overview & ArrayList vs. Vector',
          description:
            'Why the Collections Framework unified legacy Vector and Hashtable APIs under Iterable and Collection, polymorphic List instantiation, and ArrayList vs. synchronized Vector.',
          status: 'published',
          noteSlug: 'java-oop-collections-overview-arraylist-vs-vector',
          readTime: '08m read',
          topics: ['java', 'oop', 'collections', 'arraylist', 'vector'],
        },
        {
          id: 'java-1-22',
          number: '1.22',
          title: 'Java Enums: Constants, java.lang.Enum, Constructors & Methods',
          description:
            'Fixed constant groups with enum Week, implicit public static final constants and java.lang.Enum inheritance rules, private/default constructors, and values(), ordinal(), valueOf().',
          status: 'published',
          noteSlug: 'java-oop-enums-constructors-inheritance-and-methods',
          readTime: '08m read',
          topics: ['java', 'oop', 'enums', 'java-core', 'constants'],
        },
      ],
    },
    {
      id: 'java-mod-02',
      number: '02',
      title: 'Core Java (Java 17+ or 21 LTS)',
      description:
        'The foundational engine: Java Collections Framework internals, lambda functional mechanics, modern LTS language features, and multithreading foundations.',
      lessons: [
        {
          id: 'java-2-1',
          number: '2.1',
          title: 'Collections Framework (List, Set, Map, Queue, equals/hashCode contracts)',
          description:
            'In-depth architectural analysis of ArrayList, LinkedList, HashSet, HashMap, ConcurrentHashMap, PriorityQueue, ArrayDeque, and equals/hashCode contracts.',
          status: 'published',
          noteSlug: 'java-collections-framework-list-set-map-queue-contracts',
          readTime: '24m read',
          topics: ['java', 'collections', 'hashmap', 'jvm-internals', 'data-structures'],
        },
        {
          id: 'java-2-2',
          number: '2.2',
          title: 'Java 8+ Features: Lambdas, Stream API, Optional & Functional Interfaces',
          description:
            'invokedynamic translation of lambdas, stream pipeline fusion, short-circuiting operations, Spliterator mechanics, and idiomatic Optional usage.',
          status: 'upcoming',
          readTime: '14m read',
          topics: ['java', 'streams', 'functional-programming', 'lambdas'],
        },
        {
          id: 'java-2-3',
          number: '2.3',
          title: 'Modern Java Features: Records, Sealed Classes, Pattern Matching & Text Blocks',
          description:
            'Data-oriented programming in Java 17 and 21: canonical record constructors, exhaustive switch pattern matching, algebraic data types with sealed hierarchies, and text block formatting.',
          status: 'upcoming',
          readTime: '12m read',
          topics: ['java', 'java-21', 'records', 'sealed-classes'],
        },
        {
          id: 'java-2-4',
          number: '2.4',
          title: 'Multithreading & Concurrency Basics: CompletableFuture & Thread Pools',
          description:
            'Java Memory Model (JMM), happens-before guarantees, ThreadPoolExecutor tuning, ForkJoinPool, and asynchronous pipeline composition with CompletableFuture.',
          status: 'upcoming',
          readTime: '16m read',
          topics: ['java', 'concurrency', 'multithreading', 'completable-future'],
        },
      ],
    },
    {
      id: 'java-mod-03',
      number: '03',
      title: 'File Handling & Java I/O (java.io)',
      description:
        'Chronological, practical guide to java.io: streams and standard I/O, byte vs. character hierarchy, AutoCloseable and try-with-resources, reading and writing text files, and file lifecycle management.',
      lessons: [
        {
          id: 'java-3-1',
          number: '3.1',
          title: 'Java I/O Streams, Hierarchy & AutoCloseable Resource Safety',
          description:
            'Concept of streams, competitive programming motivation, System.in/out/err, byte vs. character base classes, Scanner vs. InputStream, and try-with-resources.',
          status: 'published',
          noteSlug: 'java-io-streams-hierarchy-and-autocloseable',
          readTime: '09m read',
          topics: ['java', 'file-handling', 'java-io', 'streams', 'autocloseable'],
        },
        {
          id: 'java-3-2',
          number: '3.2',
          title: 'Reading Character Data: InputStreamReader, FileReader & BufferedReader',
          description:
            'Byte-to-character conversion with InputStreamReader, reading note.txt character-by-character with FileReader, and fast line-by-line input with BufferedReader.readLine().',
          status: 'published',
          noteSlug: 'java-reading-character-data-inputstreamreader-filereader-bufferedreader',
          readTime: '09m read',
          topics: ['java', 'file-handling', 'java-io', 'bufferedreader', 'fast-io'],
        },
        {
          id: 'java-3-3',
          number: '3.3',
          title: 'Writing Character Data & File Management with the File Class',
          description:
            'OutputStreamWriter and overloaded write(), FileWriter overwrite vs. append mode, BufferedWriter.newLine(), and creating, reading Unicode text, and deleting files with java.io.File.',
          status: 'published',
          noteSlug: 'java-writing-character-data-and-file-class-lifecycle',
          readTime: '10m read',
          topics: ['java', 'file-handling', 'java-io', 'filewriter', 'unicode'],
        },
      ],
    },
    {
      id: 'java-mod-04',
      number: '04',
      title: 'Java 8',
      description:
        'Essential Java 8 language & interview deep dives: default and static methods in interfaces, backward compatibility, Diamond Problem resolution, class precedence, method hiding, and Object method restrictions.',
      lessons: [
        {
          id: 'java-4-1',
          number: '4.1',
          title: 'Default Methods in Interfaces',
          description:
            'Concrete interface implementations using the default keyword, backward compatibility via Payment refund & java.util.List, overriding defaults, resolving Diamond Problem conflicts with Interface.super, class-vs-interface precedence, and Object.equals() rules.',
          status: 'published',
          noteSlug: 'java-8-default-methods-in-interfaces',
          readTime: '08m read',
          topics: ['java', 'java-8', 'java-core', 'interfaces', 'default-methods'],
        },
        {
          id: 'java-4-2',
          number: '4.2',
          title: 'Static Methods in Interfaces',
          description:
            'Interface-owned helper and validation methods using static (Payment.isValidAmount & logTime), why child classes cannot inherit or override them (method hiding), static-to-static vs. default call rules, mandatory bodies, and InterfaceName.method() invocation.',
          status: 'published',
          noteSlug: 'java-8-static-methods-in-interfaces',
          readTime: '07m read',
          topics: ['java', 'java-8', 'java-core', 'interfaces', 'static-methods'],
        },
        {
          id: 'java-4-3',
          number: '4.3',
          title: 'Functional Interfaces & Lambdas',
          description:
            'Single abstract method contracts with @FunctionalInterface, shrinking Vehicle child classes and anonymous inner classes into lambda expressions, and direct lambda syntax rules across Greeting, Task, Square, and Calculator.',
          status: 'published',
          noteSlug: 'java-8-functional-interfaces-and-lambda-expressions',
          readTime: '08m read',
          topics: ['java', 'java-8', 'java-core', 'functional-interfaces', 'lambdas'],
        },
        {
          id: 'java-4-4',
          number: '4.4',
          title: 'Predicate, Function, Consumer & Supplier',
          description:
            'Deep dive into java.util.function predefined interfaces—Predicate (test), Function (apply), Consumer (accept), and Supplier (get)—with step-by-step lambda simplifications and Streams API mapping.',
          status: 'published',
          noteSlug: 'java-8-predicate-function-consumer-supplier',
          readTime: '06m read',
          topics: ['java', 'java-8', 'java-core', 'functional-interfaces', 'lambdas'],
        },
      ],
    },
  ],
};
