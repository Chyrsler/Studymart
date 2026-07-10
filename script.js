const USD_TO_IDR = 16000;
function toRp(usd) {
  const rp = Math.round(usd * USD_TO_IDR / 1000) * 1000;
  return 'Rp ' + rp.toLocaleString('id-ID');
}

const NOTES = [
  { id:1, title:'Complete A-Level Biology Notes', subject:'Biology', tag:'mint', author:'Alex L.', pages:148, price:9.99, rating:4.9, reviews:312, thumb:'Biology\nComplete Notes', verified:true },
  { id:2, title:'Psychology — Memory & Cognition', subject:'Psychology', tag:'pink', author:'Sarah M.', pages:62, price:6.99, rating:4.8, reviews:184, thumb:'Psychology\nMemory', verified:true },
  { id:3, title:'Calculus & Integration Masterpack', subject:'Mathematics', tag:'amber', author:'Dev P.', pages:95, price:12.99, rating:4.9, reviews:421, thumb:'Maths\nCalculus', verified:true },
  { id:4, title:'Organic Chemistry Reactions', subject:'Chemistry', tag:'coral', author:'Emma R.', pages:78, price:8.99, rating:4.7, reviews:97, thumb:'Chemistry\nOrganic', verified:false },
  { id:5, title:'Modern History — WWII to Cold War', subject:'History', tag:'amber', author:'Liam K.', pages:110, price:7.99, rating:4.8, reviews:203, thumb:'History\nWWII–Cold War', verified:true },
  { id:6, title:'Microeconomics Fundamentals', subject:'Economics', tag:'mint', author:'Priya S.', pages:84, price:9.99, rating:4.6, reviews:142, thumb:'Economics\nMicro', verified:false },
  { id:7, title:'Physics Mechanics & Waves', subject:'Physics', tag:'coral', author:'Noah T.', pages:122, price:11.99, rating:4.9, reviews:268, thumb:'Physics\nMechanics', verified:true },
  { id:8, title:'English Lit — Shakespeare Notes', subject:'English', tag:'pink', author:'Chloe B.', pages:56, price:5.99, rating:4.7, reviews:88, thumb:'English\nShakespeare', verified:false },
];

let cart = [];
let isSignedIn = false;
let currentUser = null;
let selectedNote = NOTES[0];

let wallet = {
  balance: 0,     
  totalEarned: 0, 
  withdrawn: 0, 
  transactions: []
};

function init() {
  renderGrid('homeGrid', NOTES.slice(0,8));
  renderGrid('browseGrid', NOTES);
  renderGrid('subjectFeaturedGrid', NOTES);
  renderGrid('topSellerNotesGrid', [...NOTES].sort((a,b) => b.rating - a.rating).slice(0,4));

  document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', applyBrowseFilters);
  });
  document.querySelectorAll('.filter-option input[type="radio"]').forEach(rb => {
    rb.addEventListener('change', applyBrowseFilters);
  });
}

function renderGrid(containerId, notes) {
  const el = document.getElementById(containerId);
  if(!el) return;
  if(notes.length === 0) {
    el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--ink-3);font-family:\'Fraunces\',serif;font-size:20px;">Tidak ada catatan ditemukan 🔍</div>';
    return;
  }
  el.innerHTML = notes.map(n => `
    <div class="note-card" onclick="openDetail(${n.id})">
      ${n.verified ? '<div class="verified-pill">Verified</div>' : ''}
      <div class="note-thumb"><div class="thumb-label">${n.thumb}</div></div>
      <span class="subject-tag ${n.tag}">${n.subject}</span>
      <div class="note-title">${n.title}</div>
      <div class="note-meta">by ${n.author} · ${n.pages} pages · PDF</div>
      <div class="note-bottom">
        <span class="note-price">${toRp(n.price)}</span>
        <span class="note-rating">⭐ ${n.rating} (${n.reviews})</span>
      </div>
    </div>
  `).join('');
}


function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const s = document.getElementById('screen-' + name);
  if(s) { s.classList.add('active'); window.scrollTo(0,0); }
  if(name === 'cart') renderCart();
  if(name === 'checkout') renderCheckout();
  if(name === 'wallet') renderWallet();
  closeProfileMenu();
}

function doSearch() {
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
  const subjectEl = document.querySelector('.search-bar select');
  const subject = subjectEl ? subjectEl.value : 'All Subjects';
  let filtered = NOTES;
  if(subject && subject !== 'All Subjects') {
    filtered = filtered.filter(n => n.subject === subject);
  }
  if(keyword) {
    filtered = filtered.filter(n =>
      n.title.toLowerCase().includes(keyword) ||
      n.subject.toLowerCase().includes(keyword) ||
      n.author.toLowerCase().includes(keyword)
    );
  }
  showScreen('browse');
  document.querySelector('.browse-header h1').textContent =
    keyword ? `Hasil: "${keyword}"` : (subject !== 'All Subjects' ? subject + ' Notes' : 'All Study Notes');
  document.querySelector('.results-meta').textContent = filtered.length + ' hasil ditemukan';
  renderGrid('browseGrid', filtered);
}

function applyBrowseFilters() {
  const subjectCheckboxes = document.querySelectorAll('.filter-option input[type="checkbox"]');
  const subjectLabels = ['Biology','Chemistry','Mathematics','History','Psychology','Economics'];
  const checkedSubjects = [];
  subjectCheckboxes.forEach(cb => {
    const text = cb.parentElement.textContent.trim();
    const matched = subjectLabels.find(s => text.startsWith(s));
    if(matched && cb.checked) checkedSubjects.push(matched);
  });

  const priceRadio = document.querySelector('.filter-option input[type="radio"]:checked');
  const priceLabel = priceRadio ? priceRadio.parentElement.textContent.trim() : '';

  let filtered = NOTES;

  if(checkedSubjects.length > 0) {
    filtered = filtered.filter(n => checkedSubjects.includes(n.subject));
  }

  if(priceLabel.includes('80.000 –')) {
    filtered = filtered.filter(n => { const rp = n.price * USD_TO_IDR; return rp >= 80000 && rp <= 240000; });
  } else if(priceLabel.includes('bawah')) {
    filtered = filtered.filter(n => n.price * USD_TO_IDR < 80000);
  } else if(priceLabel.includes('+')) {
    filtered = filtered.filter(n => n.price * USD_TO_IDR > 240000);
  }

  document.querySelector('.results-meta').textContent = filtered.length + ' hasil ditemukan';
  renderGrid('browseGrid', filtered);
}

function openDetail(id) {
  selectedNote = NOTES.find(n => n.id === id) || NOTES[0];
  document.getElementById('detailTitle').textContent = selectedNote.title;
  document.getElementById('detailSubject').textContent = selectedNote.subject;
  document.getElementById('detailPrice').textContent = toRp(selectedNote.price);
  document.getElementById('detailThumbText').innerHTML = selectedNote.thumb.replace('\n','<br/>');
  showScreen('detail');
}

function switchTab(el, tabId) {
  el.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  ['tab-desc','tab-preview','tab-reviews'].forEach(id => {
    const t = document.getElementById(id);
    if(t) t.classList.toggle('active', id === tabId);
  });
}

function addToCartFromDetail() {
  addToCart(selectedNote);
}

function addToCart(note) {
  if(!cart.find(i => i.id === note.id)) {
    cart.push(note);
    updateCartBadge();
    showToast('🛒', '"' + note.title + '" added to cart!');
  } else {
    showToast('ℹ️', 'Already in your cart.');
  }
}

function updateCartBadge() {
  const el = document.getElementById('cartCount');
  el.textContent = cart.length;
  el.classList.toggle('visible', cart.length > 0);
  document.getElementById('checkoutBtn').style.opacity = cart.length > 0 ? '1' : '0.5';
  document.getElementById('checkoutBtn').style.cursor = cart.length > 0 ? 'pointer' : 'not-allowed';
}

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const empty = document.getElementById('cartEmpty');
  const subtitle = document.getElementById('cartSubtitle');
  subtitle.textContent = cart.length + (cart.length === 1 ? ' item' : ' items');
  if(cart.length === 0) {
    container.innerHTML = '';
    container.appendChild(empty);
    empty.style.display = 'block';
    updateCartTotals();
    return;
  }
  empty.style.display = 'none';
  const items = cart.map((n,i) => `
    <div class="cart-item">
      <div class="cart-item-thumb"><span>${n.subject.substring(0,4)}</span></div>
      <div class="cart-item-info">
        <div class="cart-item-title">${n.title}</div>
        <div class="cart-item-by">by ${n.author} · ${n.pages} pages · PDF</div>
        <div class="cart-item-price">${toRp(n.price)}</div>
      </div>
      <button class="cart-remove" onclick="removeFromCart(${i})">✕</button>
    </div>
  `).join('');
  container.innerHTML = items;
  updateCartTotals();
}

function removeFromCart(idx) {
  cart.splice(idx, 1);
  updateCartBadge();
  renderCart();
  showToast('✓', 'Item removed from cart.');
}

function updateCartTotals() {
  const total = cart.reduce((s,n) => s + n.price, 0);
  document.getElementById('cartSubtotal').textContent = toRp(total);
  document.getElementById('cartTotal').textContent = toRp(total);
}

function renderCheckout() {
  const items = document.getElementById('checkoutItems');
  items.innerHTML = cart.map(n => `
    <div class="summary-item">
      <div class="title">${n.title}</div>
      <div class="by">by ${n.author} · ${toRp(n.price)}</div>
    </div>
  `).join('');
  const total = cart.reduce((s,n) => s + n.price, 0);
  document.getElementById('checkoutSubtotal').textContent = toRp(total);
  document.getElementById('checkoutTotal').textContent = toRp(total);
}

function completeCheckout() {
  const purchased = [...cart];
  purchased.forEach(n => {
    const gross = n.price * USD_TO_IDR;
    const fee = Math.round(gross * 0.15);
    const net = gross - fee;
    wallet.balance += net;
    wallet.totalEarned += gross;
    wallet.transactions.unshift({
      type: 'sale',
      title: n.title,
      buyer: 'Pembeli Anonim',
      gross, fee, net,
      date: new Date()
    });
  });

  cart = [];
  updateCartBadge();

  const downloadsEl = document.getElementById('successDownloads');
  if(downloadsEl) {
    downloadsEl.innerHTML = purchased.map(n => `
      <div class="download-card">
        <div class="download-thumb">PDF</div>
        <div class="download-info">
          <strong>${n.title}</strong>
          <div class="meta">PDF · ${n.pages} pages · by ${n.author}</div>
        </div>
        <button class="btn-download">↓ Download</button>
      </div>
    `).join('');
  }
  showScreen('success');
}

function renderWallet() {
  document.getElementById('walletBalance').textContent = toRp(wallet.balance / USD_TO_IDR);
  document.getElementById('walletTotal').textContent = toRp(wallet.totalEarned / USD_TO_IDR);
  document.getElementById('walletWithdrawn').textContent = toRp(wallet.withdrawn / USD_TO_IDR);
  document.getElementById('walletSales').textContent = wallet.transactions.filter(t => t.type === 'sale').length;

  const gross = wallet.totalEarned;
  const fee = Math.round(gross * 0.15);
  const net = gross - fee;
  document.getElementById('wbGross').textContent = gross > 0 ? toRp(gross / USD_TO_IDR) : 'Rp 0';
  document.getElementById('wbFee').textContent = fee > 0 ? '− ' + toRp(fee / USD_TO_IDR) : '− Rp 0';
  document.getElementById('wbNet').textContent = net > 0 ? toRp(net / USD_TO_IDR) : 'Rp 0';

  const listEl = document.getElementById('walletTxList');
  if(wallet.transactions.length === 0) {
    listEl.innerHTML = `<div class="wallet-empty">
      <div style="font-size:48px;margin-bottom:12px;">💳</div>
      <div style="font-family:'Fraunces',serif;font-size:22px;margin-bottom:8px;">Belum ada transaksi</div>
      <div style="color:var(--ink-3);font-size:14px;">Upload dan jual catatan kamu untuk mulai mendapatkan penghasilan!</div>
      <button class="btn-primary" style="width:auto;padding:12px 28px;margin-top:20px;" onclick="showScreen('sell')">Mulai Jual</button>
    </div>`;
    return;
  }
  listEl.innerHTML = wallet.transactions.map(tx => {
    const d = new Date(tx.date);
    const dateStr = d.toLocaleDateString('id-ID', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    if(tx.type === 'sale') {
      return `<div class="wallet-tx-item">
        <div class="wallet-tx-icon sale">📥</div>
        <div class="wallet-tx-info">
          <div class="wallet-tx-title">${tx.title}</div>
          <div class="wallet-tx-meta">Penjualan · ${dateStr} · Fee 15% sudah dipotong</div>
        </div>
        <div class="wallet-tx-amount credit">+ ${toRp(tx.net / USD_TO_IDR)}</div>
      </div>`;
    } else {
      return `<div class="wallet-tx-item">
        <div class="wallet-tx-icon withdraw">💸</div>
        <div class="wallet-tx-info">
          <div class="wallet-tx-title">Penarikan Dana</div>
          <div class="wallet-tx-meta">${dateStr}</div>
        </div>
        <div class="wallet-tx-amount debit">− ${toRp(tx.amount / USD_TO_IDR)}</div>
      </div>`;
    }
  }).join('');
}

function doWithdraw() {
  if(wallet.balance < 50000) {
    showToast('⚠️', 'Saldo minimum pencairan adalah Rp 50.000');
    return;
  }
  const amount = wallet.balance;
  wallet.withdrawn += amount;
  wallet.balance = 0;
  wallet.transactions.unshift({
    type: 'withdraw',
    amount,
    date: new Date()
  });
  renderWallet();
  showToast('✅', 'Penarikan ' + toRp(amount / USD_TO_IDR) + ' berhasil diproses!');
}

function selectPM(el) {
  document.querySelectorAll('.payment-method').forEach(p => {
    p.classList.remove('selected');
    p.querySelector('input').checked = false;
  });
  el.classList.add('selected');
  el.querySelector('input').checked = true;
}

function switchAuthTab(tab) {
  document.getElementById('tab-signin').classList.toggle('active', tab === 'signin');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('authSignIn').style.display = tab === 'signin' ? 'block' : 'none';
  document.getElementById('authRegister').style.display = tab === 'register' ? 'block' : 'none';
}

function handleSignIn() {
  const emailEl = document.querySelector('#authSignIn input[type="email"]');
  const firstEl = document.querySelector('#authRegister input[placeholder="Alex"]');
  const lastEl = document.querySelector('#authRegister input[placeholder="Johnson"]');
  const email = emailEl ? emailEl.value || 'pengguna@email.com' : 'pengguna@email.com';
  const firstName = firstEl ? firstEl.value : '';
  const lastName = lastEl ? lastEl.value : '';
  const name = (firstName + ' ' + lastName).trim() || email.split('@')[0];
  const initials = name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'A';

  isSignedIn = true;
  currentUser = { name, email, initials };

  document.getElementById('signInBtn').style.display = 'none';
  const avatar = document.getElementById('userAvatar');
  avatar.classList.add('visible');
  avatar.textContent = initials;

  document.getElementById('profileMenuAvatar').textContent = initials;
  document.getElementById('profileMenuName').textContent = name;
  document.getElementById('profileMenuEmail').textContent = email;

  showToast('👋', 'Selamat datang kembali, ' + name + '!');
  showScreen('home');
}

function handleSignOut() {
  closeProfileMenu();
  if(confirm('Yakin mau sign out?')) {
    isSignedIn = false;
    currentUser = null;
    document.getElementById('signInBtn').style.display = 'inline-flex';
    const avatar = document.getElementById('userAvatar');
    avatar.classList.remove('visible');
    avatar.textContent = 'A';
    showToast('✓', 'Berhasil sign out.');
  }
}

function toggleProfileMenu() {
  const menu = document.getElementById('profileMenu');
  menu.classList.toggle('visible');
}

function closeProfileMenu() {
  const menu = document.getElementById('profileMenu');
  if(menu) menu.classList.remove('visible');
}

document.addEventListener('click', function(e) {
  const avatar = document.getElementById('userAvatar');
  const menu = document.getElementById('profileMenu');
  if(menu && avatar && !avatar.contains(e.target) && !menu.contains(e.target)) {
    menu.classList.remove('visible');
  }
});

function triggerUpload() {
  document.getElementById('fileInput').click();
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if(!file) return;
  const area = document.getElementById('uploadSection');
  area.style.borderColor = 'var(--mint-dark)';
  area.style.background = '#f0faf6';
  area.innerHTML = `<div style="font-size:40px;margin-bottom:12px;">📄</div><h3 style="font-family:'Fraunces',serif;font-size:20px;font-weight:500;">${file.name}</h3><p style="color:var(--mint-dark);font-size:14px;">File selected! Fill in the details below.</p>`;
  document.getElementById('sellFormSection').style.display = 'block';
  document.getElementById('sellFormSection').scrollIntoView({behavior:'smooth',block:'start'});
}

function selectPrice(el, price) {
  document.querySelectorAll('.price-preset').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('sellPrice').value = price;
}

function submitListing() {
  const title = document.getElementById('sellTitle').value || 'My Study Notes';
  const subject = document.getElementById('sellSubject').value || 'General';
  const priceStr = document.getElementById('sellPrice').value || 'Rp 49.000';
  document.getElementById('liveTitle').textContent = title;
  document.getElementById('liveTag').textContent = subject || 'Notes';
  document.getElementById('livePrice').textContent = priceStr;
  showScreen('sell-success');
}

function showToast(icon, msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.querySelector('.toast-icon').textContent = icon;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

let userRating = 0;
function hoverStars(n) {
  if(userRating > 0) return;
  document.querySelectorAll('#starRow span').forEach((s,i) => {
    s.style.color = i < n ? 'var(--coral)' : 'var(--ink-3)';
  });
}
function resetStars() {
  if(userRating > 0) return;
  document.querySelectorAll('#starRow span').forEach(s => s.style.color = 'var(--ink-3)');
}
function rateNote(n) {
  userRating = n;
  document.querySelectorAll('#starRow span').forEach((s,i) => {
    s.style.color = i < n ? 'var(--coral)' : 'var(--ink-3)';
  });
  showToast('⭐', 'Thanks for your ' + n + '-star rating!');
}

function browseSubject(subject) {
  showScreen('browse');
  document.querySelector('.browse-header h1').textContent = subject + ' Notes';
  const filtered = NOTES.filter(n => n.subject === subject);
  renderGrid('browseGrid', filtered.length > 0 ? filtered : NOTES);
  document.querySelector('.results-meta').textContent = (filtered.length || NOTES.length) + ' hasil ditemukan';
}

function filterFeatured(el, subject) {
  document.querySelectorAll('#featuredRow .featured-subject-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  const filtered = subject === 'all' ? NOTES : NOTES.filter(n => n.subject === subject);
  renderGrid('subjectFeaturedGrid', filtered);
}

function filterSellers(el, period) {
  document.querySelectorAll('.ts-filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  const msgs = { all:'All-time leaderboard', month:'This month\'s top sellers', week:'This week\'s top sellers', new:'Rising stars this month' };
  showToast('📊', msgs[period] || 'Updated!');
}

function showSellerProfile(seller) {
  showToast('👤', 'Viewing seller profile — showing their notes!');
  showScreen('browse');
}

init();
