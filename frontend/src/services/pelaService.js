import api from './api';

const getPelas = async () => {
    const response = await api.get('/matadero/pela');
    return response.data;
};

const getPendientes = async () => {
    const response = await api.get('/matadero/pela/pendientes');
    return response.data;
};

const getPelaById = async (id) => {
    const response = await api.get(`/matadero/pela/${id}`);
    return response.data;
};

const registrarPela = async (data) => {
    const response = await api.post('/matadero/pela', data);
    return response.data;
};

const registrarVentaParte = async (pelaId, data) => {
    const response = await api.post(`/matadero/pela/${pelaId}/ventas`, data);
    return response.data;
};

const updatePagoVenta = async (ventaId, data) => {
    const response = await api.put(`/matadero/pela/ventas/${ventaId}/pago`, data);
    return response.data;
};

const getBalance = async (pelaId) => {
    const response = await api.get(`/matadero/pela/${pelaId}/balance`);
    return response.data;
};

export default {
    getPelas,
    getPendientes,
    getPelaById,
    registrarPela,
    registrarVentaParte,
    updatePagoVenta,
    getBalance
};
