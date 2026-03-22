import api from './api';

const getDashboardData = async () => {
    const response = await api.get('/reportes/dashboard');
    return response.data;
};

export default {
    getDashboardData
};
