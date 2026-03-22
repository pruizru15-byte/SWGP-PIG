import api from './api';

const padrilloService = {
  getSummary: () => api.get('/padrillos/summary'),
  getPadrillos: (params) => api.get('/padrillos', { params }),
  getPadrilloById: (id) => api.get(`/padrillos/${id}`),
  createPadrillo: (formData) => api.post('/padrillos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updatePadrillo: (id, formData) => api.put(`/padrillos/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deactivatePadrillo: (id, motivo) => api.patch(`/padrillos/${id}/deactivate`, { motivo })
};

export default padrilloService;
