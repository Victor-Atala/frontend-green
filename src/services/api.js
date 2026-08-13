import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// Attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('gf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth ──────────────────────────────────────────────
export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),

  requestToken: (email) =>
    api.post('/auth/request-token', { email }),

  recoverPassword: (email, token, newPassword) =>
    api.post('/auth/recover-password', { email, token, newPassword }),

  setNewPassword: (token, password) =>
    api.post('/auth/new-password', { token, password }),
}

// ── Clubs ─────────────────────────────────────────────
export const clubService = {
  getAll: () => api.get('/clubs'),
  create: (data) => api.post('/clubs', data),
  update: (id, data) => api.put(`/clubs/${id}`, data),
  remove: (id) => api.delete(`/clubs/${id}`),
}

// ── Staff ─────────────────────────────────────────────
export const staffService = {
  getByClub: (clubId) => api.get(`/staff?clubId=${clubId}`),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  remove: (id) => api.delete(`/staff/${id}`),
  generateToken: () => api.get('/staff/generate-token'),
}

// ── Inventory: Products ───────────────────────────────
export const productService = {
  getAll: (clubId) => api.get(`/products?clubId=${clubId}`),
  create: (data) => api.post('/products', data),
  update: (id, data, clubId) => api.put(`/products/${id}?clubId=${clubId}`, data),
  remove: (id, clubId) => api.delete(`/products/${id}?clubId=${clubId}`),
}

// ── Inventory: Recipes ────────────────────────────────
export const recipeService = {
  getAll: (clubId) => api.get(`/recipes?clubId=${clubId}`),
  create: (data) => api.post('/recipes', data),
  update: (id, data) => api.put(`/recipes/${id}`, data),
  remove: (id) => api.delete(`/recipes/${id}`),
}

// ── Inventory: Combos ─────────────────────────────────
export const comboService = {
  getAll: (clubId) => api.get(`/combos?clubId=${clubId}`),
  create: (data) => api.post('/combos', data),
  update: (id, data) => api.put(`/combos/${id}`, data),
  remove: (id) => api.delete(`/combos/${id}`),
}

// ── Sales / Dashboard ─────────────────────────────────
export const salesService = {
  getSummary: (clubId, params) => api.get(`/sales/summary`, { params: { clubId, ...params } }),
  getByArticle: (clubId, params) => api.get(`/sales/by-article`, { params: { clubId, ...params } }),
  getByCategory: (clubId, params) => api.get(`/sales/by-category`, { params: { clubId, ...params } }),
}

// ── Profile ───────────────────────────────────────────
export const profileService = {
  get: () => api.get('/profile'),
  update: (data) => api.put('/profile', data),
}

// ── Referrals ─────────────────────────────────────────
export const referralService = {
  getAll: (clubId) => api.get(`/referrals?clubId=${clubId}`),
  remove: (id) => api.delete(`/referrals/${id}`),
  export: (clubId) => api.get(`/referrals/export?clubId=${clubId}`, { responseType: 'blob' }),
}

// ── Loyalty ───────────────────────────────────────────
export const loyaltyService = {
  getAll: (clubId) => api.get(`/loyalty?clubId=${clubId}`),
  remove: (id) => api.delete(`/loyalty/${id}`),
  export: (clubId) => api.get(`/loyalty/export?clubId=${clubId}`, { responseType: 'blob' }),
}

// ── Tickets ───────────────────────────────────────────
export const ticketService = {
  getAll: (params) => api.get('/tickets', { params }),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  refund: (id) => api.post(`/tickets/${id}/refund`),
  print: (id) => api.get(`/tickets/${id}/print`, { responseType: 'blob' }),
  export: (params) => api.get('/tickets/export', { params, responseType: 'blob' }),
}

export default api
