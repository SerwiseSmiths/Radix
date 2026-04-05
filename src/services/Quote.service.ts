import api from '../config/api.config';
import { cachedApiGet } from '../lib/apiCache';
import { queryClient } from '../lib/queryClient';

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
            queryClient.invalidateQueries({ queryKey: ["radix"] });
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
      const data = await cachedApiGet(`/quote/${id}`);
      return data;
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
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error(`Failed to update quote:`, error);
            throw error;
        }
    }
}

export default new QuoteService();
