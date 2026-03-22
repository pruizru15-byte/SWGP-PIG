import api from './api';

const duenoService = {
  getAll: () => api.get('/duenos'),
  getById: (id) => api.get(`/duenos/${id}`),
  getSummary: () => api.get('/duenos/summary'),
  getReporteProyectado: () => api.get('/duenos/reporte-proyectado'),
  create: (data) => api.post('/duenos', data),
  update: (id, data) => api.put(`/duenos/${id}`, data),
  delete: (id) => api.delete(`/duenos/${id}`)
};

export default duenoService;
