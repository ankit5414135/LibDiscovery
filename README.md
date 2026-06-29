# 📚 LibDiscovery

### Integrated Academic Search & Recommendation Engine

**B.Tech 4th Semester – Data Structures Project**

---

## 🎯 Project Overview

LibDiscovery is a Library Management and Academic Search System that demonstrates 8 Data Structures in a real-world application. Students can search, borrow, reserve, and get topic-based book recommendations. Admins can manage the full library.

**No AI, No Database, No Cloud — Just Data Structures.**

---

## 🗂️ Project Structure

```
LibDiscovery/
├── index.html                 # Landing page
├── login.html                 # Login page (Admin + Student)
├── admin_dashboard.html       # Admin dashboard
├── student_dashboard.html     # Student dashboard
├── README.md
│
├── assets/
│   ├── css/
│   │   ├── common.css         # Shared CSS variables & components
│   │   ├── landing.css        # Landing page styles
│   │   ├── login.css          # Login page styles
│   │   └── dashboard.css      # Dashboard styles
│   └── js/
│       ├── data.js            # Data store + all DS implementations (JS)
│       ├── landing.js         # Landing page interactivity
│       ├── admin.js           # Admin dashboard logic
│       └── student.js         # Student dashboard logic
│
├── src/
│   └── Library.cpp            # Main C++ implementation
│
├── include/
│   └── LibDiscovery.h         # All C++ class declarations & DS implementations
│
├── data/
│   ├── books.txt              # Book records (pipe-separated)
│   ├── students.txt           # Student records
│   ├── borrow.txt             # Borrow history
│   ├── reservation.txt        # Reservation queue
│   └── history.txt            # Search history
│
└── documentation/
    └── report.html            # Complete project documentation
```

---

## 🔧 Data Structures Implemented

| #   | Data Structure  | Used For                        | Complexity           |
| --- | --------------- | ------------------------------- | -------------------- |
| 1   | **Array**       | Dashboard statistics            | O(1) access          |
| 2   | **Linked List** | Borrow history chain            | O(1) insert          |
| 3   | **Stack**       | Search history + Undo           | O(1) push/pop        |
| 4   | **Queue**       | Reservation waiting list (FIFO) | O(1) enqueue/dequeue |
| 5   | **Hash Map**    | Fast book/student lookup        | O(1) avg             |
| 6   | **BST**         | Sorted search by Book ID        | O(log n)             |
| 7   | **Graph**       | Topic recommendation (BFS)      | O(V+E)               |
| 8   | **Min Heap**    | Priority reservation display    | O(log n)             |

---

## 🚀 How to Run

### Frontend (Web UI)

Simply open `index.html` in any modern browser. No server required.

```
Login Credentials:
Admin    → admin / admin123
Student  → student1 / pass123
```

### C++ Backend (Console)

```bash
# Compile
g++ -std=c++17 -o libdiscovery src/Library.cpp

# Run
./libdiscovery
```

---

## 💡 Key Features

- **Smart Search** – BST for O(log n) ID search, linear for multi-field search
- **Graph Recommendations** – BFS on topic knowledge graph, not AI
- **Fair Reservations** – FIFO Queue ensures fairness
- **Search History** – Stack with undo functionality
- **Priority Display** – Min Heap shows highest-priority reservations first
- **Fast Lookup** – Hash Map for O(1) book and student access
- **File Persistence** – All data in .txt files, no database
- **Dark/Light Mode** – Toggle in UI
- **Role-based Access** – Separate Admin and Student dashboards

---

## 🎨 UI Features

- Dark theme with gradient accents
- Smooth loading animations
- Splash screen
- Responsive layout
- Sidebar navigation
- Statistics cards with animated counters
- Professional data tables
- Toast notifications
- Modal dialogs

---

## 🧪 How Recommendations Work

```
Student searches: "BST"
        ↓
Find "BST" node in topic graph
        ↓
BFS traversal from BST:
  Level 1: Trees, Binary Tree, AVL Tree
  Level 2: Heap, Red-Black Tree, Data Structures
        ↓
Match related topics → Books
        ↓
Return recommended book list
```

---

## 📊 Technologies Used

| Layer    | Technology                    |
| -------- | ----------------------------- |
| Backend  | C++17, OOP, STL               |
| Storage  | Text files (.txt)             |
| Frontend | HTML5, CSS3, JavaScript (ES6) |
| Fonts    | Space Grotesk, JetBrains Mono |
| Icons    | Font Awesome 6                |

---

## 📝 Notes for Viva

1. **Why Stack for search history?** – LIFO: most recent search should be on top, matches "undo" semantics
2. **Why Queue for reservations?** – FIFO: first student to reserve should get the book first (fair)
3. **Why BST instead of Array for search?** – BST gives O(log n) vs O(n) for linear scan
4. **Why Hash Map for book lookup?** – O(1) average case vs O(n) linear search
5. **Why Graph for recommendations?** – Topics naturally form a network; BFS finds "closest" related topics
6. **Why Min Heap for priority?** – Efficient way to always find the highest-priority reservation

---

_B.Tech 4th Semester – Data Structures & Algorithms – CSE Department_
