import api from './api';

const API_URL = '/usuarios';

// Obtener todos los usuarios
export const getUsers = async () => {
  const response = await api.get(API_URL);
  return response.data;
};

// Crear usuario
export const createUser = async (userData) => {
  const response = await api.post(API_URL, userData);
  return response.data;
};

// Actualizar usuario
export const updateUser = async (id, userData) => {
  const response = await api.put(`${API_URL}/${id}`, userData);
  return response.data;
};

// Cambiar estado activo/inactivo de un usuario
export const toggleUserStatus = async (id) => {
  const response = await api.patch(`${API_URL}/${id}/status`);
  return response.data;
};
