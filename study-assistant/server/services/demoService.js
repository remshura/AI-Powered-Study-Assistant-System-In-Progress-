import crypto from 'crypto';

const id = () => crypto.randomBytes(12).toString('hex');
const now = () => new Date().toISOString();

const demoUser = {
  _id: id(),
  name: 'Alex Johnson',
  email: 'alex@university.edu',
  avatar: '',
  studyStreak: 7,
  totalStudyMinutes: 420,
  createdAt: now(),
};

const sampleSummary = `## Overview
This material covers the fundamental concepts of **Data Structures and Algorithms**, focusing on their practical applications in software engineering.

## Key Concepts
- **Arrays & Linked Lists** — Linear data structures with O(1) vs O(n) access trade-offs
- **Stacks & Queues** — LIFO and FIFO structures used in parsing, BFS, and task scheduling
- **Binary Search Trees** — Hierarchical structure enabling O(log n) search, insert, and delete
- **Hash Tables** — Key-value mapping with amortized O(1) operations via hashing
- **Graphs** — Vertices and edges modeling relationships; traversed via BFS/DFS

## Important Definitions
- **Time Complexity**: A measure of how an algorithm's runtime scales with input size
- **Space Complexity**: The memory an algorithm requires relative to input size
- **Big-O Notation**: Upper bound describing worst-case growth rate

## Relationships
Binary Search Trees are a specialized form of graphs (specifically, directed acyclic graphs). Hash tables can be used to optimize graph algorithms like Dijkstra's by providing O(1) priority queue updates.`;

const sampleRawText = `Data Structures and Algorithms - Chapter 5

Introduction to Data Structures
A data structure is a particular way of organizing and storing data in a computer so that it can be accessed and modified efficiently. More precisely, a data structure is a collection of data values, the relationships among them, and the functions or operations that can be applied to the data.

Arrays
An array is a collection of items stored at contiguous memory locations. The idea is to store multiple items of the same type together. This makes it easier to calculate the position of each element by simply adding an offset to a base value.

Time complexity:
- Access: O(1)
- Search: O(n)
- Insertion: O(n)
- Deletion: O(n)

Linked Lists
A linked list is a linear data structure where each element is a separate object. Each element (node) of a list is comprising of two items - the data and a reference to the next node.

Types of Linked Lists:
1. Singly Linked List — Navigation is forward only
2. Doubly Linked List — Forward and backward navigation
3. Circular Linked List — Last element linked to the first

Stacks
A stack is an abstract data type that serves as a collection of elements with two main operations: Push and Pop. It follows the Last In First Out (LIFO) principle.

Applications: Function call management, expression evaluation, undo mechanisms

Queues
A queue is an abstract data type that follows the First In First Out (FIFO) principle. Elements are added at the rear and removed from the front.

Applications: CPU scheduling, BFS traversal, print job management

Binary Search Trees
A binary search tree is a node-based binary tree data structure which has the following properties:
- The left subtree of a node contains only nodes with keys lesser than the node's key
- The right subtree of a node contains only nodes with keys greater than the node's key
- The left and right subtree each must also be a binary search tree

Hash Tables
A hash table is a data structure that implements an associative array, a structure that can map keys to values. It uses a hash function to compute an index into an array of buckets, from which the desired value can be found.

Collision Resolution:
- Separate Chaining
- Open Addressing (Linear Probing, Quadratic Probing)

Graph Data Structures
A graph is a non-linear data structure consisting of vertices (nodes) and edges. Graphs are used to represent networks, social connections, maps, and many other relationships.

Graph Traversal:
- Breadth-First Search (BFS): Uses a queue, explores neighbors first
- Depth-First Search (DFS): Uses a stack, explores depth first

Algorithm Complexity
Big-O notation describes the upper bound of time complexity. Common complexities from fastest to slowest:
O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)`;

const sampleQuestions = [
  {
    question: 'What is the time complexity of accessing an element in an array by index?',
    options: ['O(n)', 'O(1)', 'O(log n)', 'O(n log n)'],
    correctAnswer: 1,
    explanation: 'Arrays provide constant-time O(1) access because elements are stored in contiguous memory, allowing direct calculation of any element\'s address using the base address and index offset.',
  },
  {
    question: 'Which data structure follows the LIFO (Last In, First Out) principle?',
    options: ['Queue', 'Array', 'Stack', 'Linked List'],
    correctAnswer: 2,
    explanation: 'A Stack follows LIFO — the last element pushed onto the stack is the first one to be popped off. Think of a stack of plates.',
  },
  {
    question: 'What traversal algorithm uses a queue as its underlying data structure?',
    options: ['Depth-First Search', 'Binary Search', 'Breadth-First Search', 'Merge Sort'],
    correctAnswer: 2,
    explanation: 'BFS uses a queue to explore all neighbors at the current depth before moving to nodes at the next depth level.',
  },
  {
    question: 'Which collision resolution technique stores multiple elements in the same bucket using a linked list?',
    options: ['Open Addressing', 'Linear Probing', 'Separate Chaining', 'Quadratic Probing'],
    correctAnswer: 2,
    explanation: 'Separate Chaining handles collisions by maintaining a linked list at each bucket. When two keys hash to the same index, the new element is appended to that bucket\'s list.',
  },
  {
    question: 'What property must a Binary Search Tree satisfy?',
    options: [
      'All nodes must have exactly two children',
      'Left subtree keys < node key < right subtree keys',
      'The tree must be perfectly balanced',
      'All leaf nodes must be at the same level',
    ],
    correctAnswer: 1,
    explanation: 'A BST requires that for every node, all keys in its left subtree are smaller and all keys in its right subtree are larger. This enables efficient O(log n) search on balanced trees.',
  },
];

const chatResponses = {
  default: `Great question! Based on your study material, here are the key points to understand:

**Data structures** are ways to organize data for efficient access and modification. The main ones covered are:

1. **Arrays** — Best for random access (O(1)) but expensive to insert/delete
2. **Linked Lists** — Better for frequent insertions but slower access (O(n))
3. **Trees & Graphs** — For hierarchical and network-like relationships

Would you like me to dive deeper into any of these?`,
  summary: `Here's a focused summary of the key concepts:

- **Linear structures** (arrays, linked lists, stacks, queues) store data sequentially
- **Non-linear structures** (trees, graphs) capture hierarchical/network relationships
- **Hash tables** provide near-constant time lookups using hash functions
- **Algorithm complexity** is measured using Big-O notation

The most important takeaway: choosing the right data structure depends on your access pattern — frequent reads favor arrays, frequent writes favor linked lists.`,
  plan: `Here's a study plan I'd recommend for this material:

**Day 1-2: Foundations**
- Review arrays and linked lists
- Practice implementing basic operations
- Compare time complexities

**Day 3-4: Abstract Data Types**
- Study stacks and queues
- Implement using both arrays and linked lists
- Solve 3-5 problems using each

**Day 5-6: Trees & Hashing**
- Understand BST properties and operations
- Learn hash table collision resolution
- Practice tree traversal (inorder, preorder, postorder)

**Day 7: Graphs & Review**
- Study BFS and DFS algorithms
- Review all Big-O complexities
- Take the generated quiz to test yourself!`,
  hard: `Let me break down the hardest concept — **Hash Table collision resolution** — in simple terms:

Imagine a library where books are shelved by the first letter of the author's last name. If two authors both start with "S", you have a **collision**.

**Separate Chaining**: Put a small bookshelf at each letter slot. Multiple "S" books just stack on that shelf. Easy but uses extra space.

**Open Addressing**: If the "S" slot is taken, try the next empty slot ("T", "U", etc.). Saves space but can cluster.

The hash function is like your filing rule — a good one spreads books evenly across all shelves!`,
};

const store = {
  documents: [],
  quizzes: [],
  chatSessions: [],
};

function initDemoData() {
  const docId = id();
  store.documents = [{
    _id: docId,
    userId: demoUser._id,
    title: 'Data Structures & Algorithms — Chapter 5',
    originalName: 'dsa-chapter5.pdf',
    fileType: 'pdf',
    rawText: sampleRawText,
    summary: sampleSummary,
    keyTopics: ['Arrays', 'Linked Lists', 'Binary Search Trees', 'Hash Tables', 'Graphs'],
    wordCount: sampleRawText.split(/\s+/).length,
    status: 'ready',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  }];

  const quizId = id();
  store.quizzes = [{
    _id: quizId,
    userId: demoUser._id,
    documentId: docId,
    title: 'Quiz: Data Structures & Algorithms — Chapter 5',
    questions: sampleQuestions,
    attempts: [{ score: 3, total: 5, answers: [1, 2, 2, 0, 1], completedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString() }],
    bestScore: 3,
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  }];
}

initDemoData();

function getChatReply(message) {
  const lower = message.toLowerCase();
  if (lower.includes('summarize') || lower.includes('summary') || lower.includes('key concepts'))
    return chatResponses.summary;
  if (lower.includes('study plan') || lower.includes('plan'))
    return chatResponses.plan;
  if (lower.includes('hardest') || lower.includes('difficult') || lower.includes('explain') || lower.includes('simply'))
    return chatResponses.hard;
  return chatResponses.default;
}

export { demoUser, store, id, sampleQuestions, sampleSummary, sampleRawText, getChatReply };
