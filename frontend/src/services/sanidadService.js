import api from './api';

const getSanidadRecords = async (params = {}) => {
  const response = await api.get('/sanidad', { params });
  return response.data;
};

const createSanidadRecord = async (data) => {
  const response = await api.post('/sanidad', data);
  return response.data;
};

const updateSanidadRecord = async (id, data) => {
  const response = await api.put(`/sanidad/${id}`, data);
  return response.data;
};

const deleteSanidadRecord = async (id) => {
  const response = await api.delete(`/sanidad/${id}`);
  return response.data;
};

const sanidadService = {
  getSanidadRecords,
  createSanidadRecord,
  updateSanidadRecord,
  deleteSanidadRecord,
};

export default sanidadService;
