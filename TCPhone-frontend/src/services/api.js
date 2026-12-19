// Konfigurasi base URL Backend PHP (isi VITE_API_URL dengan URL Railway tanpa garis miring akhir)
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

async function request(endpoint, options = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;
  const token = localStorage.getItem('tcphone_token');
  const isAuthForm = path === '/users/login' || path === '/users/register';

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && !isAuthForm ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `HTTP Error ${response.status}`);
    error.status = response.status;
    error.errors = data.errors || null;
    throw error;
  }

  return data;
}

export const api = {
  // Categories
  getCategories: () => request('/categories'),
  getCategoryById: (id) => request(`/categories/${id}`),
  createCategory: (payload) =>
    request('/admin/category', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/admin/category/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) =>
    request(`/admin/category/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: (params) => request(`/admin/products${buildQuery(params)}`),
  getProductById: (id) => request(`/admin/products/${id}`),
  createProduct: (payload) =>
    request('/admin/product', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/admin/product/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) =>
    request(`/admin/product/${id}`, { method: 'DELETE' }),

  // Users
  register: (payload) =>
    request('/users/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/users/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/users/me'),

  // Transactions
  getTransactions: (status) =>
    request(
      status && status !== 'ALL'
        ? `/transactions?status=${encodeURIComponent(status)}`
        : '/transactions'
    ),
  getTransactionById: (id) => request(`/transactions/${id}`),
  createTransaction: (payload) =>
    request('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  payTransaction: (id) =>
    request(`/transactions/${id}/pay`, { method: 'POST' }),
  getAdminTransactions: (status) =>
    request(
      status && status !== 'ALL'
        ? `/admin/transactions?status=${encodeURIComponent(status)}`
        : '/admin/transactions'
    ),
  updateTransactionStatus: (id, status) =>
    request(`/admin/transactions/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
};
