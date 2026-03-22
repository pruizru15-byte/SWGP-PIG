import api from './api';

const getMedicamentos = async (page = 1, limit = 6, search = '', categoria = '') => {
  const response = await api.get('/medicamentos', { params: { page, limit, search, categoria } });
  return response.data;
};

const getMedicamentoById = async (id) => {
  const response = await api.get(`/medicamentos/${id}`);
  return response.data;
};

const createMedicamento = async (data) => {
  const response = await api.post('/medicamentos', data);
  return response.data;
};

const updateMedicamento = async (id, data) => {
  const response = await api.put(`/medicamentos/${id}`, data);
  return response.data;
};

const deleteMedicamento = async (id) => {
  const response = await api.delete(`/medicamentos/${id}`);
  return response.data;
};

const medicamentoService = {
  getMedicamentos,
  getMedicamentoById,
  createMedicamento,
  updateMedicamento,
  deleteMedicamento,
};

export default medicamentoService;
