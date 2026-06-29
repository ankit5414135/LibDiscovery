// =========================================
// LibDiscovery – Student Dashboard JS
// =========================================

const session = requireAuth('student');
let studentData = null;

if (session) {
  studentData = LibStore.getStudentByUsername(session.username);
  if (!studentData) { logout(); }

  document.getElementById('sidebarName').textContent = studentData.name;
  document.getElementById('sidebarRoll').textContent = `${studentData.branch} – Sem ${studentData.semester}`;
  document.getElementById('avatarInitial').textContent = studentData.name[0];
  document.getElementById('borrowBadge').textContent = studentData.borrowed.length;
}

let pendingAction = null;

function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function showSection(name) {
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  const clicked = event && event.target && event.target.closest('.sidebar-link');
  if (clicked) clicked.classList.add('active');

  const titles = {
    home: 'Dashboard', search: 'Search Books', borrowed: 'My Books',
    reserved: 'My Reservations', recommendations: 'Book Recommendations',
    favorites: 'Favourite Books', history: 'Reading History', profile: 'My Profile'
  };
  document.getElementById('pageTitle').textContent = titles[name] || name;

  const body = document.getElementById('pageBody');
  body.innerHTML = '';

  const renderers = {
    home: renderHome, search: renderSearch, borrowed: renderBorrowed,
    reserved: renderReserved, recommendations: renderRecommendations,
    favorites: renderFavorites, history: renderHistory, profile: renderProfile
  };
  if (renderers[name]) renderers[name](body);
}

// ---- HOME ----
function renderHome(container) {
  const s = studentData;
  const borrowedBooks = s.borrowed.map(id => LibStore.getBook(id)).filter(Boolean);
  const reservedBooks = s.reserved.map(id => LibStore.getBook(id)).filter(Boolean);
  const recommended = recGraph.getRecommendedBooks('Data Structures', LibStore.getBooks(), 4);

  container.innerHTML = `
    <!-- Welcome Card -->
    <div style="background:var(--grad);border-radius:16px;padding:28px;margin-bottom:24px;position:relative;overflow:hidden">
      <div style="position:absolute;right:-20px;top:-20px;font-size:100px;opacity:.08"><i class="fas fa-graduation-cap"></i></div>
      <div style="font-size:13px;opacity:.8;margin-bottom:6px">Welcome back,</div>
      <h2 style="font-size:26px;font-weight:700;margin-bottom:6px">${s.name} 👋</h2>
      <div style="font-size:13px;opacity:.8">${s.roll} · ${s.branch} · Semester ${s.semester}</div>
      <div style="display:flex;gap:20px;margin-top:20px">
        <div><div style="font-size:24px;font-weight:700">${s.borrowed.length}</div><div style="font-size:11px;opacity:.8">Books Borrowed</div></div>
        <div><div style="font-size:24px;font-weight:700">${s.reserved.length}</div><div style="font-size:11px;opacity:.8">Reserved</div></div>
        <div><div style="font-size:24px;font-weight:700">${s.history.length}</div><div style="font-size:11px;opacity:.8">Books Read</div></div>
        <div><div style="font-size:24px;font-weight:700">${s.favorites.length}</div><div style="font-size:11px;opacity:.8">Favourites</div></div>
      </div>
    </div>

    <!-- Quick stats -->
    <div class="panel-grid" style="margin-bottom:20px">
      <!-- Currently Borrowed -->
      <div class="panel">
        <div class="panel-head"><i class="fas fa-book-reader"></i> Currently Borrowed
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-link"></i> Linked List</span>
        </div>
        <div class="panel-body">
          ${borrowedBooks.length ? borrowedBooks.map(b => `
            <div class="activity-item">
              <div style="font-size:20px">${b.cover}</div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:600">${b.title}</div>
                <div style="font-size:11px;color:var(--text3)">${b.author}</div>
              </div>
              <button class="btn-sm success" onclick="openReturn('${b.id}')"><i class="fas fa-undo"></i> Return</button>
            </div>`).join('') : '<p style="color:var(--text3);font-size:13px;text-align:center;padding:16px">No books borrowed</p>'}
        </div>
      </div>
      <!-- Reserved -->
      <div class="panel">
        <div class="panel-head"><i class="fas fa-clock"></i> My Reservations
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-stream"></i> Queue</span>
        </div>
        <div class="panel-body">
          ${reservedBooks.length ? reservedBooks.map(b => `
            <div class="activity-item">
              <div style="font-size:20px">${b.cover}</div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:600">${b.title}</div>
                <div style="font-size:11px;color:var(--text3)">${b.category}</div>
              </div>
              <span class="badge reserved">Waiting</span>
            </div>`).join('') : '<p style="color:var(--text3);font-size:13px;text-align:center;padding:16px">No reservations</p>'}
        </div>
      </div>
    </div>

    <!-- Recommendations -->
    <div class="table-card" style="margin-bottom:20px">
      <div class="table-header">
        <h3>Recommended for You <span class="ds-chip"><i class="fas fa-project-diagram"></i> Graph BFS · O(V+E)</span></h3>
        <button class="btn-sm outline" onclick="showSection('recommendations')">See All</button>
      </div>
      <div style="padding:16px">
        <div class="book-cards">
          ${recommended.map(b => bookCard(b)).join('')}
        </div>
      </div>
    </div>`;
}

function bookCard(b) {
  const isBorrowed = studentData.borrowed.includes(b.id);
  const isReserved = studentData.reserved.includes(b.id);
  const isFav = studentData.favorites.includes(b.id);
  return `
    <div class="book-card">
      <div class="book-cover" style="background:rgba(99,102,241,.08)">${b.cover}</div>
      <div class="book-title">${b.title}</div>
      <div class="book-author">${b.author}</div>
      <div class="book-tags"><span class="book-tag">${b.category}</span><span class="book-tag">${b.year}</span></div>
      <div style="display:flex;gap:6px">
        <button class="book-action ${isFav ? '' : 'outline'}" onclick="toggleFav('${b.id}',this)" style="${isFav ? '' : 'flex:0;padding:8px 10px;'}">
          <i class="fas fa-heart"></i>
        </button>
        ${isBorrowed
          ? `<button class="book-action" style="flex:1;background:var(--green)" onclick="openReturn('${b.id}')"><i class="fas fa-undo"></i> Return</button>`
          : isReserved
          ? `<button class="book-action outline" style="flex:1" disabled>Reserved</button>`
          : b.available
          ? `<button class="book-action" style="flex:1" onclick="openBorrow('${b.id}')"><i class="fas fa-book"></i> Borrow</button>`
          : `<button class="book-action outline" style="flex:1" onclick="openReserve('${b.id}')"><i class="fas fa-clock"></i> Reserve</button>`}
      </div>
    </div>`;
}

// ---- SEARCH ----
function renderSearch(container) {
  container.innerHTML = `
    <div class="table-card" style="margin-bottom:16px">
      <div class="table-header"><h3>Search Books <span class="ds-chip"><i class="fas fa-sitemap"></i> BST · O(log n)</span></h3></div>
      <div style="padding:20px">
        <div style="display:flex;gap:12px;margin-bottom:12px">
          <div class="search-bar" style="flex:1">
            <i class="fas fa-search"></i>
            <input type="text" id="mainSearch" placeholder="Search by title, author, category, ISBN..." onkeydown="if(event.key==='Enter')doStudentSearch()" style="width:100%"/>
          </div>
          <select id="searchFilter" style="padding:8px 14px;background:var(--surface);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:var(--font)">
            <option value="all">All Fields</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
            <option value="category">Category</option>
          </select>
          <button class="btn-sm primary" onclick="doStudentSearch()"><i class="fas fa-search"></i> Search</button>
        </div>
        <!-- Recent searches (Stack) -->
        <div id="recentSearches" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"></div>
      </div>
    </div>
    <div id="searchOutput">
      <div class="book-cards" id="allBooksGrid"></div>
    </div>`;

  // Show recent searches from Stack
  updateRecentSearches();
  // Show all books by default
  renderBookGrid(LibStore.getBooks(), document.getElementById('allBooksGrid'));
}

function updateRecentSearches() {
  const el = document.getElementById('recentSearches');
  if (!el) return;
  const recent = searchStack.toArray().slice(0, 6);
  el.innerHTML = recent.length
    ? '<span style="font-size:11px;color:var(--text3);display:flex;align-items:center;gap:4px"><i class="fas fa-history"></i> Recent:</span>' +
      recent.map(s => `<button onclick="document.getElementById('mainSearch').value='${s}';doStudentSearch()" style="padding:4px 10px;background:var(--surface);border:1px solid var(--border);border-radius:20px;color:var(--text2);cursor:pointer;font-size:12px">${s}</button>`).join('') +
      `<button onclick="clearSearchHistory()" style="padding:4px 10px;background:transparent;border:1px solid var(--border);border-radius:20px;color:var(--red);cursor:pointer;font-size:11px"><i class="fas fa-times"></i> Clear</button>`
    : '';
}

function clearSearchHistory() {
  searchStack.stack = [];
  updateRecentSearches();
  showToast('Search history cleared', 'info');
}

function doStudentSearch() {
  const term = document.getElementById('mainSearch').value.trim().toLowerCase();
  const filter = document.getElementById('searchFilter').value;
  if (!term) return;

  // Push to Stack (LIFO)
  searchStack.push(term);
  updateRecentSearches();

  // Get recommendations from graph
  const recommended = recGraph.getRecommendedBooks(term, LibStore.getBooks(), 3);

  let results = LibStore.getBooks().filter(b => {
    if (filter === 'all') return b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term) || b.category.toLowerCase().includes(term) || b.isbn.includes(term);
    return (b[filter] || '').toString().toLowerCase().includes(term);
  });

  const output = document.getElementById('searchOutput');
  output.innerHTML = `
    <div class="table-card" style="margin-bottom:16px">
      <div class="table-header">
        <h3>Results for "<em>${term}</em>" – ${results.length} found</h3>
        <span class="ds-chip"><i class="fas fa-layer-group"></i> Stack history saved</span>
      </div>
      <div style="padding:16px"><div class="book-cards" id="searchGrid"></div></div>
    </div>
    ${recommended.length ? `
      <div class="table-card">
        <div class="table-header">
          <h3>You Might Also Like <span class="ds-chip"><i class="fas fa-project-diagram"></i> Graph BFS</span></h3>
        </div>
        <div style="padding:16px"><div class="book-cards" id="recGrid"></div></div>
      </div>` : ''}`;

  renderBookGrid(results.length ? results : LibStore.getBooks().slice(0, 8), document.getElementById('searchGrid'));
  if (recommended.length) renderBookGrid(recommended, document.getElementById('recGrid'));
}

function renderBookGrid(books, container) {
  if (!container) return;
  container.innerHTML = books.length
    ? books.map(b => bookCard(b)).join('')
    : '<p style="color:var(--text3);text-align:center;padding:20px;grid-column:1/-1">No books found</p>';
}

// ---- BORROWED ----
function renderBorrowed(container) {
  const borrowedBooks = studentData.borrowed.map(id => LibStore.getBook(id)).filter(Boolean);
  const history = LibStore.getBorrows().filter(b => b.studentId === studentData.id);

  container.innerHTML = `
    <div style="margin-bottom:20px">
      <div class="table-card" style="margin-bottom:16px">
        <div class="table-header">
          <h3>Currently Borrowed <span class="ds-chip"><i class="fas fa-link"></i> Linked List · O(1) insert</span></h3>
        </div>
        <div style="padding:16px">
          ${borrowedBooks.length ? `<div class="book-cards">${borrowedBooks.map(b => bookCard(b)).join('')}</div>` : '<p style="color:var(--text3);padding:16px;text-align:center">No books currently borrowed</p>'}
        </div>
      </div>
      <div class="table-card">
        <div class="table-header"><h3>Borrow History</h3></div>
        <table>
          <thead><tr><th>Book</th><th>Borrow Date</th><th>Due Date</th><th>Status</th></tr></thead>
          <tbody>
            ${history.map(b => `
              <tr>
                <td><strong>${b.bookTitle}</strong></td>
                <td style="font-family:var(--mono);font-size:12px">${b.borrowDate}</td>
                <td style="font-family:var(--mono);font-size:12px">${b.dueDate}</td>
                <td><span class="badge ${b.status === 'active' ? 'borrowed' : b.status === 'overdue' ? 'overdue' : 'available'}">${b.status}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

// ---- RESERVED ----
function renderReserved(container) {
  const res = LibStore.getReservations().filter(r => r.studentId === studentData.id);

  container.innerHTML = `
    <div class="table-card">
      <div class="table-header">
        <h3>My Reservations <span class="ds-chip"><i class="fas fa-stream"></i> Queue FIFO · O(1)</span></h3>
      </div>
      ${res.length ? `
        <table>
          <thead><tr><th>Book</th><th>Reserved Date</th><th>Queue Position</th><th>Action</th></tr></thead>
          <tbody>
            ${res.map(r => `
              <tr>
                <td><strong>${r.bookTitle}</strong></td>
                <td style="font-family:var(--mono);font-size:12px">${r.reservedDate}</td>
                <td><span class="badge reserved">Position ${r.priority}</span></td>
                <td><button class="btn-sm danger" onclick="cancelRes('${r.bookId}')"><i class="fas fa-times"></i> Cancel</button></td>
              </tr>`).join('')}
          </tbody>
        </table>` : '<p style="padding:30px;text-align:center;color:var(--text3)">No reservations yet.<br><button class="btn-sm primary" style="margin-top:10px" onclick="showSection(\'search\')">Browse Books</button></p>'}
    </div>`;
}

// ---- RECOMMENDATIONS ----
function renderRecommendations(container) {
  const lastSearch = searchStack.peek() || 'Data Structures';
  const topicNode = recGraph.findTopicMatch(lastSearch) || 'Data Structures';
  const relatedTopics = recGraph.bfsRecommend(topicNode, 2);
  const recommended = recGraph.getRecommendedBooks(topicNode, LibStore.getBooks(), 8);

  container.innerHTML = `
    <div style="background:rgba(99,102,241,.08);border:1px solid rgba(99,102,241,.2);border-radius:12px;padding:20px;margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
        <span class="ds-chip"><i class="fas fa-project-diagram"></i> Graph BFS · O(V+E)</span>
        <strong style="font-size:14px">Based on: "${topicNode}"</strong>
      </div>
      <div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:8px">Related topics found via BFS traversal:</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span style="padding:4px 12px;background:var(--grad);color:#fff;border-radius:20px;font-size:12px;font-weight:600">${topicNode}</span>
          ${relatedTopics.slice(0,8).map((t,i) => `<span style="padding:4px 12px;background:rgba(99,102,241,${0.15 - i*0.012});border:1px solid rgba(99,102,241,.3);border-radius:20px;font-size:12px;color:var(--text2)">${t}</span>`).join('')}
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 280px;gap:20px">
      <div>
        <div class="table-header" style="padding:0;margin-bottom:16px"><h3>Recommended Books</h3></div>
        <div class="book-cards">${recommended.map(b => bookCard(b)).join('')}</div>
      </div>
      <div>
        <div class="panel">
          <div class="panel-head"><i class="fas fa-project-diagram"></i> BFS Traversal Path</div>
          <div class="panel-body">
            <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Graph from source: <strong style="color:var(--accent)">"${topicNode}"</strong></div>
            <div style="font-family:var(--mono);font-size:11px;line-height:2;color:var(--text2)">
              <div><span style="color:var(--accent)">Level 0:</span> ${topicNode}</div>
              ${relatedTopics.slice(0,4).map((t,i) => `<div style="padding-left:${(i%2+1)*12}px"><span style="color:var(--accent3)">Level ${Math.floor(i/3)+1}:</span> ${t}</div>`).join('')}
            </div>
            <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);font-size:12px">
              <div style="color:var(--text3);margin-bottom:4px">DS Explanation:</div>
              <div style="color:var(--text2)">BFS uses a <span style="color:var(--accent)">Queue</span> to explore all neighbors at current depth before going deeper. Time: O(V+E)</div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// ---- FAVORITES ----
function renderFavorites(container) {
  const favBooks = studentData.favorites.map(id => LibStore.getBook(id)).filter(Boolean);
  container.innerHTML = `
    <div class="table-header" style="padding:0;margin-bottom:16px">
      <h3>Favourite Books <span class="ds-chip"><i class="fas fa-heart"></i> ${favBooks.length} saved</span></h3>
    </div>
    ${favBooks.length ? `<div class="book-cards">${favBooks.map(b => bookCard(b)).join('')}</div>` :
    '<div style="text-align:center;padding:60px;color:var(--text3)"><i class="fas fa-heart" style="font-size:40px;margin-bottom:12px;display:block;opacity:.3"></i><p>No favourites yet.<br><button class="btn-sm primary" style="margin-top:12px" onclick="showSection(\'search\')">Browse Books</button></p></div>'}`;
}

// ---- HISTORY ----
function renderHistory(container) {
  const histBooks = studentData.history.map(id => LibStore.getBook(id)).filter(Boolean);
  const histList = new BorrowHistoryList();
  LibStore.getBorrows().filter(b => b.studentId === studentData.id).forEach(b => histList.prepend(b));

  container.innerHTML = `
    <div class="panel-grid" style="margin-bottom:20px">
      <div class="panel">
        <div class="panel-head"><i class="fas fa-history"></i> Reading History
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-link"></i> Linked List</span>
        </div>
        <div class="panel-body">
          ${histList.toArray().map(b => `
            <div class="activity-item">
              <div class="activity-dot"></div>
              <div class="activity-text"><strong>${b.bookTitle}</strong><br><span style="font-size:11px">Borrowed: ${b.borrowDate}</span></div>
              <span class="badge ${b.status === 'returned' ? 'available' : 'borrowed'}">${b.status}</span>
            </div>`).join('') || '<p style="color:var(--text3);font-size:13px">No borrow history</p>'}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><i class="fas fa-search"></i> Search History
          <span class="ds-chip" style="margin-left:auto"><i class="fas fa-layer-group"></i> Stack LIFO</span>
        </div>
        <div class="panel-body">
          <div style="font-size:12px;color:var(--text3);margin-bottom:10px">Last 10 searches (LIFO – most recent first)</div>
          ${searchStack.toArray().map((s, i) => `
            <div class="activity-item">
              <div class="activity-dot" style="background:var(--accent2)"></div>
              <div class="activity-text">${s}</div>
              <span style="font-size:11px;color:var(--text3)">#${i+1}</span>
            </div>`).join('') || '<p style="color:var(--text3);font-size:13px">No search history</p>'}
        </div>
      </div>
    </div>
    <div class="table-header" style="padding:0;margin-bottom:12px"><h3>Previously Read</h3></div>
    <div class="book-cards">${histBooks.map(b => bookCard(b)).join('')}</div>`;
}

// ---- PROFILE ----
function renderProfile(container) {
  const s = studentData;
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:300px 1fr;gap:20px">
      <div class="panel">
        <div style="text-align:center;padding:30px 20px;border-bottom:1px solid var(--border)">
          <div style="width:80px;height:80px;background:var(--grad2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:700;color:#fff;margin:0 auto 16px">${s.name[0]}</div>
          <h3 style="font-size:18px;font-weight:700;margin-bottom:4px">${s.name}</h3>
          <p style="color:var(--text3);font-size:13px">${s.roll}</p>
          <div style="margin-top:12px"><span class="badge available">${s.branch} – Sem ${s.semester}</span></div>
        </div>
        <div class="panel-body">
          <div class="info-row"><i class="fas fa-envelope"></i><span>${s.email}</span></div>
          <div class="info-row"><i class="fas fa-phone"></i><span>${s.phone}</span></div>
          <div class="info-row"><i class="fas fa-id-card"></i><span>ID: ${s.id}</span></div>
          <div class="info-row"><i class="fas fa-user"></i><span>@${s.username}</span></div>
        </div>
      </div>
      <div>
        <div class="stats-grid" style="margin-bottom:20px">
          <div class="stat-card"><div class="stat-num">${s.borrowed.length}</div><div class="stat-label">Currently Borrowed</div></div>
          <div class="stat-card"><div class="stat-num">${s.reserved.length}</div><div class="stat-label">Reservations</div></div>
          <div class="stat-card"><div class="stat-num">${s.history.length}</div><div class="stat-label">Books Read</div></div>
          <div class="stat-card"><div class="stat-num">${s.favorites.length}</div><div class="stat-label">Favourites</div></div>
        </div>
        <div class="panel">
          <div class="panel-head"><i class="fas fa-book"></i> Favourite Categories</div>
          <div class="panel-body">
            <p style="color:var(--text2);font-size:14px">Based on your borrowing history, you prefer:</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
              <span class="badge reserved">Data Structures</span>
              <span class="badge reserved">C++</span>
              <span class="badge reserved">Algorithms</span>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// ---- ACTIONS ----
function openBorrow(bookId) {
  const book = LibStore.getBook(bookId);
  if (!book) return;
  pendingAction = { type: 'borrow', bookId };
  document.getElementById('confirmTitle').textContent = 'Borrow Book';
  document.getElementById('confirmMsg').innerHTML = `Borrow "<strong>${book.title}</strong>" by ${book.author}? Due in 14 days.`;
  document.getElementById('confirmModal').classList.remove('hidden');
}

function openReturn(bookId) {
  const book = LibStore.getBook(bookId);
  if (!book) return;
  pendingAction = { type: 'return', bookId };
  document.getElementById('confirmTitle').textContent = 'Return Book';
  document.getElementById('confirmMsg').innerHTML = `Return "<strong>${book.title}</strong>"?`;
  document.getElementById('confirmModal').classList.remove('hidden');
}

function openReserve(bookId) {
  const book = LibStore.getBook(bookId);
  if (!book) return;
  pendingAction = { type: 'reserve', bookId };
  document.getElementById('confirmTitle').textContent = 'Reserve Book';
  document.getElementById('confirmMsg').innerHTML = `Reserve "<strong>${book.title}</strong>"? You'll be notified when available.`;
  document.getElementById('confirmModal').classList.remove('hidden');
}

function cancelRes(bookId) {
  LibStore.cancelReservation(bookId, studentData.id);
  studentData = LibStore.getStudentByUsername(session.username);
  showToast('Reservation cancelled', 'info');
  showSection('reserved');
}

function doConfirm() {
  if (!pendingAction) return;
  const { type, bookId } = pendingAction;
  let ok = false;

  if (type === 'borrow') {
    ok = LibStore.borrowBook(bookId, studentData.id);
    if (ok) showToast('Book borrowed! Due in 14 days', 'success');
    else showToast('Book not available', 'error');
  } else if (type === 'return') {
    ok = LibStore.returnBook(bookId, studentData.id);
    if (ok) showToast('Book returned successfully', 'success');
  } else if (type === 'reserve') {
    ok = LibStore.reserveBook(bookId, studentData.id);
    if (ok) showToast('Reserved! You\'ll be notified when available', 'success');
  }

  // Refresh student data
  studentData = LibStore.getStudentByUsername(session.username);
  document.getElementById('borrowBadge').textContent = studentData.borrowed.length;

  closeModal('confirmModal');
  pendingAction = null;
  showSection('home');
}

function toggleFav(bookId, btn) {
  LibStore.toggleFavorite(bookId, studentData.id);
  studentData = LibStore.getStudentByUsername(session.username);
  const isFav = studentData.favorites.includes(bookId);
  showToast(isFav ? 'Added to favourites' : 'Removed from favourites', 'info');
  // Update button appearance
  btn.style.background = isFav ? 'var(--red)' : '';
}

// Init
showSection('home');
