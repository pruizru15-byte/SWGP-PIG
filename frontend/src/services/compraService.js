import api from './api';

const compraService = {
    getAll: async () => {
        const response = await api.get('/compras');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/compras', data);
        return response.data;
    },
    getByProveedor: async (proveedorId) => {
        const response = await api.get(`/compras/proveedor/${proveedorId}`);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/compras/${id}`);
        return response.data;
    }
};

export default compraService;