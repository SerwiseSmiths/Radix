import api from '../config/api.config';

class HomeService {
    /**
     * Get home screen stats for provider
     * Returns: name, earnings, task count, etc.
     */
    async getHomeStats() {
        try {
            const response = await api.get('/me/home');
            return response.data;
        } catch (error) {
            console.error('Failed to fetch home stats:', error);
            throw error;
        }
    }
}

export default new HomeService();
