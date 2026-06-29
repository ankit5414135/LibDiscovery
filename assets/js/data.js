// =========================================
// LibDiscovery – Data Store
// Simulates C++ File I/O (books.txt, students.txt, etc.)
// =========================================

const LibStore = (function () {

  // ---- INITIAL DATA (auto-generated sample data) ----

  const DEFAULT_BOOKS = [
    { id: 'B001', title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest', isbn: '978-0262033848', category: 'Data Structures', year: 2009, available: true, copies: 3, reserved: 0, priority: 1, cover: '📘' },
    { id: 'B002', title: 'Data Structures and Algorithms in C++', author: 'Michael Goodrich', isbn: '978-0470383278', category: 'Data Structures', year: 2011, available: true, copies: 2, reserved: 1, priority: 2, cover: '📗' },
    { id: 'B003', title: 'The C++ Programming Language', author: 'Bjarne Stroustrup', isbn: '978-0321563842', category: 'C++', year: 2013, available: false, copies: 1, reserved: 2, priority: 3, cover: '📙' },
    { id: 'B004', title: 'Effective C++', author: 'Scott Meyers', isbn: '978-0321334879', category: 'C++', year: 2005, available: true, copies: 2, reserved: 0, priority: 1, cover: '📕' },
    { id: 'B005', title: 'Design Patterns', author: 'Gang of Four', isbn: '978-0201633610', category: 'OOP', year: 1994, available: true, copies: 2, reserved: 1, priority: 2, cover: '📘' },
    { id: 'B006', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Software Engineering', year: 2008, available: false, copies: 1, reserved: 3, priority: 4, cover: '📗' },
    { id: 'B007', title: 'Operating System Concepts', author: 'Abraham Silberschatz', isbn: '978-1119800361', category: 'Operating Systems', year: 2018, available: true, copies: 3, reserved: 0, priority: 1, cover: '📙' },
    { id: 'B008', title: 'Computer Networks', author: 'Andrew Tanenbaum', isbn: '978-0132126953', category: 'Networking', year: 2011, available: true, copies: 2, reserved: 0, priority: 1, cover: '📕' },
    { id: 'B009', title: 'Database System Concepts', author: 'Abraham Silberschatz', isbn: '978-0078022159', category: 'Database', year: 2019, available: false, copies: 2, reserved: 2, priority: 3, cover: '📘' },
    { id: 'B010', title: 'Artificial Intelligence: A Modern Approach', author: 'Stuart Russell', isbn: '978-0134610993', category: 'AI/ML', year: 2020, available: true, copies: 2, reserved: 1, priority: 2, cover: '📗' },
    { id: 'B011', title: 'Computer Organization and Design', author: 'David Patterson', isbn: '978-0128017333', category: 'Computer Architecture', year: 2017, available: true, copies: 1, reserved: 0, priority: 1, cover: '📙' },
    { id: 'B012', title: 'Discrete Mathematics', author: 'Kenneth Rosen', isbn: '978-0073383095', category: 'Mathematics', year: 2018, available: true, copies: 3, reserved: 0, priority: 1, cover: '📕' },
    { id: 'B013', title: 'Graph Theory with Applications', author: 'J.A. Bondy', isbn: '978-0444194510', category: 'Mathematics', year: 1976, available: false, copies: 1, reserved: 1, priority: 2, cover: '📘' },
    { id: 'B014', title: 'Algorithm Design', author: 'Jon Kleinberg', isbn: '978-0321295354', category: 'Data Structures', year: 2005, available: true, copies: 2, reserved: 0, priority: 1, cover: '📗' },
    { id: 'B015', title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '978-0135957059', category: 'Software Engineering', year: 2019, available: true, copies: 1, reserved: 0, priority: 1, cover: '📙' },
    { id: 'B016', title: 'Head First Design Patterns', author: 'Eric Freeman', isbn: '978-0596007126', category: 'OOP', year: 2004, available: true, copies: 2, reserved: 0, priority: 1, cover: '📕' },
    { id: 'B017', title: 'Linear Algebra Done Right', author: 'Sheldon Axler', isbn: '978-3319110790', category: 'Mathematics', year: 2015, available: true, copies: 2, reserved: 0, priority: 1, cover: '📘' },
    { id: 'B018', title: 'Compilers: Principles, Techniques', author: 'Alfred Aho', isbn: '978-0321486813', category: 'Compilers', year: 2006, available: false, copies: 1, reserved: 2, priority: 3, cover: '📗' },
    { id: 'B019', title: 'Software Engineering', author: 'Ian Sommerville', isbn: '978-0133943030', category: 'Software Engineering', year: 2015, available: true, copies: 2, reserved: 0, priority: 1, cover: '📙' },
    { id: 'B020', title: 'Probability and Statistics for Engineers', author: 'Walpole', isbn: '978-0321629111', category: 'Mathematics', year: 2012, available: true, copies: 3, reserved: 0, priority: 1, cover: '📕' },
  ];

  const DEFAULT_STUDENTS = [
    { id: 'S001', username: 'student1', name: 'Rahul Sharma', email: 'rahul@college.edu', roll: '21CS001', branch: 'CSE', semester: 4, phone: '9876543210', borrowed: ['B003', 'B006'], reserved: ['B009'], favorites: ['B001', 'B002'], history: ['B001', 'B005', 'B010'] },
    { id: 'S002', username: 'student2', name: 'Priya Singh', email: 'priya@college.edu', roll: '21CS002', branch: 'CSE', semester: 4, phone: '9876543211', borrowed: ['B009'], reserved: [], favorites: ['B004', 'B007'], history: ['B003', 'B007', 'B012'] },
    { id: 'S003', username: 'student3', name: 'Arjun Verma', email: 'arjun@college.edu', roll: '21CS003', branch: 'CSE', semester: 4, phone: '9876543212', borrowed: ['B018'], reserved: ['B013'], favorites: ['B010'], history: ['B002', 'B006'] },
    { id: 'S004', username: 'student4', name: 'Anjali Gupta', email: 'anjali@college.edu', roll: '21CS004', branch: 'CSE', semester: 4, phone: '9876543213', borrowed: [], reserved: ['B006'], favorites: [], history: ['B001'] },
    { id: 'S005', username: 'student5', name: 'Karan Mehta', email: 'karan@college.edu', roll: '21CS005', branch: 'CSE', semester: 4, phone: '9876543214', borrowed: ['B006'], reserved: [], favorites: ['B015'], history: ['B004', 'B005', 'B016'] },
  ];

  const DEFAULT_BORROW = [
    { id: 'BRW001', bookId: 'B003', studentId: 'S001', studentName: 'Rahul Sharma', bookTitle: 'The C++ Programming Language', borrowDate: '2024-03-01', dueDate: '2024-03-15', status: 'active' },
    { id: 'BRW002', bookId: 'B006', studentId: 'S001', studentName: 'Rahul Sharma', bookTitle: 'Clean Code', borrowDate: '2024-03-05', dueDate: '2024-03-19', status: 'active' },
    { id: 'BRW003', bookId: 'B009', studentId: 'S002', studentName: 'Priya Singh', bookTitle: 'Database System Concepts', borrowDate: '2024-03-08', dueDate: '2024-03-22', status: 'active' },
    { id: 'BRW004', bookId: 'B018', studentId: 'S003', studentName: 'Arjun Verma', bookTitle: 'Compilers: Principles, Techniques', borrowDate: '2024-02-25', dueDate: '2024-03-11', status: 'overdue' },
    { id: 'BRW005', bookId: 'B006', studentId: 'S005', studentName: 'Karan Mehta', bookTitle: 'Clean Code', borrowDate: '2024-03-10', dueDate: '2024-03-24', status: 'active' },
    { id: 'BRW006', bookId: 'B001', studentId: 'S001', studentName: 'Rahul Sharma', bookTitle: 'Introduction to Algorithms', borrowDate: '2024-02-01', dueDate: '2024-02-15', status: 'returned' },
  ];

  const DEFAULT_RESERVATIONS = [
    { id: 'RES001', bookId: 'B003', studentId: 'S002', studentName: 'Priya Singh', bookTitle: 'The C++ Programming Language', reservedDate: '2024-03-09', priority: 1 },
    { id: 'RES002', bookId: 'B003', studentId: 'S004', studentName: 'Anjali Gupta', bookTitle: 'The C++ Programming Language', reservedDate: '2024-03-10', priority: 2 },
    { id: 'RES003', bookId: 'B006', studentId: 'S003', studentName: 'Arjun Verma', bookTitle: 'Clean Code', reservedDate: '2024-03-07', priority: 1 },
    { id: 'RES004', bookId: 'B009', studentId: 'S001', studentName: 'Rahul Sharma', bookTitle: 'Database System Concepts', reservedDate: '2024-03-11', priority: 1 },
    { id: 'RES005', bookId: 'B013', studentId: 'S003', studentName: 'Arjun Verma', bookTitle: 'Graph Theory with Applications', reservedDate: '2024-03-06', priority: 1 },
    { id: 'RES006', bookId: 'B018', studentId: 'S004', studentName: 'Anjali Gupta', bookTitle: 'Compilers: Principles, Techniques', reservedDate: '2024-03-08', priority: 1 },
    { id: 'RES007', bookId: 'B018', studentId: 'S002', studentName: 'Priya Singh', bookTitle: 'Compilers: Principles, Techniques', reservedDate: '2024-03-09', priority: 2 },
  ];

  const DEFAULT_ACTIVITIES = [
    { text: '<strong>Rahul Sharma</strong> borrowed "Introduction to Algorithms"', time: '2 min ago', type: 'borrow' },
    { text: '<strong>Priya Singh</strong> returned "Operating System Concepts"', time: '15 min ago', type: 'return' },
    { text: '<strong>Admin</strong> added new book "Algorithm Design"', time: '1 hr ago', type: 'add' },
    { text: '<strong>Arjun Verma</strong> reserved "Compilers"', time: '2 hr ago', type: 'reserve' },
    { text: '<strong>Anjali Gupta</strong> searched for "Graph Theory"', time: '3 hr ago', type: 'search' },
  ];

  // Load from localStorage or use defaults
  function load(key, def) {
    try { return JSON.parse(localStorage.getItem('ld_' + key)) || def; }
    catch { return def; }
  }
  function save(key, data) {
    localStorage.setItem('ld_' + key, JSON.stringify(data));
  }

  let books = load('books', DEFAULT_BOOKS);
  let students = load('students', DEFAULT_STUDENTS);
  let borrows = load('borrows', DEFAULT_BORROW);
  let reservations = load('reservations', DEFAULT_RESERVATIONS);
  let activities = load('activities', DEFAULT_ACTIVITIES);

  function persist() {
    save('books', books); save('students', students);
    save('borrows', borrows); save('reservations', reservations);
    save('activities', activities);
  }

  function addActivity(text) {
    activities.unshift({ text, time: 'just now', type: 'info' });
    if (activities.length > 20) activities.pop();
    persist();
  }

  return {
    getBooks: () => [...books],
    getStudents: () => [...students],
    getBorrows: () => [...borrows],
    getReservations: () => [...reservations],
    getActivities: () => [...activities],

    getBook: (id) => books.find(b => b.id === id),
    getStudent: (id) => students.find(s => s.id === id),
    getStudentByUsername: (u) => students.find(s => s.username === u),

    // Stats
    getStats: () => ({
      totalBooks: books.length,
      availableBooks: books.filter(b => b.available).length,
      borrowedBooks: borrows.filter(b => b.status === 'active').length,
      overdueBooks: borrows.filter(b => b.status === 'overdue').length,
      reservedBooks: reservations.length,
      totalStudents: students.length,
    }),

    // Add Book
    addBook: (book) => {
      book.id = 'B' + String(books.length + 1).padStart(3, '0');
      books.push(book);
      persist();
      addActivity(`Admin added book "<strong>${book.title}</strong>"`);
    },

    // Update Book
    updateBook: (id, data) => {
      const i = books.findIndex(b => b.id === id);
      if (i !== -1) { books[i] = { ...books[i], ...data }; persist(); }
    },

    // Delete Book
    deleteBook: (id) => {
      books = books.filter(b => b.id !== id);
      persist();
      addActivity(`Admin deleted book ID ${id}`);
    },

    // Borrow
    borrowBook: (bookId, studentId) => {
      const b = books.find(b => b.id === bookId);
      const s = students.find(s => s.id === studentId);
      if (!b || !s || !b.available) return false;
      b.available = false;
      s.borrowed.push(bookId);
      const due = new Date(); due.setDate(due.getDate() + 14);
      borrows.push({
        id: 'BRW' + String(borrows.length + 1).padStart(3, '0'),
        bookId, studentId, studentName: s.name, bookTitle: b.title,
        borrowDate: new Date().toISOString().split('T')[0],
        dueDate: due.toISOString().split('T')[0], status: 'active'
      });
      s.history.push(bookId);
      persist();
      addActivity(`<strong>${s.name}</strong> borrowed "<strong>${b.title}</strong>"`);
      return true;
    },

    // Return
    returnBook: (bookId, studentId) => {
      const b = books.find(bk => bk.id === bookId);
      const s = students.find(st => st.id === studentId);
      if (!b || !s) return false;
      b.available = true;
      s.borrowed = s.borrowed.filter(id => id !== bookId);
      const borrow = borrows.find(br => br.bookId === bookId && br.studentId === studentId && br.status === 'active');
      if (borrow) borrow.status = 'returned';
      persist();
      addActivity(`<strong>${s.name}</strong> returned "<strong>${b.title}</strong>"`);
      return true;
    },

    // Reserve
    reserveBook: (bookId, studentId) => {
      const b = books.find(bk => bk.id === bookId);
      const s = students.find(st => st.id === studentId);
      if (!b || !s) return false;
      const existing = reservations.filter(r => r.bookId === bookId);
      reservations.push({
        id: 'RES' + String(reservations.length + 1).padStart(3, '0'),
        bookId, studentId, studentName: s.name, bookTitle: b.title,
        reservedDate: new Date().toISOString().split('T')[0],
        priority: existing.length + 1
      });
      s.reserved.push(bookId);
      b.reserved++;
      persist();
      addActivity(`<strong>${s.name}</strong> reserved "<strong>${b.title}</strong>"`);
      return true;
    },

    // Cancel Reservation
    cancelReservation: (bookId, studentId) => {
      const b = books.find(bk => bk.id === bookId);
      const s = students.find(st => st.id === studentId);
      reservations = reservations.filter(r => !(r.bookId === bookId && r.studentId === studentId));
      if (s) s.reserved = s.reserved.filter(id => id !== bookId);
      if (b && b.reserved > 0) b.reserved--;
      persist();
    },

    // Toggle Favorite
    toggleFavorite: (bookId, studentId) => {
      const s = students.find(st => st.id === studentId);
      if (!s) return;
      const idx = s.favorites.indexOf(bookId);
      if (idx === -1) s.favorites.push(bookId); else s.favorites.splice(idx, 1);
      persist();
    },

    addActivity,
    resetToDefaults: () => {
      books = [...DEFAULT_BOOKS]; students = [...DEFAULT_STUDENTS];
      borrows = [...DEFAULT_BORROW]; reservations = [...DEFAULT_RESERVATIONS];
      activities = [...DEFAULT_ACTIVITIES]; persist();
    }
  };
})();

// =========================================
// DATA STRUCTURES IMPLEMENTATIONS
// (JavaScript mirror of C++ implementations)
// =========================================

// 1. Stack – Recent Search History
class SearchStack {
  constructor(maxSize = 10) {
    this.stack = [];
    this.maxSize = maxSize;
  }
  push(item) {
    this.stack = this.stack.filter(x => x !== item); // no duplicates
    if (this.stack.length >= this.maxSize) this.stack.shift();
    this.stack.push(item);
  }
  pop() { return this.stack.pop(); }
  peek() { return this.stack[this.stack.length - 1]; }
  isEmpty() { return this.stack.length === 0; }
  toArray() { return [...this.stack].reverse(); } // most recent first
}

// 2. Queue – Reservation Queue (FIFO)
class ReservationQueue {
  constructor() { this.queue = []; }
  enqueue(item) { this.queue.push(item); }
  dequeue() { return this.queue.shift(); }
  peek() { return this.queue[0]; }
  isEmpty() { return this.queue.length === 0; }
  size() { return this.queue.length; }
}

// 3. BST – Book Search by ID
class BSTNode {
  constructor(book) { this.book = book; this.left = null; this.right = null; }
}
class BookBST {
  constructor() { this.root = null; }
  insert(book) { this.root = this._insert(this.root, book); }
  _insert(node, book) {
    if (!node) return new BSTNode(book);
    if (book.id < node.book.id) node.left = this._insert(node.left, book);
    else if (book.id > node.book.id) node.right = this._insert(node.right, book);
    return node;
  }
  search(id) { return this._search(this.root, id); }
  _search(node, id) {
    if (!node) return null;
    if (id === node.book.id) return node.book;
    if (id < node.book.id) return this._search(node.left, id);
    return this._search(node.right, id);
  }
  inorder() { const res = []; this._inorder(this.root, res); return res; }
  _inorder(node, res) { if (node) { this._inorder(node.left, res); res.push(node.book); this._inorder(node.right, res); } }
}

// 4. Hash Map – O(1) Book Lookup
class BookHashMap {
  constructor() { this.map = {}; }
  put(id, book) { this.map[id] = book; }
  get(id) { return this.map[id] || null; } // O(1) avg
  remove(id) { delete this.map[id]; }
  has(id) { return id in this.map; }
  size() { return Object.keys(this.map).length; }
}

// 5. Min Heap – Priority Reservation
class MinHeap {
  constructor() { this.heap = []; }
  insert(item) { this.heap.push(item); this._heapifyUp(this.heap.length - 1); }
  extractMin() {
    if (!this.heap.length) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) { this.heap[0] = last; this._heapifyDown(0); }
    return min;
  }
  _heapifyUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].priority <= this.heap[i].priority) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }
  _heapifyDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i, l = 2*i+1, r = 2*i+2;
      if (l < n && this.heap[l].priority < this.heap[smallest].priority) smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
  getAll() { return [...this.heap].sort((a,b) => a.priority - b.priority); }
}

// 6. Graph – Topic Recommendation (BFS)
class RecommendationGraph {
  constructor() {
    this.adj = {};
    this._buildGraph();
  }
  _buildGraph() {
    const edges = [
      // Data Structures subtopics
      ['Data Structures', 'Arrays'], ['Data Structures', 'Linked List'],
      ['Data Structures', 'Trees'], ['Data Structures', 'Graphs'],
      ['Data Structures', 'Hashing'], ['Data Structures', 'Sorting'],
      // Trees family
      ['Trees', 'BST'], ['Trees', 'AVL Tree'], ['Trees', 'Heap'],
      ['Trees', 'Binary Tree'], ['Trees', 'B-Tree'],
      ['BST', 'AVL Tree'], ['BST', 'Binary Tree'], ['BST', 'Heap'],
      ['AVL Tree', 'Red-Black Tree'], ['Heap', 'Priority Queue'],
      // Graphs family
      ['Graphs', 'BFS'], ['Graphs', 'DFS'], ['Graphs', 'Shortest Path'],
      ['BFS', 'DFS'], ['Shortest Path', 'Dijkstra'],
      // Algorithms
      ['Sorting', 'Quick Sort'], ['Sorting', 'Merge Sort'],
      ['Sorting', 'Heap Sort'], ['Heap Sort', 'Heap'],
      // Programming
      ['C++', 'OOP'], ['C++', 'STL'], ['OOP', 'Design Patterns'],
      ['STL', 'Data Structures'], ['STL', 'Algorithms'],
      // Math
      ['Mathematics', 'Discrete Mathematics'], ['Mathematics', 'Linear Algebra'],
      ['Discrete Mathematics', 'Graph Theory'], ['Graph Theory', 'Graphs'],
      // CS subjects
      ['Operating Systems', 'Process Management'], ['Operating Systems', 'Memory Management'],
      ['Database', 'SQL'], ['Database', 'Normalization'],
      ['Networking', 'TCP/IP'], ['AI/ML', 'Machine Learning'],
      // Cross links
      ['Data Structures', 'C++'], ['Data Structures', 'Algorithms'],
      ['Algorithms', 'Mathematics'], ['Computer Architecture', 'Operating Systems'],
    ];
    edges.forEach(([a, b]) => { this.addEdge(a, b); });
  }
  addEdge(a, b) {
    if (!this.adj[a]) this.adj[a] = [];
    if (!this.adj[b]) this.adj[b] = [];
    if (!this.adj[a].includes(b)) this.adj[a].push(b);
    if (!this.adj[b].includes(a)) this.adj[b].push(a);
  }
  // BFS from source – returns related topics (max depth 2)
  bfsRecommend(source, maxDepth = 2) {
    const visited = new Set([source]);
    const queue = [{ node: source, depth: 0 }];
    const recommended = [];
    while (queue.length) {
      const { node, depth } = queue.shift();
      if (depth > 0) recommended.push(node);
      if (depth < maxDepth && this.adj[node]) {
        for (const neighbor of this.adj[node]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push({ node: neighbor, depth: depth + 1 });
          }
        }
      }
    }
    return recommended;
  }
  // Find closest topic node for a book category
  findTopicMatch(category) {
    const keys = Object.keys(this.adj);
    const direct = keys.find(k => k.toLowerCase() === category.toLowerCase());
    if (direct) return direct;
    const partial = keys.find(k => k.toLowerCase().includes(category.toLowerCase()) || category.toLowerCase().includes(k.toLowerCase()));
    return partial || null;
  }
  // Get book recommendations for a given query/category
  getRecommendedBooks(query, allBooks, limit = 6) {
    const topicNode = this.findTopicMatch(query);
    if (!topicNode) {
      // fallback: category match
      return allBooks.filter(b => b.category.toLowerCase().includes(query.toLowerCase())).slice(0, limit);
    }
    const relatedTopics = this.bfsRecommend(topicNode);
    const scored = allBooks.map(book => {
      let score = 0;
      if (book.category === topicNode) score += 10;
      relatedTopics.forEach((topic, i) => {
        if (book.category.toLowerCase().includes(topic.toLowerCase()) ||
            book.title.toLowerCase().includes(topic.toLowerCase())) {
          score += Math.max(1, 5 - i);
        }
      });
      return { book, score };
    });
    return scored.filter(x => x.score > 0).sort((a,b) => b.score - a.score).slice(0, limit).map(x => x.book);
  }
}

// 7. Linked List – Borrow History
class HistoryNode {
  constructor(record) { this.record = record; this.next = null; }
}
class BorrowHistoryList {
  constructor() { this.head = null; this.size = 0; }
  prepend(record) { // O(1) insert at head
    const node = new HistoryNode(record);
    node.next = this.head;
    this.head = node;
    this.size++;
  }
  toArray() {
    const res = []; let cur = this.head;
    while (cur) { res.push(cur.record); cur = cur.next; }
    return res;
  }
}

// Global instances
window.searchStack = new SearchStack(10);
window.bookBST = new BookBST();
window.bookMap = new BookHashMap();
window.recGraph = new RecommendationGraph();
window.reservationHeap = new MinHeap();

// Populate BST and HashMap with books
LibStore.getBooks().forEach(book => {
  window.bookBST.insert(book);
  window.bookMap.put(book.id, book);
});

// Populate heap with reservations (by priority)
LibStore.getReservations().forEach(r => {
  window.reservationHeap.insert(r);
});

// Session helper
function getSession() {
  try { return JSON.parse(sessionStorage.getItem('ld_user')); } catch { return null; }
}
function requireAuth(role) {
  const s = getSession();
  if (!s) { window.location.href = 'login.html'; return null; }
  if (role && s.role !== role) { window.location.href = 'login.html'; return null; }
  return s;
}
function logout() {
  sessionStorage.removeItem('ld_user');
  window.location.href = 'login.html';
}

// Toast helper
function showToast(msg, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = '.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Theme
function toggleTheme() {
  document.getElementById('body').classList.toggle('light-mode');
  const icon = document.getElementById('themeIcon');
  if (icon) icon.className = document.getElementById('body').classList.contains('light-mode') ? 'fas fa-sun' : 'fas fa-moon';
}
