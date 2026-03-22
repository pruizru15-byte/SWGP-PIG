import api from './api';

const alimentoService = {
    getAlimentos: async (search = '', categoria = '') => {
        const response = await api.get('/alimentos', {
            params: { search, categoria }
        });
        return response.data;
    },

    getAlimentoById: async (id) => {
        const response = await api.get(`/alimentos/${id}`);
        return response.data;
    },

    createAlimento: async (data) => {
        const response = await api.post('/alimentos', data);
        return response.data;
    },

    updateAlimento: async (id, data) => {
        const response = await api.put(`/alimentos/${id}`, data);
        return response.data;
    },

    deleteAlimento: async (id) => {
        const response = await api.delete(`/alimentos/${id}`);
        return response.data;
    }
};

export default alimentoService;
