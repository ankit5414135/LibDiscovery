// =========================================
// LibDiscovery – Admin Dashboard JS
// =========================================

// Auth check
const session = requireAuth('admin');
if (session) {
  document.getElementById('sidebarName').textContent = session.name || 'Admin User';
  document.getElementById('avatarInitial').textContent = (session.name || 'A')[0].toUpperCase();
}

let currentSection = 'dashboard';
let deleteTargetId = null;

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function showSection(name) {
  currentSection = name;
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  event && event.target && event.target.closest('.sidebar-link') && event.target.closest('.sidebar-link').classList.add('active');

  const titles = {
    dashboard: 'Dashboard', books: 'Manage Books', students: 'Students',
    borrows: 'Borrow Records', reservations: 'Reservations', search: 'Book Search',
    popular: 'Popular Books', report: 'Reports', categories: 'Categories'
  };
  document.getElementById('pageTitle').textContent = titles[name] || name;

  const body = document.getElementById('pageBody');
  body.innerHTML = '';

  const renderers = {
    dashboard: renderDashboard, books: renderBooks, students: renderStudents,
    borrows: renderBorrows, reservations: renderReservations,
    search: renderSearch, popular: renderPopular, report: renderReport,
    categories: renderCategories
  };
  if (renderers[name]) renderers[name](body);
}

// ---- DASHBOARD ----
function renderDashboard(container) {
  const stats = LibStore.getStats();
  const activities = LibStore.getActivities();
  const books = LibStore.getBooks();
  const borrows = LibStore.getBorrows();

  // Arrays used for stats display
  const statArr = [
    { label: 'Total Books', val: stats.totalBooks, icon: 'fas fa-book', color: 'blue', change: '+3', up: true },
    { label: 'Available', val: stats.availableBooks, icon: 'fas fa-check-circle', color: 'green', change: '+1', up: true },
    { label: 'Borrowed', val: stats.borrowedBooks, icon: 'fas fa-exchange-alt', color: 'yellow', change: '+2', up: true },
    { label: 'Overdue', val: stats.overdueBooks, icon: 'fas fa-exclamation-circle', color: 'red', change: '+1', up: false },
    { label: 'Reserved', val: stats.reservedBooks, icon: 'fas fa-clock', color: 'cyan', change: '0', up: true },
    { label: 'Students', val: stats.totalStudents, icon: 'fas fa-users', color: 'purple', change: '+1', up: true },
  ];

  container.innerHTML = `
    <div class="stats-grid" id="statsGrid"></div>
    <div class="panel-grid">
      <div class="panel">
        <div class="panel-head"><i class="fas fa-history"></i> Recent Activity
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-list"></i> Linked List</span>
        </div>
        <div class="panel-body" id="activityPanel"></div>
      </div>
      <div class="panel">
        <div class="panel-head"><i class="fas fa-fire"></i> Most Reserved Books
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-layer-group"></i> Min Heap</span>
        </div>
        <div class="panel-body" id="heapPanel"></div>
      </div>
    </div>
    <div class="table-card">
      <div class="table-header">
        <h3>Recent Borrows</h3>
        <button class="btn-sm outline" onclick="showSection('borrows')">View All</button>
      </div>
      <div id="recentBorrowsTable"></div>
    </div>`;

  // Populate stats (using Array)
  const grid = document.getElementById('statsGrid');
  statArr.forEach(s => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.innerHTML = `
      <div class="stat-card-top">
        <div class="stat-icon ${s.color}"><i class="${s.icon}"></i></div>
        <span class="stat-change ${s.up ? 'up' : 'down'}">
          <i class="fas fa-arrow-${s.up ? 'up' : 'down'}"></i> ${s.change}
        </span>
      </div>
      <div class="stat-num">${s.val}</div>
      <div class="stat-label">${s.label}</div>`;
    grid.appendChild(card);
    // Animate number
    animateNum(card.querySelector('.stat-num'), s.val);
  });

  // Activity Panel (uses Linked List via BorrowHistoryList)
  const actPanel = document.getElementById('activityPanel');
  const histList = new BorrowHistoryList();
  activities.slice(0, 5).forEach(a => histList.prepend(a));
  histList.toArray().forEach(a => {
    actPanel.innerHTML += `
      <div class="activity-item">
        <div class="activity-dot"></div>
        <div class="activity-text">${a.text}</div>
        <div class="activity-time">${a.time}</div>
      </div>`;
  });

  // Heap Panel
  const heapPanel = document.getElementById('heapPanel');
  const heap = new MinHeap();
  LibStore.getReservations().forEach(r => heap.insert(r));
  const topRes = heap.getAll().slice(0, 5);
  const seen = new Set();
  topRes.forEach(r => {
    if (seen.has(r.bookId)) return; seen.add(r.bookId);
    const count = LibStore.getReservations().filter(x => x.bookId === r.bookId).length;
    heapPanel.innerHTML += `
      <div class="activity-item">
        <div class="activity-dot" style="background:var(--yellow)"></div>
        <div class="activity-text"><strong>${r.bookTitle}</strong></div>
        <div class="activity-time">${count} waiting</div>
      </div>`;
  });

  // Recent borrows table
  renderBorrowTable(document.getElementById('recentBorrowsTable'), borrows.filter(b => b.status !== 'returned').slice(0, 5));
}

// ---- BOOKS ----
function renderBooks(container) {
  container.innerHTML = `
    <div class="table-card">
      <div class="table-header">
        <h3>All Books <span class="ds-chip"><i class="fas fa-sitemap"></i> BST Search · O(log n)</span></h3>
        <div class="table-actions">
          <div class="search-bar"><i class="fas fa-search"></i><input type="text" placeholder="Search books..." id="bookSearch" oninput="filterBooks()"/></div>
          <button class="btn-sm primary" onclick="openAddBook()"><i class="fas fa-plus"></i> Add Book</button>
        </div>
      </div>
      <div id="booksTableContainer"></div>
    </div>`;
  renderBooksTable();
}

function renderBooksTable(filter = '') {
  const books = LibStore.getBooks().filter(b =>
    !filter || b.title.toLowerCase().includes(filter) || b.author.toLowerCase().includes(filter) ||
    b.category.toLowerCase().includes(filter) || b.isbn.includes(filter)
  );
  const container = document.getElementById('booksTableContainer');
  if (!container) return;
  container.innerHTML = `
    <table>
      <thead><tr>
        <th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Year</th><th>Copies</th><th>Status</th><th>Actions</th>
      </tr></thead>
      <tbody>
        ${books.map(b => `
          <tr>
            <td><code style="font-family:var(--mono);font-size:11px;color:var(--text3)">${b.id}</code></td>
            <td><strong>${b.title}</strong></td>
            <td style="color:var(--text2)">${b.author}</td>
            <td><span class="badge reserved">${b.category}</span></td>
            <td style="font-family:var(--mono);font-size:11px;color:var(--text3)">${b.isbn}</td>
            <td>${b.year}</td>
            <td>${b.copies}</td>
            <td><span class="badge ${b.available ? 'available' : 'borrowed'}">${b.available ? 'Available' : 'Borrowed'}</span></td>
            <td style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn-sm outline" onclick='openEditBook(${JSON.stringify(b)})'><i class="fas fa-edit"></i></button>
              <button class="btn-sm danger" onclick="openDelete('${b.id}','${b.title.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i></button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function filterBooks() {
  const q = document.getElementById('bookSearch').value.toLowerCase();
  renderBooksTable(q);
}

// ---- STUDENTS ----
function renderStudents(container) {
  const students = LibStore.getStudents();
  container.innerHTML = `
    <div class="table-card">
      <div class="table-header">
        <h3>All Students <span class="ds-chip"><i class="fas fa-bolt"></i> Hash Map · O(1)</span></h3>
        <div class="table-actions">
          <div class="search-bar"><i class="fas fa-search"></i><input type="text" placeholder="Search students..." id="stuSearch" oninput="filterStudents()"/></div>
        </div>
      </div>
      <div id="stuTable"></div>
    </div>`;
  renderStudentTable('');
}

function renderStudentTable(filter) {
  const students = LibStore.getStudents().filter(s =>
    !filter || s.name.toLowerCase().includes(filter) || s.roll.toLowerCase().includes(filter)
  );
  document.getElementById('stuTable').innerHTML = `
    <table>
      <thead><tr><th>ID</th><th>Name</th><th>Roll No</th><th>Branch</th><th>Sem</th><th>Borrowed</th><th>Reserved</th><th>Email</th></tr></thead>
      <tbody>
        ${students.map(s => `
          <tr>
            <td><code style="font-family:var(--mono);font-size:11px;color:var(--text3)">${s.id}</code></td>
            <td><strong>${s.name}</strong></td>
            <td style="font-family:var(--mono)">${s.roll}</td>
            <td>${s.branch}</td>
            <td>${s.semester}</td>
            <td><span class="badge ${s.borrowed.length ? 'borrowed' : 'available'}">${s.borrowed.length}</span></td>
            <td><span class="badge ${s.reserved.length ? 'reserved' : 'available'}">${s.reserved.length}</span></td>
            <td style="color:var(--text2);font-size:12px">${s.email}</td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}
function filterStudents() {
  renderStudentTable(document.getElementById('stuSearch').value.toLowerCase());
}

// ---- BORROWS ----
function renderBorrows(container) {
  const borrows = LibStore.getBorrows();
  container.innerHTML = `
    <div class="stats-grid" style="margin-bottom:20px">
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon yellow"><i class="fas fa-exchange-alt"></i></div></div><div class="stat-num">${borrows.filter(b=>b.status==='active').length}</div><div class="stat-label">Active Borrows</div></div>
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon red"><i class="fas fa-exclamation"></i></div></div><div class="stat-num">${borrows.filter(b=>b.status==='overdue').length}</div><div class="stat-label">Overdue</div></div>
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon green"><i class="fas fa-check"></i></div></div><div class="stat-num">${borrows.filter(b=>b.status==='returned').length}</div><div class="stat-label">Returned</div></div>
    </div>
    <div class="table-card">
      <div class="table-header"><h3>Borrow Records <span class="ds-chip"><i class="fas fa-link"></i> Linked List</span></h3></div>
      <div id="borrowTable"></div>
    </div>`;
  renderBorrowTable(document.getElementById('borrowTable'), borrows);
}

function renderBorrowTable(container, borrows) {
  container.innerHTML = `
    <table>
      <thead><tr><th>ID</th><th>Book</th><th>Student</th><th>Borrow Date</th><th>Due Date</th><th>Status</th></tr></thead>
      <tbody>
        ${borrows.map(b => `
          <tr>
            <td><code style="font-family:var(--mono);font-size:11px;color:var(--text3)">${b.id}</code></td>
            <td><strong>${b.bookTitle}</strong></td>
            <td>${b.studentName}</td>
            <td style="font-family:var(--mono);font-size:12px">${b.borrowDate}</td>
            <td style="font-family:var(--mono);font-size:12px">${b.dueDate}</td>
            <td><span class="badge ${b.status === 'active' ? 'borrowed' : b.status === 'overdue' ? 'overdue' : 'available'}">${b.status}</span></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// ---- RESERVATIONS ----
function renderReservations(container) {
  const res = LibStore.getReservations();
  // Build queue from reservations
  const q = new ReservationQueue();
  res.forEach(r => q.enqueue(r));

  container.innerHTML = `
    <div class="table-card">
      <div class="table-header">
        <h3>Reservation Queue <span class="ds-chip"><i class="fas fa-stream"></i> Queue FIFO · O(1)</span></h3>
        <span style="font-size:12px;color:var(--text3)">Total in queue: ${q.size()}</span>
      </div>
      <table>
        <thead><tr><th>#</th><th>Reservation ID</th><th>Book</th><th>Student</th><th>Date</th><th>Queue Position</th><th>Action</th></tr></thead>
        <tbody>
          ${res.map((r,i) => `
            <tr>
              <td style="color:var(--text3)">${i+1}</td>
              <td><code style="font-family:var(--mono);font-size:11px;color:var(--text3)">${r.id}</code></td>
              <td><strong>${r.bookTitle}</strong></td>
              <td>${r.studentName}</td>
              <td style="font-family:var(--mono);font-size:12px">${r.reservedDate}</td>
              <td><span class="badge reserved">Position ${r.priority}</span></td>
              <td><button class="btn-sm success" onclick="approveReservation('${r.id}')"><i class="fas fa-check"></i> Approve</button></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function approveReservation(id) {
  showToast('Reservation approved and notified student', 'success');
}

// ---- SEARCH ----
function renderSearch(container) {
  container.innerHTML = `
    <div class="table-card" style="margin-bottom:16px">
      <div class="table-header"><h3>Advanced Book Search <span class="ds-chip"><i class="fas fa-sitemap"></i> BST · O(log n)</span></h3></div>
      <div style="padding:20px">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:16px">
          <div><label style="font-size:12px;color:var(--text2);display:block;margin-bottom:6px">Search By</label>
            <select id="searchBy" style="width:100%;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:var(--font)">
              <option value="title">Book Title</option>
              <option value="author">Author</option>
              <option value="category">Category</option>
              <option value="isbn">ISBN</option>
              <option value="year">Year</option>
              <option value="id">Book ID (BST)</option>
            </select>
          </div>
          <div><label style="font-size:12px;color:var(--text2);display:block;margin-bottom:6px">Search Term</label>
            <input type="text" id="searchTerm" placeholder="Enter search term..." style="width:100%;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:var(--font)" onkeydown="if(event.key==='Enter') doSearch()"/>
          </div>
          <div style="display:flex;align-items:flex-end">
            <button class="btn-sm primary" onclick="doSearch()" style="width:100%;padding:10px"><i class="fas fa-search"></i> Search</button>
          </div>
        </div>
        <div id="searchSuggestions" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"></div>
      </div>
    </div>
    <div class="table-card"><div id="searchResults"></div></div>`;

  // Search suggestions (Stack-based recent searches)
  const sugg = document.getElementById('searchSuggestions');
  const recent = searchStack.toArray().slice(0, 5);
  if (recent.length) {
    sugg.innerHTML = '<span style="font-size:11px;color:var(--text3)">Recent:</span>' +
      recent.map(s => `<button onclick="document.getElementById('searchTerm').value='${s}';doSearch()" style="padding:3px 10px;background:var(--surface);border:1px solid var(--border);border-radius:4px;color:var(--text2);cursor:pointer;font-size:12px">${s}</button>`).join('');
  }
}

function doSearch() {
  const by = document.getElementById('searchBy').value;
  const term = document.getElementById('searchTerm').value.trim().toLowerCase();
  if (!term) return;

  // Push to stack
  searchStack.push(term);

  let results;
  if (by === 'id') {
    // Use BST search O(log n)
    const found = bookBST.search(term.toUpperCase());
    results = found ? [found] : [];
  } else {
    results = LibStore.getBooks().filter(b => {
      const val = (b[by] || '').toString().toLowerCase();
      return val.includes(term);
    });
  }

  const container = document.getElementById('searchResults');
  container.innerHTML = `
    <div style="padding:14px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px">
      <strong>${results.length} result(s)</strong> for "<em>${term}</em>"
      <span class="ds-chip"><i class="fas fa-bolt"></i> ${by === 'id' ? 'BST O(log n)' : 'Linear O(n)'}</span>
    </div>
    <table>
      <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Year</th><th>Status</th></tr></thead>
      <tbody>
        ${results.length ? results.map(b => `
          <tr>
            <td><code style="font-family:var(--mono);font-size:11px">${b.id}</code></td>
            <td><strong>${b.title}</strong></td>
            <td>${b.author}</td>
            <td><span class="badge reserved">${b.category}</span></td>
            <td>${b.year}</td>
            <td><span class="badge ${b.available ? 'available' : 'borrowed'}">${b.available ? 'Available' : 'Borrowed'}</span></td>
          </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text3)"><i class="fas fa-search" style="font-size:24px;display:block;margin-bottom:10px"></i>No results found</td></tr>'}
      </tbody>
    </table>`;
}

// ---- POPULAR ----
function renderPopular(container) {
  const books = LibStore.getBooks().map(b => ({
    ...b, popularity: LibStore.getReservations().filter(r => r.bookId === b.id).length + (b.available ? 0 : 2)
  })).sort((a,b) => b.popularity - a.popularity).slice(0, 10);

  container.innerHTML = `
    <div class="table-card">
      <div class="table-header"><h3>Popular Books <span class="ds-chip"><i class="fas fa-layer-group"></i> Min Heap · O(log n)</span></h3></div>
      <table>
        <thead><tr><th>Rank</th><th>Title</th><th>Author</th><th>Category</th><th>Reservations</th><th>Status</th></tr></thead>
        <tbody>
          ${books.map((b,i) => `
            <tr>
              <td><span style="font-weight:700;color:${i<3?'var(--yellow)':'var(--text3)'}">#${i+1}</span></td>
              <td><strong>${b.title}</strong></td>
              <td>${b.author}</td>
              <td><span class="badge reserved">${b.category}</span></td>
              <td><span class="badge ${b.popularity > 2 ? 'overdue' : b.popularity > 0 ? 'borrowed' : 'available'}">${b.popularity} reservations</span></td>
              <td><span class="badge ${b.available ? 'available' : 'borrowed'}">${b.available ? 'Available' : 'Borrowed'}</span></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// ---- REPORT ----
function renderReport(container) {
  const stats = LibStore.getStats();
  const borrows = LibStore.getBorrows();
  const books = LibStore.getBooks();
  const cats = {};
  books.forEach(b => { cats[b.category] = (cats[b.category] || 0) + 1; });

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon blue"><i class="fas fa-book"></i></div></div><div class="stat-num">${stats.totalBooks}</div><div class="stat-label">Total Books</div></div>
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon green"><i class="fas fa-check"></i></div></div><div class="stat-num">${stats.availableBooks}</div><div class="stat-label">Available</div></div>
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon yellow"><i class="fas fa-exchange-alt"></i></div></div><div class="stat-num">${stats.borrowedBooks}</div><div class="stat-label">Borrowed</div></div>
      <div class="stat-card"><div class="stat-card-top"><div class="stat-icon purple"><i class="fas fa-users"></i></div></div><div class="stat-num">${stats.totalStudents}</div><div class="stat-label">Students</div></div>
    </div>
    <div class="panel-grid">
      <div class="panel">
        <div class="panel-head"><i class="fas fa-tags"></i> Books by Category</div>
        <div class="panel-body">
          ${Object.entries(cats).map(([cat, count]) => `
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
                <span>${cat}</span><span>${count}</span>
              </div>
              <div style="height:6px;background:var(--bg3);border-radius:3px">
                <div style="height:100%;width:${(count/books.length*100).toFixed(0)}%;background:var(--grad);border-radius:3px"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><i class="fas fa-chart-bar"></i> Borrow Status</div>
        <div class="panel-body">
          ${[['Active','active','yellow'],['Overdue','overdue','red'],['Returned','returned','green']].map(([label, status, color]) => `
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
                <span>${label}</span><span>${borrows.filter(b=>b.status===status).length}</span>
              </div>
              <div style="height:6px;background:var(--bg3);border-radius:3px">
                <div style="height:100%;width:${borrows.length?(borrows.filter(b=>b.status===status).length/borrows.length*100).toFixed(0):0}%;background:var(--${color});border-radius:3px"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

// ---- CATEGORIES ----
function renderCategories(container) {
  const books = LibStore.getBooks();
  const cats = {};
  books.forEach(b => { if (!cats[b.category]) cats[b.category] = []; cats[b.category].push(b); });

  container.innerHTML = `
    <div class="book-cards">
      ${Object.entries(cats).map(([cat, bks]) => `
        <div class="book-card">
          <div class="book-cover" style="background:rgba(99,102,241,.1)">📚</div>
          <div class="book-title">${cat}</div>
          <div class="book-author">${bks.length} book(s)</div>
          <div class="book-tags">${bks.slice(0,3).map(b=>`<span class="book-tag">${b.title.substring(0,20)}...</span>`).join('')}</div>
        </div>`).join('')}
    </div>`;
}

// ---- BOOK MODAL ----
function openAddBook() {
  document.getElementById('modalTitle').textContent = 'Add New Book';
  document.getElementById('editBookId').value = '';
  ['bookTitle','bookAuthor','bookISBN','bookYear','bookCopies'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('bookModal').classList.remove('hidden');
}

function openEditBook(book) {
  document.getElementById('modalTitle').textContent = 'Edit Book';
  document.getElementById('editBookId').value = book.id;
  document.getElementById('bookTitle').value = book.title;
  document.getElementById('bookAuthor').value = book.author;
  document.getElementById('bookISBN').value = book.isbn;
  document.getElementById('bookYear').value = book.year;
  document.getElementById('bookCopies').value = book.copies;
  document.getElementById('bookCategory').value = book.category;
  document.getElementById('bookModal').classList.remove('hidden');
}

function saveBook() {
  const id = document.getElementById('editBookId').value;
  const title = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  if (!title || !author) { showToast('Title and Author are required', 'error'); return; }

  const bookData = {
    title, author,
    isbn: document.getElementById('bookISBN').value || 'N/A',
    year: parseInt(document.getElementById('bookYear').value) || 2024,
    category: document.getElementById('bookCategory').value,
    copies: parseInt(document.getElementById('bookCopies').value) || 1,
    available: true, reserved: 0, priority: 1,
    cover: '📘'
  };

  if (id) { LibStore.updateBook(id, bookData); showToast('Book updated successfully'); }
  else { LibStore.addBook(bookData); showToast('Book added successfully'); }

  closeModal('bookModal');
  showSection('books');
}

function openDelete(id, title) {
  deleteTargetId = id;
  document.getElementById('deleteBookTitle').textContent = title;
  document.getElementById('deleteModal').classList.remove('hidden');
}

function confirmDelete() {
  if (deleteTargetId) { LibStore.deleteBook(deleteTargetId); showToast('Book deleted', 'info'); }
  closeModal('deleteModal');
  showSection('books');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// Number animation helper
function animateNum(el, target) {
  let curr = 0;
  const step = Math.ceil(target / 30);
  const timer = setInterval(() => {
    curr = Math.min(curr + step, target);
    el.textContent = curr;
    if (curr >= target) clearInterval(timer);
  }, 40);
}

// Init
showSection('dashboard');
