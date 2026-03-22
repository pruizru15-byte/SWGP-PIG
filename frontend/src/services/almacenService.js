import api from './api';

const almacenService = {
    /**
     * Obtener resumen de stock y días disponibles
     */
    getResumen: async () => {
        try {
            const response = await api.get('/almacen/resumen');
            return response.data;
        } catch (error) {
            console.error("Error en almacenService.getResumen:", error);
            throw error;
        }
    },

    /**
     * Obtener listado de compras de alimento con cálculo de días
     */
    getComprasDetalle: async () => {
        try {
            const response = await api.get('/almacen/compras');
            return response.data;
        } catch (error) {
            console.error("Error en almacenService.getComprasDetalle:", error);
            throw error;
        }
    }
};

export default almacenService;
