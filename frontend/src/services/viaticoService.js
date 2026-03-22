import api from './api';

const viaticoService = {
    getAll: async () => {
        const response = await api.get('/viaticos');
        return response.data;
    },
    getByCompra: async (compraId) => {
        const response = await api.get(`/viaticos/compra/${compraId}`);
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/viaticos', data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/viaticos/${id}`);
        return response.data;
    }
};

export default viaticoService;