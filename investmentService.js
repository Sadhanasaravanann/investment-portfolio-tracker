// client/src/services/investmentService.js
import api from './api';

const investmentService = {
    // Get all investments
    getAllInvestments: async () => {
        const response = await api.get('/investments');
        return response.data;
    },
    
    // Get single investment
    getInvestmentById: async (id) => {
        const response = await api.get(`/investments/${id}`);
        return response.data;
    },
    
    // Add new investment
    addInvestment: async (investmentData) => {
        const response = await api.post('/investments', investmentData);
        return response.data;
    },
    
    // Update investment
    updateInvestment: async (id, investmentData) => {
        const response = await api.put(`/investments/${id}`, investmentData);
        return response.data;
    },
    
    // Delete investment
    deleteInvestment: async (id) => {
        const response = await api.delete(`/investments/${id}`);
        return response.data;
    },
    
    // Get portfolio summary
    getPortfolioSummary: async () => {
        const response = await api.get('/investments/summary/stats');
        return response.data;
    }
};

export default investmentService;