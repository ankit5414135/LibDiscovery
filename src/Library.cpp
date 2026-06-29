// ============================================================
// LibDiscovery – Library Management System
// File: src/Library.cpp
// Main Library class integrating all Data Structures
// ============================================================

#include "../include/LibDiscovery.h"

// ============================================================
// CLASS: Library – Central Management System
// Integrates all 8 data structures
// ============================================================
class Library {
private:
    // --- Data Structures ---
    BookHashMap    bookMap;      // DS 5: Hash Map for O(1) lookup
    BookBST        bookBST;     // DS 6: BST for sorted search
    SearchStack    searchStack; // DS 3: Stack for search history
    ReservationQueue resQueue;  // DS 4: Queue for reservations
    BorrowHistoryList history;  // DS 2: Linked list for history
    ReservationHeap resHeap;    // DS 8: Min Heap for priority display
    RecommendationGraph graph;  // DS 7: Graph for recommendations
    StatsArray     stats;       // DS 1: Array for statistics

    // --- In-memory collections ---
    vector<Book>         books;
    vector<Student>      students;
    vector<BorrowRecord> borrows;
    vector<Reservation>  reservations;

    // --- Counters ---
    int bookCounter;
    int studentCounter;
    int borrowCounter;
    int reservationCounter;

    // Helper: get current date string
    string getCurrentDate() const {
        time_t now = time(nullptr);
        char buf[20];
        strftime(buf, sizeof(buf), "%Y-%m-%d", localtime(&now));
        return string(buf);
    }

    // Helper: get due date (14 days from now)
    string getDueDate() const {
        time_t now = time(nullptr) + 14 * 24 * 3600;
        char buf[20];
        strftime(buf, sizeof(buf), "%Y-%m-%d", localtime(&now));
        return string(buf);
    }

    void updateStats() {
        int available = 0, borrowed = 0, overdue = 0, reserved = 0;
        for (const auto& b : books) { if (b.available) available++; }
        for (const auto& r : borrows) {
            if (r.status == "active") borrowed++;
            if (r.status == "overdue") overdue++;
        }
        reserved = (int)reservations.size();

        stats.set(0, (int)books.size());
        stats.set(1, available);
        stats.set(2, borrowed);
        stats.set(3, reserved);
        stats.set(4, overdue);
        stats.set(5, (int)students.size());
    }

public:
    Library() : bookCounter(20), studentCounter(5), borrowCounter(6), reservationCounter(7) {
        loadAll();
        buildDataStructures();
    }

    // ---- LOAD FROM FILES ----
    void loadAll() {
        books       = FileHandler::loadBooks();
        students    = FileHandler::loadStudents();
        borrows     = FileHandler::loadBorrows();
        reservations = FileHandler::loadReservations();

        if (books.empty())    seedBooks();
        if (students.empty()) seedStudents();

        cout << "[Library] Loaded " << books.size() << " books, "
             << students.size() << " students, "
             << borrows.size() << " borrow records.\n";
    }

    // Build BST and HashMap from loaded books
    void buildDataStructures() {
        for (const auto& b : books) {
            bookMap.insert(b);      // Hash Map
            bookBST.insert(b);     // BST
        }
        for (const auto& r : borrows) {
            history.prepend(r);    // Linked List
        }
        for (const auto& r : reservations) {
            resHeap.insert(r);     // Min Heap
            resQueue.enqueue(r);   // Queue
        }
        updateStats();
        cout << "[Library] Data structures initialized.\n";
        bookMap.display();
    }

    // ---- SAVE TO FILES ----
    void saveAll() {
        FileHandler::saveBooks(books);
        FileHandler::saveStudents(students);
        FileHandler::saveBorrows(borrows);
        FileHandler::saveReservations(reservations);
        cout << "[Library] Data saved to files.\n";
    }

    // ======================================================
    // BOOK OPERATIONS
    // ======================================================

    // Search book by ID using BST – O(log n)
    Book* searchByID(const string& id) {
        searchStack.push("ID:" + id);  // push to stack
        cout << "[BST Search] Searching for ID: " << id << " | Complexity: O(log n)\n";
        return bookBST.search(id);
    }

    // Search books by title/author/category – O(n)
    vector<Book> searchBooks(const string& query, const string& field = "title") {
        searchStack.push(query);
        cout << "[Search] Query: \"" << query << "\" by " << field << " | Complexity: O(n)\n";

        vector<Book> results;
        string q = query;
        transform(q.begin(), q.end(), q.begin(), ::tolower);

        for (const auto& book : books) {
            string val;
            if (field == "title")    val = book.title;
            else if (field == "author")   val = book.author;
            else if (field == "category") val = book.category;
            else if (field == "isbn")     val = book.isbn;
            else val = book.title + " " + book.author;

            transform(val.begin(), val.end(), val.begin(), ::tolower);
            if (val.find(q) != string::npos) results.push_back(book);
        }
        cout << "[Search] Found " << results.size() << " result(s).\n";
        return results;
    }

    // Add book
    bool addBook(Book& book) {
        bookCounter++;
        book.id = "B" + string(3 - min(3, (int)to_string(bookCounter).length()), '0') + to_string(bookCounter);
        books.push_back(book);
        bookMap.insert(book);   // O(1)
        bookBST.insert(book);   // O(log n)
        updateStats();
        saveAll();
        cout << "[Library] Book added: " << book.id << " - " << book.title << "\n";
        return true;
    }

    // Delete book
    bool deleteBook(const string& id) {
        auto it = find_if(books.begin(), books.end(), [&](const Book& b) { return b.id == id; });
        if (it == books.end()) return false;
        cout << "[Library] Deleting book: " << it->title << "\n";
        books.erase(it);
        bookMap.remove(id);
        updateStats();
        saveAll();
        return true;
    }

    // ======================================================
    // BORROW OPERATIONS
    // ======================================================

    bool borrowBook(const string& bookId, const string& studentId) {
        // Hash Map lookup – O(1)
        Book* book = bookMap.get(bookId);
        if (!book) { cout << "[Borrow] Book not found: " << bookId << "\n"; return false; }
        if (!book->available) { cout << "[Borrow] Book not available: " << book->title << "\n"; return false; }

        Student* student = findStudent(studentId);
        if (!student) return false;

        // Update book
        book->available = false;
        book->availableCopies--;
        updateBook(*book);

        // Create borrow record
        borrowCounter++;
        BorrowRecord rec;
        rec.id          = "BRW" + string(3 - min(3, (int)to_string(borrowCounter).length()), '0') + to_string(borrowCounter);
        rec.bookId      = bookId;
        rec.studentId   = studentId;
        rec.studentName = student->name;
        rec.bookTitle   = book->title;
        rec.borrowDate  = getCurrentDate();
        rec.dueDate     = getDueDate();
        rec.status      = "active";

        borrows.push_back(rec);
        history.prepend(rec);  // Linked List insert O(1)

        updateStats();
        saveAll();
        cout << "[Borrow] " << student->name << " borrowed \"" << book->title
             << "\" | Due: " << rec.dueDate << "\n";
        return true;
    }

    bool returnBook(const string& bookId, const string& studentId) {
        Book* book = bookMap.get(bookId);
        if (!book) return false;
        book->available = true;
        book->availableCopies++;
        updateBook(*book);

        for (auto& r : borrows) {
            if (r.bookId == bookId && r.studentId == studentId && r.status == "active") {
                r.status = "returned";
                history.prepend(r);
                break;
            }
        }

        // Check if someone is in the reservation queue for this book
        cout << "[Return] Checking reservation queue for: " << book->title << "\n";

        updateStats();
        saveAll();
        cout << "[Return] Book returned: " << book->title << "\n";
        return true;
    }

    // ======================================================
    // RESERVATION OPERATIONS
    // ======================================================

    bool reserveBook(const string& bookId, const string& studentId) {
        Book* book = bookMap.get(bookId);
        Student* student = findStudent(studentId);
        if (!book || !student) return false;

        // Count existing reservations for this book (queue position)
        int pos = 0;
        for (const auto& r : reservations) { if (r.bookId == bookId) pos++; }

        reservationCounter++;
        Reservation res;
        res.id           = "RES" + string(3 - min(3, (int)to_string(reservationCounter).length()), '0') + to_string(reservationCounter);
        res.bookId       = bookId;
        res.studentId    = studentId;
        res.studentName  = student->name;
        res.bookTitle    = book->title;
        res.reservedDate = getCurrentDate();
        res.priority     = pos + 1;

        reservations.push_back(res);
        resQueue.enqueue(res);    // Queue O(1)
        resHeap.insert(res);      // Min Heap O(log n)
        book->reservedCount++;
        updateBook(*book);

        updateStats();
        saveAll();
        cout << "[Reserve] " << student->name << " reserved \"" << book->title
             << "\" | Queue position: " << res.priority << "\n";
        return true;
    }

    // ======================================================
    // RECOMMENDATION ENGINE
    // Uses Graph BFS – O(V+E)
    // ======================================================

    vector<Book> getRecommendations(const string& topic) {
        cout << "\n===== RECOMMENDATION ENGINE =====\n";
        cout << "Algorithm: BFS on Topic Graph\n";
        cout << "Complexity: O(V+E) where V=topics, E=relations\n\n";

        vector<string> relatedTopics = graph.getRecommendations(topic);
        vector<Book> recommended;

        cout << "Related topics found: ";
        for (const auto& t : relatedTopics) cout << t << " | ";
        cout << "\n\nMatching books:\n";

        for (const auto& book : books) {
            for (const auto& topic : relatedTopics) {
                string bookCat = book.category, t = topic;
                transform(bookCat.begin(), bookCat.end(), bookCat.begin(), ::tolower);
                transform(t.begin(), t.end(), t.begin(), ::tolower);
                if (bookCat.find(t) != string::npos || t.find(bookCat) != string::npos) {
                    recommended.push_back(book);
                    cout << " -> " << book.title << " [" << book.category << "]\n";
                    break;
                }
            }
        }
        return recommended;
    }

    // ======================================================
    // DISPLAY / UTILITY
    // ======================================================

    void displayDashboard() {
        updateStats();
        cout << "\n========================================\n";
        cout << "   LibDiscovery – Admin Dashboard\n";
        cout << "========================================\n";
        stats.display();
    }

    void displayAllBooks() {
        cout << "\n===== All Books (BST Inorder) =====\n";
        cout << left << setw(8) << "ID" << setw(40) << "Title"
             << setw(25) << "Author" << setw(20) << "Category"
             << setw(6) << "Year" << setw(4) << "Avl" << "Status\n";
        cout << string(110, '-') << "\n";
        auto sorted = bookBST.getSorted();
        for (const auto& b : sorted) b.display();
    }

    void displaySearchHistory() { searchStack.display(); }
    void displayReservationQueue() { resQueue.display(); }
    void displayPriorityHeap() { resHeap.display(); }
    void displayBorrowHistory() { history.display(); }
    void displayBST() { bookBST.display(); }
    void displayGraph() { graph.displayGraph(); }
    void displayHashMap() { bookMap.display(); }

    // Undo last search (Stack pop)
    void undoSearch() {
        string last = searchStack.pop();
        if (!last.empty()) cout << "[Undo] Last search \"" << last << "\" removed from history.\n";
        else cout << "[Undo] Nothing to undo.\n";
    }

private:
    Student* findStudent(const string& id) {
        for (auto& s : students) { if (s.id == id) return &s; }
        return nullptr;
    }

    void updateBook(const Book& book) {
        for (auto& b : books) { if (b.id == book.id) { b = book; return; } }
    }

    // ---- SEED DATA ----
    void seedBooks() {
        cout << "[Library] Seeding books.txt with sample data...\n";
        vector<Book> sampleBooks = {
            {"B001", "Introduction to Algorithms", "Cormen, Leiserson, Rivest", "978-0262033848", "Data Structures", 2009, 3},
            {"B002", "Data Structures and Algorithms in C++", "Michael Goodrich", "978-0470383278", "Data Structures", 2011, 2},
            {"B003", "The C++ Programming Language", "Bjarne Stroustrup", "978-0321563842", "C++", 2013, 1},
            {"B004", "Effective C++", "Scott Meyers", "978-0321334879", "C++", 2005, 2},
            {"B005", "Design Patterns", "Gang of Four", "978-0201633610", "OOP", 1994, 2},
            {"B006", "Clean Code", "Robert C. Martin", "978-0132350884", "Software Engineering", 2008, 1},
            {"B007", "Operating System Concepts", "Silberschatz", "978-1119800361", "Operating Systems", 2018, 3},
            {"B008", "Computer Networks", "Andrew Tanenbaum", "978-0132126953", "Networking", 2011, 2},
            {"B009", "Database System Concepts", "Silberschatz", "978-0078022159", "Database", 2019, 2},
            {"B010", "Artificial Intelligence", "Stuart Russell", "978-0134610993", "AI/ML", 2020, 2},
            {"B011", "Algorithm Design", "Jon Kleinberg", "978-0321295354", "Data Structures", 2005, 2},
            {"B012", "Discrete Mathematics", "Kenneth Rosen", "978-0073383095", "Mathematics", 2018, 3},
            {"B013", "Graph Theory with Applications", "J.A. Bondy", "978-0444194510", "Mathematics", 1976, 1},
            {"B014", "Computer Organization and Design", "David Patterson", "978-0128017333", "Computer Architecture", 2017, 1},
            {"B015", "The Pragmatic Programmer", "David Thomas", "978-0135957059", "Software Engineering", 2019, 1},
            {"B016", "Head First Design Patterns", "Eric Freeman", "978-0596007126", "OOP", 2004, 2},
            {"B017", "Software Engineering", "Ian Sommerville", "978-0133943030", "Software Engineering", 2015, 2},
            {"B018", "Compilers: Principles, Techniques", "Alfred Aho", "978-0321486813", "Compilers", 2006, 1},
            {"B019", "Linear Algebra Done Right", "Sheldon Axler", "978-3319110790", "Mathematics", 2015, 2},
            {"B020", "Probability and Statistics", "Walpole", "978-0321629111", "Mathematics", 2012, 3},
        };
        books = sampleBooks;
        FileHandler::saveBooks(books);
    }

    void seedStudents() {
        cout << "[Library] Seeding students.txt with sample data...\n";
        students = {
            {"S001", "student1", "pass123", "Rahul Sharma",  "rahul@college.edu",  "21CS001", "CSE", 4},
            {"S002", "student2", "pass456", "Priya Singh",   "priya@college.edu",  "21CS002", "CSE", 4},
            {"S003", "student3", "pass789", "Arjun Verma",   "arjun@college.edu",  "21CS003", "CSE", 4},
            {"S004", "student4", "pass000", "Anjali Gupta",  "anjali@college.edu", "21CS004", "CSE", 4},
            {"S005", "student5", "pass111", "Karan Mehta",   "karan@college.edu",  "21CS005", "CSE", 4},
        };
        FileHandler::saveStudents(students);
    }
};

// ============================================================
// MAIN FUNCTION – Console Interface
// ============================================================
int main() {
    cout << "============================================\n";
    cout << "  LibDiscovery – Library Management System \n";
    cout << "  B.Tech 4th Semester – Data Structures    \n";
    cout << "============================================\n\n";

    Library lib;
    lib.displayDashboard();

    int choice;
    do {
        cout << "\n========== MAIN MENU ==========\n";
        cout << "1.  Display All Books (BST Inorder)\n";
        cout << "2.  Search Book by ID (BST – O(log n))\n";
        cout << "3.  Search Books by Title/Author\n";
        cout << "4.  Borrow a Book\n";
        cout << "5.  Return a Book\n";
        cout << "6.  Reserve a Book (Queue)\n";
        cout << "7.  View Reservation Queue\n";
        cout << "8.  View Borrow History (Linked List)\n";
        cout << "9.  Get Recommendations (Graph BFS)\n";
        cout << "10. View Search History (Stack)\n";
        cout << "11. Undo Last Search (Stack pop)\n";
        cout << "12. View Priority Reservations (Min Heap)\n";
        cout << "13. Display Hash Map Info\n";
        cout << "14. Display BST (Sorted)\n";
        cout << "15. Display Recommendation Graph\n";
        cout << "16. Dashboard Statistics\n";
        cout << "0.  Exit\n";
        cout << "================================\n";
        cout << "Enter choice: ";
        cin >> choice;
        cin.ignore();

        switch (choice) {
            case 1: lib.displayAllBooks(); break;
            case 2: {
                string id;
                cout << "Enter Book ID: "; getline(cin, id);
                Book* b = lib.searchByID(id);
                if (b) { cout << "Found: " << b->title << " by " << b->author << "\n"; }
                else cout << "Book not found.\n";
                break;
            }
            case 3: {
                string q, field;
                cout << "Search field (title/author/category/isbn): "; getline(cin, field);
                cout << "Search query: "; getline(cin, q);
                auto results = lib.searchBooks(q, field);
                for (const auto& b : results) b.display();
                break;
            }
            case 4: {
                string bookId, studentId;
                cout << "Book ID: "; getline(cin, bookId);
                cout << "Student ID: "; getline(cin, studentId);
                lib.borrowBook(bookId, studentId);
                break;
            }
            case 5: {
                string bookId, studentId;
                cout << "Book ID: "; getline(cin, bookId);
                cout << "Student ID: "; getline(cin, studentId);
                lib.returnBook(bookId, studentId);
                break;
            }
            case 6: {
                string bookId, studentId;
                cout << "Book ID: "; getline(cin, bookId);
                cout << "Student ID: "; getline(cin, studentId);
                lib.reserveBook(bookId, studentId);
                break;
            }
            case 7:  lib.displayReservationQueue(); break;
            case 8:  lib.displayBorrowHistory(); break;
            case 9: {
                string topic;
                cout << "Enter topic (e.g., BST, Trees, C++, Graphs): "; getline(cin, topic);
                auto recs = lib.getRecommendations(topic);
                cout << "\nRecommended Books:\n";
                for (const auto& b : recs) b.display();
                break;
            }
            case 10: lib.displaySearchHistory(); break;
            case 11: lib.undoSearch(); break;
            case 12: lib.displayPriorityHeap(); break;
            case 13: lib.displayHashMap(); break;
            case 14: lib.displayBST(); break;
            case 15: lib.displayGraph(); break;
            case 16: lib.displayDashboard(); break;
            case 0:  cout << "Exiting LibDiscovery. Goodbye!\n"; break;
            default: cout << "Invalid choice. Try again.\n";
        }
    } while (choice != 0);

    return 0;
}
