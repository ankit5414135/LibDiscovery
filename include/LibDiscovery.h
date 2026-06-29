// ============================================================
// LibDiscovery – Library Management System
// File: include/LibDiscovery.h
// Data Structures Project – B.Tech 4th Semester CSE
// ============================================================
//
// Data Structures Used:
//   1. Array        – Dashboard statistics storage
//   2. Linked List  – Borrow history chain
//   3. Stack        – Recent search history / Undo
//   4. Queue        – Book reservation (FIFO waiting list)
//   5. Hash Map     – Fast book/student lookup O(1)
//   6. BST          – Sorted book search by ID O(log n)
//   7. Graph        – Topic recommendation (BFS/DFS)
//   8. Min Heap     – Priority-based reservation display
// ============================================================

#pragma once
#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <stack>
#include <map>
#include <unordered_map>
#include <set>
#include <fstream>
#include <sstream>
#include <algorithm>
#include <iomanip>
#include <ctime>
using namespace std;

// ============================================================
// STRUCT: Book
// ============================================================
struct Book {
    string id;
    string title;
    string author;
    string isbn;
    string category;
    int year;
    int copies;
    int availableCopies;
    int reservedCount;
    bool available;

    Book() : year(0), copies(1), availableCopies(1), reservedCount(0), available(true) {}

    Book(string id, string title, string author, string isbn,
         string category, int year, int copies)
        : id(id), title(title), author(author), isbn(isbn),
          category(category), year(year), copies(copies),
          availableCopies(copies), reservedCount(0), available(true) {}

    // Serialize to string for file storage
    string serialize() const {
        return id + "|" + title + "|" + author + "|" + isbn + "|" +
               category + "|" + to_string(year) + "|" +
               to_string(copies) + "|" + to_string(availableCopies) + "|" +
               to_string(reservedCount) + "|" + (available ? "1" : "0");
    }

    // Deserialize from string
    static Book deserialize(const string& line) {
        Book b;
        stringstream ss(line);
        string token;
        vector<string> parts;
        while (getline(ss, token, '|')) parts.push_back(token);
        if (parts.size() >= 10) {
            b.id = parts[0]; b.title = parts[1]; b.author = parts[2];
            b.isbn = parts[3]; b.category = parts[4];
            b.year = stoi(parts[5]); b.copies = stoi(parts[6]);
            b.availableCopies = stoi(parts[7]);
            b.reservedCount = stoi(parts[8]);
            b.available = (parts[9] == "1");
        }
        return b;
    }

    void display() const {
        cout << left
             << setw(8)  << id
             << setw(40) << title.substr(0, 38)
             << setw(25) << author.substr(0, 23)
             << setw(20) << category
             << setw(6)  << year
             << setw(4)  << availableCopies
             << (available ? " [Available]" : " [Borrowed]") << "\n";
    }
};

// ============================================================
// STRUCT: Student
// ============================================================
struct Student {
    string id;
    string username;
    string password;
    string name;
    string email;
    string roll;
    string branch;
    int semester;

    Student() : semester(0) {}
    Student(string id, string username, string password, string name,
            string email, string roll, string branch, int sem)
        : id(id), username(username), password(password), name(name),
          email(email), roll(roll), branch(branch), semester(sem) {}

    string serialize() const {
        return id + "|" + username + "|" + password + "|" + name + "|" +
               email + "|" + roll + "|" + branch + "|" + to_string(semester);
    }

    static Student deserialize(const string& line) {
        Student s;
        stringstream ss(line);
        string token;
        vector<string> parts;
        while (getline(ss, token, '|')) parts.push_back(token);
        if (parts.size() >= 8) {
            s.id = parts[0]; s.username = parts[1]; s.password = parts[2];
            s.name = parts[3]; s.email = parts[4]; s.roll = parts[5];
            s.branch = parts[6]; s.semester = stoi(parts[7]);
        }
        return s;
    }

    void display() const {
        cout << left << setw(8) << id << setw(20) << name
             << setw(12) << roll << setw(8) << branch
             << setw(4) << semester << username << "\n";
    }
};

// ============================================================
// STRUCT: BorrowRecord
// ============================================================
struct BorrowRecord {
    string id;
    string bookId;
    string studentId;
    string studentName;
    string bookTitle;
    string borrowDate;
    string dueDate;
    string status; // active, returned, overdue

    BorrowRecord() {}

    string serialize() const {
        return id + "|" + bookId + "|" + studentId + "|" +
               studentName + "|" + bookTitle + "|" +
               borrowDate + "|" + dueDate + "|" + status;
    }

    static BorrowRecord deserialize(const string& line) {
        BorrowRecord r;
        stringstream ss(line);
        string token;
        vector<string> parts;
        while (getline(ss, token, '|')) parts.push_back(token);
        if (parts.size() >= 8) {
            r.id = parts[0]; r.bookId = parts[1]; r.studentId = parts[2];
            r.studentName = parts[3]; r.bookTitle = parts[4];
            r.borrowDate = parts[5]; r.dueDate = parts[6]; r.status = parts[7];
        }
        return r;
    }
};

// ============================================================
// STRUCT: Reservation
// ============================================================
struct Reservation {
    string id;
    string bookId;
    string studentId;
    string studentName;
    string bookTitle;
    string reservedDate;
    int priority;

    Reservation() : priority(0) {}

    // For Min Heap comparison (lower priority number = higher priority)
    bool operator>(const Reservation& other) const {
        return priority > other.priority;
    }

    string serialize() const {
        return id + "|" + bookId + "|" + studentId + "|" +
               studentName + "|" + bookTitle + "|" +
               reservedDate + "|" + to_string(priority);
    }

    static Reservation deserialize(const string& line) {
        Reservation r;
        stringstream ss(line);
        string token;
        vector<string> parts;
        while (getline(ss, token, '|')) parts.push_back(token);
        if (parts.size() >= 7) {
            r.id = parts[0]; r.bookId = parts[1]; r.studentId = parts[2];
            r.studentName = parts[3]; r.bookTitle = parts[4];
            r.reservedDate = parts[5]; r.priority = stoi(parts[6]);
        }
        return r;
    }
};

// ============================================================
// DATA STRUCTURE 1: Array-based Statistics
// Usage: Store and display dashboard statistics
// Complexity: Access O(1), Update O(1)
// ============================================================
class StatsArray {
private:
    int stats[6]; // [totalBooks, available, borrowed, reserved, overdue, students]
    string labels[6] = {"Total Books","Available","Borrowed","Reserved","Overdue","Students"};
public:
    StatsArray() { fill(stats, stats + 6, 0); }

    void set(int index, int value) {
        if (index >= 0 && index < 6) stats[index] = value; // O(1)
    }
    int get(int index) const {
        return (index >= 0 && index < 6) ? stats[index] : -1; // O(1)
    }
    void display() const {
        cout << "\n===== Dashboard Statistics =====\n";
        for (int i = 0; i < 6; i++)
            cout << left << setw(18) << labels[i] << ": " << stats[i] << "\n";
        cout << "================================\n";
    }
};

// ============================================================
// DATA STRUCTURE 2: Linked List – Borrow History
// Usage: Store borrow records as a chain; O(1) insert at head
// Complexity: Insert O(1), Traverse O(n)
// ============================================================
struct HistNode {
    BorrowRecord data;
    HistNode* next;
    explicit HistNode(BorrowRecord r) : data(r), next(nullptr) {}
};

class BorrowHistoryList {
private:
    HistNode* head;
    int size;
public:
    BorrowHistoryList() : head(nullptr), size(0) {}

    // O(1) insert at head
    void prepend(const BorrowRecord& r) {
        HistNode* node = new HistNode(r);
        node->next = head;
        head = node;
        size++;
    }

    void display() const {
        cout << "\n----- Borrow History (Linked List) -----\n";
        HistNode* curr = head;
        int i = 1;
        while (curr) {
            cout << i++ << ". [" << curr->data.id << "] "
                 << curr->data.bookTitle << " by " << curr->data.studentName
                 << " | " << curr->data.borrowDate << " | " << curr->data.status << "\n";
            curr = curr->next;
        }
        if (!head) cout << "No history records.\n";
    }

    ~BorrowHistoryList() {
        while (head) { HistNode* tmp = head; head = head->next; delete tmp; }
    }
};

// ============================================================
// DATA STRUCTURE 3: Stack – Recent Search History & Undo
// Usage: LIFO – most recent search is on top
// Complexity: Push O(1), Pop O(1), Peek O(1)
// ============================================================
class SearchStack {
private:
    stack<string> stk;
    static const int MAX_SIZE = 10;
public:
    // O(1) push
    void push(const string& query) {
        if ((int)stk.size() >= MAX_SIZE) {
            // Remove bottom element (rebuild stack)
            stack<string> tmp;
            while (stk.size() > (size_t)(MAX_SIZE - 1)) {
                tmp.push(stk.top()); stk.pop();
            }
            stk = stack<string>();
            while (!tmp.empty()) { stk.push(tmp.top()); tmp.pop(); }
        }
        stk.push(query);
        cout << "[Stack] Pushed search: \"" << query << "\" | Size: " << stk.size() << "\n";
    }

    // O(1) pop
    string pop() {
        if (stk.empty()) return "";
        string top = stk.top(); stk.pop();
        cout << "[Stack] Undo search: \"" << top << "\"\n";
        return top;
    }

    string peek() const { return stk.empty() ? "" : stk.top(); }
    bool isEmpty() const { return stk.empty(); }

    void display() const {
        cout << "\n----- Recent Searches (Stack – LIFO) -----\n";
        stack<string> tmp = stk;
        int i = 1;
        while (!tmp.empty()) {
            cout << i++ << ". " << tmp.top() << "\n";
            tmp.pop();
        }
        if (stk.empty()) cout << "No search history.\n";
    }
};

// ============================================================
// DATA STRUCTURE 4: Queue – Reservation Waiting List
// Usage: FIFO – first student to reserve gets priority
// Complexity: Enqueue O(1), Dequeue O(1)
// ============================================================
class ReservationQueue {
private:
    queue<Reservation> q;
public:
    // O(1)
    void enqueue(const Reservation& r) {
        q.push(r);
        cout << "[Queue] Enqueued: " << r.studentName << " for \"" << r.bookTitle << "\"\n";
    }

    // O(1)
    Reservation dequeue() {
        Reservation r = q.front(); q.pop();
        cout << "[Queue] Dequeued: " << r.studentName << "\n";
        return r;
    }

    Reservation peek() const { return q.front(); }
    bool isEmpty() const { return q.empty(); }
    int size() const { return (int)q.size(); }

    void display() const {
        cout << "\n----- Reservation Queue (FIFO) -----\n";
        queue<Reservation> tmp = q;
        int pos = 1;
        while (!tmp.empty()) {
            cout << "Position " << pos++ << ": "
                 << tmp.front().studentName << " -> "
                 << tmp.front().bookTitle << "\n";
            tmp.pop();
        }
        if (q.empty()) cout << "Queue is empty.\n";
    }
};

// ============================================================
// DATA STRUCTURE 5: Hash Map – Fast Book & Student Lookup
// Usage: O(1) average lookup by ID
// Complexity: Insert O(1), Search O(1) avg, O(n) worst
// ============================================================
class BookHashMap {
private:
    unordered_map<string, Book> table; // STL hash map
public:
    // O(1) average
    void insert(const Book& book) { table[book.id] = book; }

    // O(1) average lookup
    Book* get(const string& id) {
        auto it = table.find(id);
        return (it != table.end()) ? &it->second : nullptr;
    }

    void remove(const string& id) { table.erase(id); }
    bool has(const string& id) const { return table.count(id) > 0; }
    int size() const { return (int)table.size(); }

    vector<Book> getAllBooks() const {
        vector<Book> books;
        for (auto& p : table) books.push_back(p.second);
        return books;
    }

    void display() const {
        cout << "\n----- Hash Map (Book Lookup Table) -----\n";
        cout << "Bucket count: " << table.bucket_count()
             << " | Books stored: " << table.size()
             << " | Load factor: " << fixed << setprecision(2) << table.load_factor() << "\n";
    }
};

// ============================================================
// DATA STRUCTURE 6: BST – Binary Search Tree for Books
// Usage: Sorted insertion and O(log n) search by Book ID
// Complexity: Insert O(log n), Search O(log n), avg case
// ============================================================
struct BSTNode {
    Book book;
    BSTNode* left;
    BSTNode* right;
    explicit BSTNode(Book b) : book(b), left(nullptr), right(nullptr) {}
};

class BookBST {
private:
    BSTNode* root;

    BSTNode* insert(BSTNode* node, const Book& book) {
        if (!node) return new BSTNode(book);
        if (book.id < node->book.id)       node->left  = insert(node->left, book);
        else if (book.id > node->book.id)  node->right = insert(node->right, book);
        return node;
    }

    BSTNode* search(BSTNode* node, const string& id) const {
        if (!node || node->book.id == id) return node;
        if (id < node->book.id) return search(node->left, id);
        return search(node->right, id);
    }

    void inorder(BSTNode* node, vector<Book>& result) const {
        if (!node) return;
        inorder(node->left, result);
        result.push_back(node->book);
        inorder(node->right, result);
    }

    void destroy(BSTNode* node) {
        if (!node) return;
        destroy(node->left); destroy(node->right); delete node;
    }

public:
    BookBST() : root(nullptr) {}

    void insert(const Book& book) {
        root = insert(root, book);
    }

    // O(log n) search
    Book* search(const string& id) {
        BSTNode* node = search(root, id);
        return node ? &node->book : nullptr;
    }

    // Inorder traversal = sorted by ID
    vector<Book> getSorted() const {
        vector<Book> result;
        inorder(root, result);
        return result;
    }

    void display() const {
        cout << "\n----- BST Inorder (Sorted by Book ID) -----\n";
        vector<Book> sorted;
        inorder(root, sorted);
        cout << left << setw(8) << "ID" << setw(40) << "Title"
             << setw(25) << "Author" << setw(20) << "Category" << "\n";
        cout << string(93, '-') << "\n";
        for (const auto& b : sorted) {
            cout << left << setw(8) << b.id
                 << setw(40) << b.title.substr(0, 38)
                 << setw(25) << b.author.substr(0, 23)
                 << setw(20) << b.category << "\n";
        }
    }

    ~BookBST() { destroy(root); }
};

// ============================================================
// DATA STRUCTURE 7: Graph – Topic Recommendation Engine
// Usage: BFS/DFS on knowledge graph to find related topics
// Complexity: BFS O(V+E) where V=topics, E=topic relations
// ============================================================
class RecommendationGraph {
private:
    map<string, vector<string>> adj; // adjacency list

    void addEdge(const string& a, const string& b) {
        adj[a].push_back(b);
        adj[b].push_back(a);
    }

public:
    RecommendationGraph() { buildGraph(); }

    void buildGraph() {
        // Core DS relationships
        addEdge("Data Structures", "Arrays");
        addEdge("Data Structures", "Linked List");
        addEdge("Data Structures", "Trees");
        addEdge("Data Structures", "Graphs");
        addEdge("Data Structures", "Hashing");
        addEdge("Data Structures", "Sorting");
        addEdge("Data Structures", "C++");

        // Tree family
        addEdge("Trees", "BST");
        addEdge("Trees", "AVL Tree");
        addEdge("Trees", "Heap");
        addEdge("Trees", "Binary Tree");
        addEdge("BST", "AVL Tree");
        addEdge("BST", "Binary Tree");
        addEdge("AVL Tree", "Red-Black Tree");
        addEdge("Heap", "Priority Queue");

        // Graph algorithms
        addEdge("Graphs", "BFS");
        addEdge("Graphs", "DFS");
        addEdge("Graphs", "Shortest Path");
        addEdge("BFS", "DFS");
        addEdge("Shortest Path", "Dijkstra");

        // Sorting
        addEdge("Sorting", "Quick Sort");
        addEdge("Sorting", "Merge Sort");
        addEdge("Sorting", "Heap Sort");
        addEdge("Heap Sort", "Heap");

        // Programming
        addEdge("C++", "OOP");
        addEdge("C++", "STL");
        addEdge("OOP", "Design Patterns");
        addEdge("STL", "Algorithms");

        // Math
        addEdge("Mathematics", "Discrete Mathematics");
        addEdge("Discrete Mathematics", "Graph Theory");
        addEdge("Graph Theory", "Graphs");

        // CS subjects
        addEdge("Data Structures", "Algorithms");
        addEdge("Algorithms", "Mathematics");
    }

    // BFS traversal from source – finds related topics
    // Complexity: O(V + E)
    vector<string> BFS(const string& source, int maxDepth = 2) {
        if (adj.find(source) == adj.end()) return {};

        map<string, bool> visited;
        map<string, int> depth;
        queue<string> q;
        vector<string> result;

        q.push(source);
        visited[source] = true;
        depth[source] = 0;

        cout << "[Graph BFS] Starting from: " << source << "\n";
        cout << "[Graph BFS] Queue order: ";

        while (!q.empty()) {
            string curr = q.front(); q.pop();
            cout << curr << " -> ";

            if (depth[curr] > 0) result.push_back(curr); // don't include source

            if (depth[curr] < maxDepth) {
                for (const string& neighbor : adj[curr]) {
                    if (!visited[neighbor]) {
                        visited[neighbor] = true;
                        depth[neighbor] = depth[curr] + 1;
                        q.push(neighbor);
                    }
                }
            }
        }
        cout << "END\n";
        return result;
    }

    // DFS traversal (alternative)
    // Complexity: O(V + E)
    void DFS(const string& source, set<string>& visited, vector<string>& result, int depth = 0, int maxDepth = 2) {
        if (visited.count(source) || depth > maxDepth) return;
        visited.insert(source);
        if (depth > 0) result.push_back(source);
        for (const string& neighbor : adj[source]) {
            DFS(neighbor, visited, result, depth + 1, maxDepth);
        }
    }

    vector<string> getRecommendations(const string& topic) {
        cout << "\n[Recommendation Graph] Finding topics related to: " << topic << "\n";
        return BFS(topic);
    }

    void displayGraph() const {
        cout << "\n----- Topic Recommendation Graph -----\n";
        for (const auto& node : adj) {
            cout << node.first << " -> ";
            for (size_t i = 0; i < node.second.size(); i++) {
                cout << node.second[i];
                if (i + 1 < node.second.size()) cout << ", ";
            }
            cout << "\n";
        }
    }
};

// ============================================================
// DATA STRUCTURE 8: Min Heap – Priority Reservations
// Usage: Extract book with highest priority (lowest number) first
// Complexity: Insert O(log n), Extract O(log n), Peek O(1)
// ============================================================
class ReservationHeap {
private:
    vector<Reservation> heap;

    // Heapify up after insert
    void heapifyUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (heap[parent].priority <= heap[i].priority) break;
            swap(heap[parent], heap[i]);
            i = parent;
        }
    }

    // Heapify down after extract
    void heapifyDown(int i) {
        int n = (int)heap.size();
        while (true) {
            int smallest = i, left = 2*i+1, right = 2*i+2;
            if (left  < n && heap[left].priority  < heap[smallest].priority) smallest = left;
            if (right < n && heap[right].priority < heap[smallest].priority) smallest = right;
            if (smallest == i) break;
            swap(heap[smallest], heap[i]);
            i = smallest;
        }
    }

public:
    // O(log n)
    void insert(const Reservation& r) {
        heap.push_back(r);
        heapifyUp((int)heap.size() - 1);
        cout << "[Min Heap] Inserted: " << r.studentName << " (priority " << r.priority << ")\n";
    }

    // O(log n) – extract minimum priority
    Reservation extractMin() {
        Reservation top = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) heapifyDown(0);
        cout << "[Min Heap] Extracted min: " << top.studentName << " (priority " << top.priority << ")\n";
        return top;
    }

    // O(1) peek
    Reservation peek() const { return heap[0]; }
    bool isEmpty() const { return heap.empty(); }
    int size() const { return (int)heap.size(); }

    void display() const {
        cout << "\n----- Priority Queue (Min Heap) -----\n";
        vector<Reservation> tmp = heap;
        sort(tmp.begin(), tmp.end(), [](const Reservation& a, const Reservation& b) {
            return a.priority < b.priority;
        });
        for (const auto& r : tmp) {
            cout << "Priority " << r.priority << ": "
                 << r.studentName << " -> " << r.bookTitle << "\n";
        }
        if (heap.empty()) cout << "Heap is empty.\n";
    }
};

// ============================================================
// CLASS: FileHandler – File I/O for all .txt files
// Simulates database with text file storage
// ============================================================
class FileHandler {
public:
    static const string BOOKS_FILE;
    static const string STUDENTS_FILE;
    static const string BORROW_FILE;
    static const string RESERVATION_FILE;
    static const string HISTORY_FILE;

    // Generic line-by-line reader
    static vector<string> readLines(const string& filename) {
        vector<string> lines;
        ifstream file(filename);
        if (!file.is_open()) {
            cerr << "[FileHandler] Warning: Cannot open " << filename << "\n";
            return lines;
        }
        string line;
        while (getline(file, line)) {
            if (!line.empty()) lines.push_back(line);
        }
        file.close();
        return lines;
    }

    // Generic writer – overwrites file
    static bool writeLines(const string& filename, const vector<string>& lines) {
        ofstream file(filename);
        if (!file.is_open()) {
            cerr << "[FileHandler] Error: Cannot write " << filename << "\n";
            return false;
        }
        for (const string& line : lines) file << line << "\n";
        file.close();
        return true;
    }

    // Append one line
    static bool appendLine(const string& filename, const string& line) {
        ofstream file(filename, ios::app);
        if (!file.is_open()) return false;
        file << line << "\n";
        file.close();
        return true;
    }

    // Load all books from books.txt
    static vector<Book> loadBooks() {
        vector<Book> books;
        for (const string& line : readLines(BOOKS_FILE))
            books.push_back(Book::deserialize(line));
        return books;
    }

    // Save all books to books.txt
    static void saveBooks(const vector<Book>& books) {
        vector<string> lines;
        for (const auto& b : books) lines.push_back(b.serialize());
        writeLines(BOOKS_FILE, lines);
    }

    // Load all students
    static vector<Student> loadStudents() {
        vector<Student> students;
        for (const string& line : readLines(STUDENTS_FILE))
            students.push_back(Student::deserialize(line));
        return students;
    }

    static void saveStudents(const vector<Student>& students) {
        vector<string> lines;
        for (const auto& s : students) lines.push_back(s.serialize());
        writeLines(STUDENTS_FILE, lines);
    }

    // Load borrow records
    static vector<BorrowRecord> loadBorrows() {
        vector<BorrowRecord> records;
        for (const string& line : readLines(BORROW_FILE))
            records.push_back(BorrowRecord::deserialize(line));
        return records;
    }

    static void saveBorrows(const vector<BorrowRecord>& records) {
        vector<string> lines;
        for (const auto& r : records) lines.push_back(r.serialize());
        writeLines(BORROW_FILE, lines);
    }

    // Load reservations
    static vector<Reservation> loadReservations() {
        vector<Reservation> res;
        for (const string& line : readLines(RESERVATION_FILE))
            res.push_back(Reservation::deserialize(line));
        return res;
    }

    static void saveReservations(const vector<Reservation>& res) {
        vector<string> lines;
        for (const auto& r : res) lines.push_back(r.serialize());
        writeLines(RESERVATION_FILE, lines);
    }
};

// File path definitions
const string FileHandler::BOOKS_FILE       = "data/books.txt";
const string FileHandler::STUDENTS_FILE    = "data/students.txt";
const string FileHandler::BORROW_FILE      = "data/borrow.txt";
const string FileHandler::RESERVATION_FILE = "data/reservation.txt";
const string FileHandler::HISTORY_FILE     = "data/history.txt";
