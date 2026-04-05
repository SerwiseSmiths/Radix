import api from '../config/api.config';
import { cachedApiGet } from '../lib/apiCache';
import { queryClient } from '../lib/queryClient';

class ComplaintService {
    /**
     * Get all complaints assigned to the current provider (all stages)
     */
    async getProviderComplaints() {
        try {
            const response = await api.get('/complaint/provider');
            return response.data;
        } catch (error) {
            console.error('Failed to fetch provider complaints:', error);
            throw error;
        }
    }

    /**
     * Get only open (non-completed, non-rejected) complaints — used for home screen count
     */
    async getOpenProviderComplaints() {
        try {
            const response = await api.get('/complaint/provider/open');
            return response.data;
        } catch (error) {
            console.error('Failed to fetch open provider complaints:', error);
            throw error;
        }
    }

    /**
     * Get complaint by ID
     */
    async getComplaintById(id: string) {
        try {
            const response = await api.get(`/complaint/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Failed to fetch complaint ${id}:`, error);
            throw error;
        }
    }

    /**
     * Update complaint stage
     */
    async updateComplaintStage(id: string, stage: string) {
        try {
            const response = await api.patch(`/complaint/${id}/stage`, { stage });
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error(`Failed to update complaint stage:`, error);
            throw error;
        }
    }

    /**
     * Add device to complaint
     */
    async addDevice(complaintId: string, deviceId: string) {
        try {
            const response = await api.patch(`/complaint/${complaintId}/device`, {
                deviceId,
            });
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error(`Failed to add device to complaint:`, error);
            throw error;
        }
    }

    /**
     * Update complaint details
     */
    async updateComplaint(id: string, data: any) {
        try {
            const response = await api.put(`/complaint/${id}`, data);
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error(`Failed to update complaint:`, error);
            throw error;
        }
    }

    /**
     * Add quote to complaint
     */
    async addQuoteToComplaint(complaintId: string, quoteId: string) {
        try {
            const response = await api.patch(`/complaint/${complaintId}/quote`, {
                quoteId,
            });
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error(`Failed to add quote to complaint:`, error);
            throw error;
        }
    }

    /**
     * Generate entry QR code (customer only)
     */
    async generateEntryQr(complaintId: string) {
        try {
            const response = await api.post(`/complaint/${complaintId}/qr/generate`);
            return response.data;
        } catch (error) {
            console.error(`Failed to generate entry QR:`, error);
            throw error;
        }
    }

    /**
     * Validate entry QR code (provider only)
     */
    async validateEntryQr(complaintId: string, token: string) {
        try {
            const response = await api.post(`/complaint/${complaintId}/qr/validate`, {
                token,
            });
            return response.data;
        } catch (error) {
            console.error(`Failed to validate entry QR:`, error);
            throw error;
        }
    }

    /**
     * Provider accepts complaint assignment (from new job popup)
     */
    async acceptComplaintAssignment(complaintId: string) {
        try {
            const response = await api.patch(`/complaint/${complaintId}/accept`);
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error('Failed to accept complaint assignment:', error);
            throw error;
        }
    }

    /**
     * Provider rejects complaint assignment (from new job popup)
     */
    async rejectComplaintAssignment(complaintId: string) {
        try {
            const response = await api.patch(`/complaint/${complaintId}/reject-assignment`);
            queryClient.invalidateQueries({ queryKey: ["radix"] });
            return response.data;
        } catch (error) {
            console.error('Failed to reject complaint assignment:', error);
            throw error;
        }
    }
}

export default new ComplaintService();
