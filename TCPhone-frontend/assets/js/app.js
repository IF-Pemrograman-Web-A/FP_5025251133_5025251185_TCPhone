const DEFAULT_PRODUCTS = [
  {
    id: 1,
    brand: 'Samsung',
    name: 'Galaxy A55 5G',
    color: 'Biru',
    spec: '8GB / 256GB',
    storage: ['128GB', '256GB'],
    colors: ['Biru', 'Hitam', 'Ungu'],
    price: 5999000,
    stock: 3,
    lowStock: true,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Galaxy+A55+5G',
    desc: 'Layar Super AMOLED 6.6 inci 120Hz, kamera utama 50MP OIS dengan Nightography, serta ketahanan air dan debu IP67.'
  },
  {
    id: 2,
    brand: 'Apple',
    name: 'iPhone 15',
    color: 'Hitam',
    spec: '128GB / Black',
    storage: ['128GB', '256GB', '512GB'],
    colors: ['Hitam', 'Biru', 'Pink'],
    price: 13999000,
    stock: 14,
    lowStock: false,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=iPhone+15',
    desc: 'Dynamic Island, kamera utama 48MP dengan telefoto 2x, chip A16 Bionic, dan konektor USB-C.'
  },
  {
    id: 3,
    brand: 'Xiaomi',
    name: 'Xiaomi 14T',
    color: 'Abu-abu',
    spec: '12GB / 512GB',
    storage: ['256GB', '512GB'],
    colors: ['Abu-abu', 'Hitam', 'Biru'],
    price: 6999000,
    stock: 4,
    lowStock: true,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Xiaomi+14T',
    desc: 'Lensa optik Leica Summilux, layar AMOLED 144Hz generasi baru, dan pengisian cepat 67W HyperCharge.'
  },
  {
    id: 4,
    brand: 'Samsung',
    name: 'Galaxy S24 Ultra',
    color: 'Abu-abu',
    spec: '12GB / 512GB',
    storage: ['256GB', '512GB', '1TB'],
    colors: ['Abu-abu', 'Hitam', 'Ungu'],
    price: 21999000,
    stock: 9,
    lowStock: false,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Galaxy+S24+Ultra',
    desc: 'Dilengkapi Galaxy AI, S Pen bawaan, bodi titanium, dan kamera utama 200MP.'
  },
  {
    id: 5,
    brand: 'Apple',
    name: 'iPhone 15 Pro Max',
    color: 'Abu-abu',
    spec: '256GB / Natural Titanium',
    storage: ['256GB', '512GB', '1TB'],
    colors: ['Abu-abu', 'Biru', 'Hitam'],
    price: 22999000,
    stock: 11,
    lowStock: false,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=iPhone+15+Pro+Max',
    desc: 'Chip A17 Pro, desain titanium kelas dirgantara, dan sistem kamera Pro 48MP dengan telefoto 5x.'
  },
  {
    id: 6,
    brand: 'Oppo',
    name: 'Reno12 Pro 5G',
    color: 'Silver',
    spec: '12GB / 512GB',
    storage: ['256GB', '512GB'],
    colors: ['Silver', 'Cokelat', 'Hitam'],
    price: 8999000,
    stock: 7,
    lowStock: false,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Oppo+Reno12+Pro',
    desc: 'AI Portrait Expert dengan desain gelombang futuristik, layar lengkung 120Hz, dan pengisian 80W SUPERVOOC.'
  },
  {
    id: 7,
    brand: 'Vivo',
    name: 'Vivo V30 Pro',
    color: 'Hitam',
    spec: '12GB / 512GB',
    storage: ['512GB'],
    colors: ['Hitam', 'Hijau'],
    price: 7999000,
    stock: 3,
    lowStock: true,
    isNew: false,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Vivo+V30+Pro',
    desc: 'Sistem kamera ZEISS Professional Portrait dengan Aura Light Portrait terbaru dan bodi ultra-tipis.'
  },
  {
    id: 8,
    brand: 'Infinix',
    name: 'GT 20 Pro 5G',
    color: 'Biru',
    spec: '12GB / 256GB',
    storage: ['256GB'],
    colors: ['Biru', 'Silver', 'Oranye'],
    price: 4399000,
    stock: 15,
    lowStock: false,
    isNew: true,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Infinix+GT+20+Pro',
    desc: 'Chipset Dimensity 8200 Ultimate dengan Dedicated Gaming Display Chip dan layar AMOLED 144Hz.'
  },
  {
    id: 9,
    brand: 'Xiaomi',
    name: 'Redmi Note 13 Pro+ 5G',
    color: 'Ungu',
    spec: '12GB / 512GB',
    storage: ['512GB'],
    colors: ['Ungu', 'Hitam', 'Putih'],
    price: 5799000,
    stock: 10,
    lowStock: false,
    isNew: false,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Redmi+Note+13+Pro+',
    desc: 'Kamera 200MP OIS, layar lengkung CrystalRes 1.5K 120Hz, dan 120W HyperCharge.'
  },
  {
    id: 10,
    brand: 'Oppo',
    name: 'Find X7 Ultra',
    color: 'Biru',
    spec: '16GB / 512GB',
    storage: ['256GB', '512GB'],
    colors: ['Biru', 'Cokelat'],
    price: 17499000,
    stock: 4,
    lowStock: true,
    isNew: false,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Oppo+Find+X7+Ultra',
    desc: 'Dual Periscope Telephoto pertama di dunia dengan kalibrasi warna Hasselblad.'
  },
  {
    id: 11,
    brand: 'Vivo',
    name: 'Vivo X100 Pro',
    color: 'Hitam',
    spec: '16GB / 512GB',
    storage: ['512GB'],
    colors: ['Hitam', 'Biru'],
    price: 16999000,
    stock: 6,
    lowStock: false,
    isNew: false,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Vivo+X100+Pro',
    desc: 'Lensa telefoto ZEISS APO Floating, chip pencitraan V3, dan Dimensity 9300.'
  },
  {
    id: 12,
    brand: 'Infinix',
    name: 'Note 40 Pro+ 5G',
    color: 'Hijau',
    spec: '12GB / 256GB',
    storage: ['256GB'],
    colors: ['Hijau', 'Hitam'],
    price: 4199000,
    stock: 18,
    lowStock: false,
    isNew: false,
    img: 'https://placehold.co/400x400/E2E8F0/1E293B?text=Infinix+Note+40+Pro+',
    desc: '100W All-Round FastCharge 2.0 dengan pengisian nirkabel MagCharge dan layar lengkung AMOLED 120Hz.'
  }
];

function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

const Store = {
  getProducts() {
    const saved = JSON.parse(localStorage.getItem('tcphone_products'));
    if (!saved || saved.length === 0) {
      localStorage.setItem('tcphone_products', JSON.stringify(DEFAULT_PRODUCTS));
      return DEFAULT_PRODUCTS;
    }
    return saved;
  },
  saveProducts(products) {
    const normalized = products.map(p => ({
      ...p,
      lowStock: Number(p.stock) <= 5
    }));
    localStorage.setItem('tcphone_products', JSON.stringify(normalized));
    PRODUCTS.length = 0;
    PRODUCTS.push(...normalized);
  },
  getCart() {
    return JSON.parse(localStorage.getItem('tcphone_cart')) || [];
  },
  saveCart(cart) {
    localStorage.setItem('tcphone_cart', JSON.stringify(cart));
    updateCartBadge();
  },
  addToCart(productId, qty = 1, storage = '', color = '') {
    if (!this.getProfile().isLoggedIn) {
      showToast('Silakan masuk atau daftar akun terlebih dahulu!');
      openAuthModal('login');
      return;
    }

    const cart = this.getCart();
    const product = this.getProducts().find(p => p.id === productId);
    if (!product) return;
    const chosenStorage = storage || product.storage[0];
    const chosenColor = color || product.colors[0];

    const existing = cart.find(
      item => item.productId === productId && item.storage === chosenStorage && item.color === chosenColor
    );
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ productId, qty, storage: chosenStorage, color: chosenColor, selected: true });
    }
    this.saveCart(cart);
    showToast(`${product.name} ditambahkan ke keranjang!`);
  },
  getOrders() {
    return JSON.parse(localStorage.getItem('tcphone_orders')) || [
      {
        orderId: 'TCP-20261201-001',
        customerName: 'Budi Santoso',
        date: '01 Des 2026',
        status: 'Selesai',
        items: [{ productId: 5, qty: 1, storage: '256GB', color: 'Abu-abu', price: 22999000 }],
        total: 23024000,
        courier: 'JNE REG',
        payment: 'Virtual Account BCA'
      },
      {
        orderId: 'TCP-20261211-002',
        customerName: 'Siti Aminah',
        date: '11 Des 2026',
        status: 'Diproses',
        items: [{ productId: 1, qty: 1, storage: '256GB', color: 'Biru', price: 5999000 }],
        total: 6024000,
        courier: 'J&T Express',
        payment: 'QRIS'
      }
    ];
  },
  saveOrders(orders) {
    localStorage.setItem('tcphone_orders', JSON.stringify(orders));
  },
  addOrder(order) {
    const orders = this.getOrders();
    const profile = this.getProfile();
    orders.unshift({ customerName: profile.name, ...order });
    this.saveOrders(orders);
  },
  getProfile() {
    return JSON.parse(localStorage.getItem('tcphone_profile')) || {
      isLoggedIn: false,
      role: 'customer',
      name: 'Budi Santoso',
      email: 'budi.santoso@email.com',
      phone: '081234567890',
      address: 'Jl. Teknik Kimia No. 12, Keputih, Kec. Sukolilo, Surabaya, Jawa Timur 60111'
    };
  },
  saveProfile(profile) {
    localStorage.setItem('tcphone_profile', JSON.stringify(profile));
  }
};

// Keep global PRODUCTS reference synced with localStorage
const PRODUCTS = Store.getProducts();

function updateCartBadge() {
  const cart = Store.getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = totalQty;
    badge.classList.toggle('hidden', totalQty === 0);
  });
}

function renderAuthArea() {
  const profile = Store.getProfile();
  const authContainer = document.getElementById('headerAuthArea');
  if (!authContainer) return;

  if (profile.isLoggedIn) {
    const isAdmin = profile.role === 'admin' || profile.email === 'admin@tcphone.com';
    authContainer.innerHTML = `
      <div class="flex items-center gap-2">
        ${isAdmin ? `
          <a href="admin.html" class="px-3.5 py-2 rounded-xl bg-amber-500/15 text-amber-800 border border-amber-300 text-xs font-bold hover:bg-amber-500/25 transition">
            Panel Admin
          </a>
        ` : ''}
        <a href="profil.html" class="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-light-border hover:border-light-primary/40 hover:bg-slate-50 transition">
          <div class="w-7 h-7 rounded-full bg-indigo-100 text-light-primary flex items-center justify-center font-bold text-xs">
            <span class="material-symbols-outlined text-[18px]">person</span>
          </div>
          <span class="text-sm font-semibold text-slate-800 hidden sm:inline">${profile.name}</span>
        </a>
      </div>
    `;
  } else {
    authContainer.innerHTML = `
      <div class="flex items-center gap-2">
        <button type="button" onclick="openAuthModal('login')" class="px-4 py-2 rounded-xl border border-light-border bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition">
          Masuk
        </button>
        <button type="button" onclick="openAuthModal('register')" class="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-hover shadow-sm transition">
          Daftar
        </button>
      </div>
    `;
  }
}

function openAuthModal(mode = 'login') {
  let modal = document.getElementById('authModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'authModal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-light-border relative">
        <button type="button" onclick="closeAuthModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-700">
          <span class="material-symbols-outlined">close</span>
        </button>
        <h2 id="authModalTitle" class="text-xl font-extrabold text-slate-900">Masuk ke TCPhone</h2>
        <p id="authModalSub" class="text-xs text-slate-500 mt-1">Gunakan <strong class="text-light-primary">admin@tcphone.com</strong> untuk masuk sebagai Admin</p>
        <form id="authForm" class="mt-5 space-y-4">
          <div id="authNameWrap" class="hidden">
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap</label>
            <input type="text" id="authNameInput" placeholder="Masukkan nama lengkap" class="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input type="email" id="authEmailInput" required value="budi.santoso@email.com" class="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kata Sandi</label>
            <input type="password" required value="password123" class="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary" />
          </div>
          <div class="flex items-center justify-between text-xs pt-1">
            <button type="button" onclick="fillAdminCreds()" class="font-semibold text-light-primary hover:underline">
              Isi Akun Demo Admin
            </button>
            <button type="button" onclick="fillCustomerCreds()" class="font-semibold text-slate-500 hover:underline">
              Isi Akun Pembeli
            </button>
          </div>
          <button type="submit" id="authSubmitBtn" class="w-full py-3 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition">
            Masuk Sekarang
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('authForm').addEventListener('submit', e => {
      e.preventDefault();
      const profile = Store.getProfile();
      const nameVal = document.getElementById('authNameInput').value.trim();
      const emailVal = document.getElementById('authEmailInput').value.trim().toLowerCase();
      const isAdmin = emailVal === 'admin@tcphone.com';

      profile.email = emailVal;
      profile.role = isAdmin ? 'admin' : 'customer';
      profile.name = isAdmin ? 'Admin TCPhone' : (nameVal || profile.name || 'Budi Santoso');
      profile.isLoggedIn = true;
      Store.saveProfile(profile);

      renderAuthArea();
      closeAuthModal();

      if (isAdmin) {
        window.location.href = 'admin.html';
      } else {
        showToast(`Selamat datang, ${profile.name}!`);
      }
    });
  }

  const isReg = mode === 'register';
  document.getElementById('authModalTitle').textContent = isReg ? 'Daftar Akun Baru' : 'Masuk ke TCPhone';
  document.getElementById('authSubmitBtn').textContent = isReg ? 'Daftar Sekarang' : 'Masuk Sekarang';
  document.getElementById('authNameWrap').classList.toggle('hidden', !isReg);
  modal.classList.remove('hidden');
}

function fillAdminCreds() {
  document.getElementById('authEmailInput').value = 'admin@tcphone.com';
}

function fillCustomerCreds() {
  document.getElementById('authEmailInput').value = 'budi.santoso@email.com';
}

function closeAuthModal() {
  document.getElementById('authModal')?.classList.add('hidden');
}

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-xl transition-all duration-300 translate-y-20 opacity-0';
    toast.innerHTML = `<span class="material-symbols-outlined text-emerald-400">check_circle</span><span id="toast-msg" class="text-sm font-medium"></span>`;
    document.body.appendChild(toast);
  }
  document.getElementById('toast-msg').textContent = message;
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-20', 'opacity-0');
  });
  setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2800);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderAuthArea();
});