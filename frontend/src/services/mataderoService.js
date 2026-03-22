import api from './api';

const getEngordeCochinitos = async () => {
    const response = await api.get('/matadero/engorde');
    return response.data;
};

const getHistorialMatadero = async (filters) => {
    const response = await api.get('/matadero/historial', { params: filters });
    return response.data;
};

const processedSlaughter = async (id, data) => {
    const response = await api.post(`/matadero/procesar/${id}`, data);
    return response.data;
};

export default {
    getEngordeCochinitos,
    getHistorialMatadero,
    processedSlaughter
};
