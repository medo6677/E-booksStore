/*
  Frontend-only eBook Store
  - Storage keys:
    - "ebooks": Array<Book>
    - "cart": Array<{ bookId, qty }>
    - "favorites": Array<bookId>
  - This script is shared by all pages.
  - Major functions include localStorage helpers, rendering utilities, and per-page bootstraps.
*/

// ---------------------------
// Data model and seed
// ---------------------------

/**
 * Book type reference
 * {
 *   id, title, author, genre, price, coverImage, description,
 *   pages, publishedDate, language, format, rating, stock
 * }
 */

const STORAGE_KEYS = {
  EBOOKS: 'ebooks',
  CART: 'cart',
  FAVS: 'favorites',
  CURRENCY: 'currency',
  ADMIN: 'admin_login'
};

// Sample covers via data URLs (simple placeholder gradients) to avoid network calls
const placeholderCovers = [
  'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" font-family="Arial" fill="white">eBook</text></svg>`),
  'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" font-family="Arial" fill="white">Novel</text></svg>`),
  'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ef4444"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" font-family="Arial" fill="white">Guide</text></svg>`)
];

const seedBooks = [
  {
    id: 'bk-' + (Date.now()-100000),
    title: 'The Silent Ocean',
    author: 'Maya Ellison',
    genre: 'Fiction',
    price: 9.99,
    coverImage: placeholderCovers[0],
    description: 'A contemplative journey across an oceanic world, exploring silence, memory, and belonging.',
    pages: 312,
    publishedDate: new Date(Date.now() - 60*24*3600*1000).toISOString().slice(0,10), // 60 days ago
    language: 'English',
    format: 'epub',
    rating: 4.5,
    stock: 25
  },
  {
    id: 'bk-' + (Date.now()-200000),
    title: 'JavaScript Essentials',
    author: 'Leo Hart',
    genre: 'Technology',
    price: 19.99,
    coverImage: placeholderCovers[2],
    description: 'A modern, practical guide to ES6+ for building robust web applications.',
    pages: 420,
    publishedDate: '2024-02-10',
    language: 'English',
    format: 'pdf',
    rating: 4.2,
    stock: 18
  },
  {
    id: 'bk-' + (Date.now()-300000),
    title: 'Culinary Atlas',
    author: 'Sofia Nguyen',
    genre: 'Cooking',
    price: 15.00,
    coverImage: placeholderCovers[1],
    description: 'Recipes and stories from kitchens around the world with vibrant photography.',
    pages: 256,
    publishedDate: '2023-08-01',
    language: 'English',
    format: 'pdf',
    rating: 4.7,
    stock: 8
  },
  {
    id: 'bk-' + (Date.now()-400000),
    title: 'Starlight Mechanics',
    author: 'Kenji Morita',
    genre: 'Science',
    price: 12.50,
    coverImage: placeholderCovers[0],
    description: 'An accessible introduction to astrophysics for the curious mind.',
    pages: 198,
    publishedDate: '2025-01-15',
    language: 'English',
    format: 'epub',
    rating: 4.1,
    stock: 12
  },
  {
    id: 'bk-' + (Date.now()-500000),
    title: 'Mindful Minutes',
    author: 'Priya Raman',
    genre: 'Self-Help',
    price: 8.49,
    coverImage: placeholderCovers[1],
    description: 'Daily practices to bring mindfulness and clarity into your routines.',
    pages: 144,
    publishedDate: '2024-12-01',
    language: 'English',
    format: 'epub',
    rating: 4.0,
    stock: 30
  },
  {
    id: 'bk-' + (Date.now()-600000),
    title: 'Hidden Trails',
    author: 'Arman Petrov',
    genre: 'Adventure',
    price: 11.25,
    coverImage: placeholderCovers[2],
    description: 'A gripping tale of survival and friendship through unforgiving terrains.',
    pages: 338,
    publishedDate: '2023-05-20',
    language: 'English',
    format: 'epub',
    rating: 4.6,
    stock: 20
  },
  {
    id: 'bk-' + (Date.now()-700000),
    title: 'Poems of Dawn',
    author: 'Elena Ruiz',
    genre: 'Poetry',
    price: 6.99,
    coverImage: placeholderCovers[0],
    description: 'A collection of poems capturing the quiet magic of early mornings.',
    pages: 102,
    publishedDate: '2024-06-11',
    language: 'English',
    format: 'pdf',
    rating: 3.9,
    stock: 10
  },
  {
    id: 'bk-' + (Date.now()-800000),
    title: 'Data Stories',
    author: 'Amina Cole',
    genre: 'Business',
    price: 14.99,
    coverImage: placeholderCovers[2],
    description: 'Turning analytics into narratives that drive decisions.',
    pages: 280,
    publishedDate: '2024-09-05',
    language: 'English',
    format: 'pdf',
    rating: 4.3,
    stock: 16
  }
];

// Initialize storage if missing
(function initStorage(){
  if(!localStorage.getItem(STORAGE_KEYS.EBOOKS)){
    localStorage.setItem(STORAGE_KEYS.EBOOKS, JSON.stringify(seedBooks));
  }
  if(!localStorage.getItem(STORAGE_KEYS.CART)){
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
  }
  if(!localStorage.getItem(STORAGE_KEYS.FAVS)){
    localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify([]));
  }
  if(!localStorage.getItem(STORAGE_KEYS.CURRENCY)){
    localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify({ symbol: '$' }));
  }
})();

// ---------------------------
// Storage helpers
// ---------------------------

function getEbooks(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.EBOOKS) || '[]'); } catch { return []; }
}
function saveEbooks(list){
  localStorage.setItem(STORAGE_KEYS.EBOOKS, JSON.stringify(list));
  document.dispatchEvent(new CustomEvent('ebooks:updated'));
}
function getCart(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]'); } catch { return []; }
}
function saveCart(list){
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(list));
  updateCartCount();
  document.dispatchEvent(new CustomEvent('cart:updated'));
}
function getFavorites(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVS) || '[]'); } catch { return []; }
}
function saveFavorites(list){
  localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(list));
  document.dispatchEvent(new CustomEvent('favorites:updated'));
}
function getCurrency(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENCY) || '{"symbol":"$"}'); } catch { return {symbol:'$'}; }
}
function setCurrencySymbol(symbol){
  localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify({symbol}));
  document.dispatchEvent(new CustomEvent('currency:updated'));
}

// ---------------------------
// Admin auth (front-end only, demo)
// ---------------------------
function adminIsLoggedIn(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN) || 'false') === true; } catch { return false; }
}
function adminLogin(username, password){
  const ok = username === 'Admin' && password === 'Admin123';
  if(ok){ localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(true)); }
  return ok;
}
function adminLogout(){
  localStorage.removeItem(STORAGE_KEYS.ADMIN);
}

// ---------------------------
// Utilities
// ---------------------------

function currency(value){
  const c = getCurrency().symbol || '$';
  return `${c}${Number(value).toFixed(2)}`;
}

function renderStars(rating){
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0; // visual only (use outline for no real half)
  let html = '<span class="rating" aria-label="Rating">';
  for(let i=0;i<5;i++){
    if(i<full) html += '<i class="bi bi-star-fill"></i>';
    else html += '<i class="bi bi-star"></i>';
  }
  html += ` <span class="ms-1 text-muted small">${rating.toFixed(1)}</span>`;
  html += '</span>';
  return html;
}

function isNewBook(publishedDate){
  const days = 180;
  const dt = new Date(publishedDate);
  return (Date.now() - dt.getTime()) <= days*24*3600*1000;
}

function truncate(str, len){
  if(!str) return '';
  if(str.length <= len) return str;
  return str.slice(0, len-1) + '…';
}

function uid(){ return 'bk-' + (Date.now().toString(36) + Math.random().toString(36).slice(2,7)); }

function getParam(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// ---------------------------
// Navbar + Cart modal shared
// ---------------------------

function updateCartCount(){
  const count = getCart().reduce((sum,i)=>sum + Number(i.qty||0), 0);
  document.querySelectorAll('[data-cart-count]').forEach(el=>{ el.textContent = count; });
}

function toggleFavorite(bookId){
  const favs = getFavorites();
  const idx = favs.indexOf(bookId);
  if(idx>=0) favs.splice(idx,1); else favs.push(bookId);
  saveFavorites(favs);
}

function isFavorite(bookId){
  return getFavorites().includes(bookId);
}

function addToCart(bookId, qty=1){
  const cart = getCart();
  const found = cart.find(i=>i.bookId===bookId);
  if(found) found.qty += Number(qty);
  else cart.push({bookId, qty:Number(qty)});
  saveCart(cart);
  toast('Added to cart');
}

function toast(message){
  // Basic Bootstrap toast-like using alert and fade
  const holder = document.getElementById('toast-holder');
  if(!holder) return;
  const div = document.createElement('div');
  div.className = 'alert alert-success py-2 px-3 fade-in shadow-sm';
  div.textContent = message;
  holder.appendChild(div);
  setTimeout(()=>{ div.remove(); }, 1600);
}

function buildCartModalBody(){
  const modalBody = document.getElementById('cartModalBody');
  const ebooks = getEbooks();
  const cart = getCart();
  if(!modalBody) return;
  if(cart.length===0){ modalBody.innerHTML = '<p class="text-muted">Your cart is empty.</p>'; return; }
  let subtotal = 0;
  let html = '<div class="list-group">';
  for(const item of cart){
    const book = ebooks.find(b=>b.id===item.bookId);
    if(!book) continue;
    const line = book.price * item.qty;
    subtotal += line;
    html += `
      <div class="list-group-item d-flex align-items-center gap-3">
        <img src="${book.coverImage}" alt="${book.title} cover" width="48" height="64" style="object-fit:cover;border-radius:.25rem;" />
        <div class="flex-grow-1">
          <div class="fw-semibold">${book.title}</div>
          <div class="text-muted small">${currency(book.price)} × <input type="number" min="1" value="${item.qty}" data-cart-qty="${book.id}" class="form-control d-inline-block" style="width:72px;"/></div>
        </div>
        <div class="text-nowrap fw-semibold">${currency(line)}</div>
        <button class="btn btn-sm btn-outline-danger" data-remove-cart="${book.id}" aria-label="Remove ${book.title}"><i class="bi bi-trash"></i></button>
      </div>`;
  }
  html += '</div>';
  html += `<div class="d-flex justify-content-between align-items-center mt-3">
    <div class="fw-bold">Subtotal</div>
    <div class="fw-bold">${currency(subtotal)}</div>
  </div>`;
  modalBody.innerHTML = html;
}

function wireCartModalEvents(){
  const modal = document.getElementById('cartModal');
  if(!modal) return;
  modal.addEventListener('shown.bs.modal', buildCartModalBody);
  document.addEventListener('cart:updated', buildCartModalBody);
  modal.addEventListener('click', (e)=>{
    const qtyInput = e.target.closest('input[data-cart-qty]');
    const removeBtn = e.target.closest('[data-remove-cart]');
    if(qtyInput){
      const id = qtyInput.getAttribute('data-cart-qty');
      const val = Math.max(1, Number(qtyInput.value||1));
      const cart = getCart();
      const item = cart.find(i=>i.bookId===id);
      if(item){ item.qty = val; saveCart(cart); }
    }
    if(removeBtn){
      const id = removeBtn.getAttribute('data-remove-cart');
      const cart = getCart().filter(i=>i.bookId!==id);
      saveCart(cart);
      buildCartModalBody();
    }
  });
  const checkoutBtn = document.getElementById('checkoutBtn');
  if(checkoutBtn){
    checkoutBtn.addEventListener('click', ()=>{
      saveCart([]);
      buildCartModalBody();
      toast('Checkout complete. Thank you!');
      const modalEl = document.getElementById('cartModal');
      const bsModal = bootstrap.Modal.getInstance(modalEl);
      bsModal?.hide();
    });
  }
}

// ---------------------------
// INDEX page logic
// ---------------------------

function bootstrapIndex(){
  const grid = document.getElementById('booksGrid');
  if(!grid) return; // not on index

  const searchInput = document.getElementById('searchInput');
  const genreSelect = document.getElementById('genreSelect');
  const sortSelect = document.getElementById('sortSelect');
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  const favOnly = document.getElementById('favOnly');
  const pageHolder = document.getElementById('pagination');
  const favNavBtn = document.getElementById('favNavBtn');

  // Build genre options from data
  const allBooks = getEbooks();
  const genres = [...new Set(allBooks.map(b=>b.genre))].sort();
  genreSelect.innerHTML = '<option value="">All genres</option>' + genres.map(g=>`<option value="${g}">${g}</option>`).join('');

  function getFiltered(){
    const q = (searchInput.value||'').toLowerCase();
    const g = genreSelect.value;
    const pmin = Number(priceMin.value||0);
    const pmax = Number(priceMax.value||Infinity);
    const onlyFav = favOnly.checked;
    let list = getEbooks();
    if(q){
      list = list.filter(b=> (b.title+b.author).toLowerCase().includes(q));
    }
    if(g){ list = list.filter(b=> b.genre===g); }
    list = list.filter(b=> b.price>=pmin && b.price<=pmax);
    if(onlyFav){
      const favs = getFavorites();
      list = list.filter(b=> favs.includes(b.id));
    }
    // sorting
    const sort = sortSelect.value;
    if(sort==='priceAsc') list.sort((a,b)=>a.price-b.price);
    else if(sort==='priceDesc') list.sort((a,b)=>b.price-a.price);
    else if(sort==='rating') list.sort((a,b)=>b.rating-a.rating);
    else if(sort==='newest') list.sort((a,b)=> new Date(b.publishedDate)-new Date(a.publishedDate));
    return list;
  }

  const PAGE_SIZE = 12;
  let currentPage = 1;

  function render(){
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if(currentPage>totalPages) currentPage = 1;
    const start = (currentPage-1)*PAGE_SIZE;
    const pageItems = list.slice(start, start+PAGE_SIZE);
    grid.innerHTML = pageItems.map(book=>bookCardHTML(book, searchInput.value)).join('') || '<div class="text-muted">No books match your filters.</div>';
    // Wire buttons
    grid.querySelectorAll('[data-add-cart]').forEach(btn=>{
      btn.addEventListener('click', ()=> addToCart(btn.getAttribute('data-add-cart'), 1));
    });
    grid.querySelectorAll('[data-fav]').forEach(btn=>{
      btn.addEventListener('click', ()=>{ toggleFavorite(btn.getAttribute('data-fav')); render(); });
    });
    // Pagination
    pageHolder.innerHTML = renderPagination(totalPages, currentPage);
    pageHolder.querySelectorAll('[data-page]').forEach(a=>{
      a.addEventListener('click', (e)=>{ e.preventDefault(); currentPage = Number(a.getAttribute('data-page')); render(); });
    });
  }

  function renderPagination(total, current){
    if(total<=1) return '';
    let html = '<nav aria-label="Books pages"><ul class="pagination">';
    for(let p=1;p<=total;p++){
      html += `<li class="page-item ${p===current?'active':''}"><a href="#" class="page-link" data-page="${p}">${p}</a></li>`;
    }
    html += '</ul></nav>';
    return html;
  }

  function highlight(text, term){
    if(!term) return text;
    const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    return text.replace(re, '<mark>$1</mark>');
  }

  function bookCardHTML(b, term){
    const fav = isFavorite(b.id);
    const title = term ? highlight(b.title, term) : b.title;
    const author = term ? highlight(b.author, term) : b.author;
    return `
      <div class="col">
        <div class="card book-card h-100">
          <div class="position-relative">
            <img src="${b.coverImage}" class="card-img-top cover" alt="${b.title} cover"/>
            ${isNewBook(b.publishedDate) ? '<span class="badge badge-new position-absolute top-0 start-0 m-2">New</span>' : ''}
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="card-title mb-1">${title}</h5>
            <div class="text-muted mb-2">by ${author}</div>
            <div class="mb-2">${renderStars(b.rating)}</div>
            <p class="card-text text-secondary truncate-2">${b.description}</p>
            <div class="mt-auto d-flex flex-column align-items-start">
              <div class="fw-bold mb-2">${currency(b.price)}</div>
              <div class="actions d-flex gap-2 flex-nowrap justify-content-start">
                <button class="btn btn-light border btn-sm btn-fav ${fav?'active':''}" data-fav="${b.id}" aria-label="Toggle favorite"><i class="bi ${fav?'bi-heart-fill':'bi-heart'}"></i></button>
                <button class="btn btn-primary btn-sm" data-add-cart="${b.id}"><i class="bi bi-cart-plus me-1"></i>Add</button>
                <a class="btn btn-outline-secondary btn-sm" href="pages/book.html?id=${encodeURIComponent(b.id)}">Details</a>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // Events
  [searchInput, genreSelect, sortSelect, priceMin, priceMax, favOnly].forEach(el=> el && el.addEventListener('input', ()=>{ currentPage=1; render(); }));
  document.addEventListener('favorites:updated', render);
  function syncFavNavBtn(){
    if(!favNavBtn) return;
    const icon = favNavBtn.querySelector('i');
    if(favOnly && favOnly.checked){
      favNavBtn.classList.remove('btn-outline-danger');
      favNavBtn.classList.add('btn-danger');
      if(icon) icon.className = 'bi bi-heart-fill';
    } else {
      favNavBtn.classList.add('btn-outline-danger');
      favNavBtn.classList.remove('btn-danger');
      if(icon) icon.className = 'bi bi-heart';
    }
  }
  if(favNavBtn){
    favNavBtn.addEventListener('click', ()=>{
      if(favOnly){ favOnly.checked = !favOnly.checked; }
      syncFavNavBtn();
      currentPage=1; render();
    });
  }
  document.addEventListener('favorites:updated', syncFavNavBtn);

  function buildGenreOptions(){
    const allBooks = getEbooks();
    const genres = [...new Set(allBooks.map(b=>b.genre))].sort();
    genreSelect.innerHTML = '<option value="">All genres</option>' + genres.map(g=>`<option value="${g}">${g}</option>`).join('');
  }

  syncFavNavBtn();
  render();
}

// ---------------------------
// BOOK page logic
// ---------------------------

function bootstrapBook(){
  const detail = document.getElementById('bookDetail');
  if(!detail) return; // not on book page
  const id = getParam('id');
  const book = getEbooks().find(b=>b.id===id);
  if(!book){
    detail.innerHTML = '<div class="alert alert-warning">Book not found.</div>';
    return;
  }
  detail.innerHTML = `
    <div class="row g-4">
      <div class="col-md-5">
        <img src="${book.coverImage}" alt="${book.title} cover" class="img-cover-lg w-100"/>
      </div>
      <div class="col-md-7">
        <h2 class="mb-1">${book.title} ${isNewBook(book.publishedDate) ? '<span class="badge badge-new ms-2">New</span>':''}</h2>
        <div class="text-muted mb-2">by ${book.author}</div>
        <div class="mb-2">${renderStars(book.rating)}</div>
        <div class="h4">${currency(book.price)}</div>
        <p class="text-secondary">${book.description}</p>
        <ul class="list-unstyled small text-muted">
          <li><strong>Genre:</strong> ${book.genre}</li>
          <li><strong>Pages:</strong> ${book.pages}</li>
          <li><strong>Published:</strong> ${book.publishedDate}</li>
          <li><strong>Language:</strong> ${book.language}</li>
          <li><strong>Format:</strong> ${book.format.toUpperCase()}</li>
          <li><strong>Stock:</strong> ${book.stock}</li>
        </ul>
        <div class="d-flex align-items-center gap-2 mb-3">
          <input type="number" id="qty" class="form-control" min="1" value="1" style="width:100px;" aria-label="Quantity"/>
          <button class="btn btn-primary" id="addBtn"><i class="bi bi-cart-plus me-1"></i>Add to Cart</button>
          <button class="btn btn-light border btn-fav ${isFavorite(book.id)?'active':''}" id="favBtn"><i class="bi ${isFavorite(book.id)?'bi-heart-fill':'bi-heart'}"></i></button>
          <a href="../index.html" class="btn btn-outline-secondary">Back</a>
        </div>
      </div>
    </div>`;

  document.getElementById('addBtn').addEventListener('click', ()=>{
    const q = Math.max(1, Number(document.getElementById('qty').value||1));
    addToCart(book.id, q);
  });
  document.getElementById('favBtn').addEventListener('click', (e)=>{
    toggleFavorite(book.id);
    e.currentTarget.classList.toggle('active');
    const icon = e.currentTarget.querySelector('i');
    icon.className = 'bi ' + (isFavorite(book.id)?'bi-heart-fill':'bi-heart');
  });

  // Related books
  const related = getEbooks().filter(b=> b.genre===book.genre && b.id!==book.id).slice(0,6);
  const relHolder = document.getElementById('relatedBooks');
  relHolder.innerHTML = related.map(b=>`
    <div class="col">
      <a class="text-decoration-none" href="book.html?id=${encodeURIComponent(b.id)}">
        <div class="card h-100 book-card">
          <img src="${b.coverImage}" class="card-img-top cover" alt="${b.title} cover"/>
          <div class="card-body">
            <div class="fw-semibold mb-1">${b.title}</div>
            <div class="text-muted small">${b.author}</div>
          </div>
        </div>
      </a>
    </div>`).join('');
}

// ---------------------------
// DASHBOARD page logic
// ---------------------------

function bootstrapDashboard(){
  const form = document.getElementById('bookForm');
  if(!form) return; // not on dashboard
  // Guard: redirect to login if not authenticated
  if(!adminIsLoggedIn()){
    window.location.href = 'login.html?next=' + encodeURIComponent('dashboard.html');
    return;
  }
  const tableBody = document.getElementById('booksTableBody');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importInput = document.getElementById('importInput');
  const resetSeedBtn = document.getElementById('resetSeedBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  let editingId = null;

  function renderTable(){
    const ebooks = getEbooks();
    tableBody.innerHTML = ebooks.map(b=>`
      <tr>
        <td><img src="${b.coverImage}" alt="${b.title} cover" width="40" height="54" style="object-fit:cover;border-radius:.25rem;"/></td>
        <td>${b.title}</td>
        <td>${b.author}</td>
        <td>${b.genre}</td>
        <td>${currency(b.price)}</td>
        <td>${b.format.toUpperCase()}</td>
        <td>${b.stock}</td>
        <td class="text-nowrap">
          <button class="btn btn-sm btn-outline-primary me-1" data-edit="${b.id}"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-del="${b.id}"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join('');
  }

  function readForm(){
    const data = Object.fromEntries(new FormData(form).entries());
    // required fields check
    const required = ['title','author','genre','price','description','pages','publishedDate','language','format','rating','stock'];
    for(const key of required){ if(!data[key]) throw new Error(`Missing field: ${key}`); }
    const book = {
      id: editingId || uid(),
      title: data.title.trim(),
      author: data.author.trim(),
      genre: data.genre.trim(),
      price: Number(data.price),
      coverImage: data.coverUrl || form.dataset.coverData || placeholderCovers[0],
      description: data.description.trim(),
      pages: Number(data.pages),
      publishedDate: data.publishedDate,
      language: data.language.trim(),
      format: data.format,
      rating: Math.max(0, Math.min(5, Number(data.rating))),
      stock: Number(data.stock)
    };
    return book;
  }

  function resetForm(){
    form.reset();
    form.dataset.coverData = '';
    editingId = null;
    document.getElementById('formTitle').textContent = 'Add New Book';
    document.getElementById('submitBtn').textContent = 'Add Book';
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    try{
      const book = readForm();
      const ebooks = getEbooks();
      const idx = ebooks.findIndex(b=>b.id===book.id);
      if(idx>=0) ebooks[idx] = book; else ebooks.unshift(book);
      saveEbooks(ebooks);
      resetForm();
      toast('Book saved');
      renderTable();
    }catch(err){
      alert(err.message);
    }
  });

  // Cover upload (base64) or URL
  document.getElementById('coverFile').addEventListener('change', (e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{ form.dataset.coverData = reader.result; };
    reader.readAsDataURL(file);
  });

  // Table actions
  document.getElementById('booksTable').addEventListener('click', (e)=>{
    const editBtn = e.target.closest('[data-edit]');
    const delBtn = e.target.closest('[data-del]');
    if(editBtn){
      const id = editBtn.getAttribute('data-edit');
      const b = getEbooks().find(x=>x.id===id);
      if(!b) return;
      editingId = b.id;
      document.getElementById('formTitle').textContent = 'Edit Book';
      document.getElementById('submitBtn').textContent = 'Update Book';
      form.title.value = b.title;
      form.author.value = b.author;
      form.genre.value = b.genre;
      form.price.value = b.price;
      form.coverUrl.value = '';
      form.dataset.coverData = b.coverImage;
      form.description.value = b.description;
      form.pages.value = b.pages;
      form.publishedDate.value = b.publishedDate;
      form.language.value = b.language;
      form.format.value = b.format;
      form.rating.value = b.rating;
      form.stock.value = b.stock;
      window.scrollTo({top:0, behavior:'smooth'});
    }
    if(delBtn){
      const id = delBtn.getAttribute('data-del');
      if(confirm('Delete this book?')){
        saveEbooks(getEbooks().filter(x=>x.id!==id));
        renderTable();
      }
    }
  });

  // Export/Import
  exportBtn.addEventListener('click', ()=>{
    const data = JSON.stringify(getEbooks(), null, 2);
    const blob = new Blob([data], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ebooks.json'; a.click();
    URL.revokeObjectURL(url);
  });
  importBtn.addEventListener('click', ()=> importInput.click());
  importInput.addEventListener('change', (e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      try{
        const data = JSON.parse(reader.result);
        if(!Array.isArray(data)) throw new Error('Invalid JSON format');
        saveEbooks(data);
        renderTable();
        toast('Import complete');
      }catch(err){ alert('Import failed: ' + err.message); }
    };
    reader.readAsText(file);
  });

  // Reset to seed
  resetSeedBtn.addEventListener('click', ()=>{
    if(confirm('Reset ebooks to sample seed data?')){
      saveEbooks(seedBooks);
      renderTable();
      toast('Seed data restored');
    }
  });

  // Logout
  if(logoutBtn){
    logoutBtn.addEventListener('click', ()=>{
      adminLogout();
      window.location.href = 'login.html?next=' + encodeURIComponent('dashboard.html');
    });
  }

  renderTable();
}

// ---------------------------
// Shared bootstrap for every page
// ---------------------------

document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  wireCartModalEvents();
  document.addEventListener('cart:updated', updateCartCount);

  // Currency selector if exists
  const currencySelect = document.getElementById('currencySelect');
  if(currencySelect){
    currencySelect.value = getCurrency().symbol;
    currencySelect.addEventListener('change', ()=> setCurrencySymbol(currencySelect.value));
  }

  bootstrapIndex();
  bootstrapBook();
  bootstrapDashboard();
});
