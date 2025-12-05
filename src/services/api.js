import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const rfpAPI = {
  generate: (text) => api.post('/rfp/generate', { text }),
  list: () => api.get('/rfp/list'),
  getById: (id) => api.get(`/rfp/${id}`),
  sendToVendors: (rfpId, vendorIds) => api.post('/rfp/send', { rfpId, vendorIds }),
  getProposals: (id) => api.get(`/rfp/${id}/proposals`),
  compare: (id) => api.get(`/rfp/${id}/comparison`),
};

// Vendor APIs
export const vendorAPI = {
  list: () => api.get('/vender/list'),
  create: (data) => api.post('/vender/create', data),
  update: (id, data) => api.put(`/vender/update/${id}`, data),
  delete: (id) => api.delete(`/vender/delete/${id}`),
};

// Email APIs
export const emailAPI = {
  parseTest: (body) => api.post('/email/parse-test', { body }),
};

export default api;


