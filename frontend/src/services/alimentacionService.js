import api from './api';

const alimentacionService = {
    getAlimentaciones: async (filters = {}) => {
        const response = await api.get('/alimentacion', {
            params: filters
        });
        return response.data;
    },

    getAlimentacionById: async (id) => {
        const response = await api.get(`/alimentacion/${id}`);
        return response.data;
    },

    createAlimentacion: async (data) => {
        const response = await api.post('/alimentacion', data);
        return response.data;
    },

    updateAlimentacion: async (id, data) => {
        const response = await api.put(`/alimentacion/${id}`, data);
        return response.data;
    },

    deleteAlimentacion: async (id) => {
        const response = await api.delete(`/alimentacion/${id}`);
        return response.data;
    }
};

export default alimentacionService;
