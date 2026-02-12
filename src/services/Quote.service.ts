import api from '../config/api.config';

interface QuoteData {
    complaintId: string;
    parts: Array<{
        name: string;
        price: number;
        quantity: number;
    }>;
    serviceCharge: number;
    visitCharge?: number;
    notes?: string;
}

class QuoteService {
    /**
     * Create a new quote
     */
    async createQuote(data: QuoteData) {
        try {
            const response = await api.post('/quote', data);
            return response.data;
        } catch (error) {
            console.error('Failed to create quote:', error);
            throw error;
        }
    }

    /**
     * Get quote by ID
     */
    async getQuoteById(id: string) {
        try {
            const response = await api.get(`/quote/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Failed to fetch quote ${id}:`, error);
            throw error;
        }
    }

    /**
     * Update quote
     */
    async updateQuote(id: string, data: Partial<QuoteData>) {
        try {
            const response = await api.put(`/quote/${id}`, data);
            return response.data;
        } catch (error) {
            console.error(`Failed to update quote:`, error);
            throw error;
        }
    }
}

export default new QuoteService();
