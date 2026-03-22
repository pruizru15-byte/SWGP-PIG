import api from './api';

const API_URL = '/perfil';

// Obtener detalles del perfil del usuario actual (nombre, tema, notas, etc)
export const getProfile = async () => {
  const response = await api.get(API_URL);
  return response.data;
};

// Actualizar datos del perfil
export const updateProfile = async (data) => {
  const response = await api.put(API_URL, data);
  return response.data;
};

// Subir foto de perfil (FormData)
export const uploadProfilePhoto = async (formData) => {
  const response = await api.post(`${API_URL}/foto`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// --- Notas Personales ---

export const getNotes = async () => {
  const response = await api.get(`${API_URL}/notas`);
  return response.data;
};

export const createNote = async (data) => {
  const response = await api.post(`${API_URL}/notas`, data);
  return response.data;
};

export const updateNote = async (id, data) => {
  const response = await api.put(`${API_URL}/notas/${id}`, data);
  return response.data;
};

export const deleteNote = async (id) => {
  const response = await api.delete(`${API_URL}/notas/${id}`);
  return response.data;
};
