import axios from 'axios';
import { CMS_BASE_URL } from '../config/env.config';

const CMS_TOKEN = 'f4eccc44c4419a4e4836ee925ffd94300330212b5f40bd398d42a4c6f9d3ca35a136b98b252a4b3e41ba2080d57abd874873543eacc76f2858d3ab2712c115389aec6b9d67f063671cbe548d3798429e7243bb8f579cd71992e2fce6166698aff2fa5a7e9f6baf73b5636de7535e4595e0141440d274a6bbda7eaf63eec49b30 ';

const cmsApi = axios.create({
    baseURL: CMS_BASE_URL,
    headers: {
        Authorization: `Bearer ${CMS_TOKEN}`,
        'Content-Type': 'application/json',
    },
});

class CMSService {
    /**
     * Fetch all device types from Strapi
     */
    async getDeviceTypes(): Promise<{ id: number; documentId: string; type: string }[]> {
        try {
            const query = `
                query {
                    deviceTypes(pagination: { limit: 100 }) {
                        documentId
                        type
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', { query });
            const data = response.data?.data?.deviceTypes || [];
            return data.map((d: any) => ({
                id: d.id, // ID might not be available in v5 graphql by default, but keeping for compatibility if it is
                documentId: d.documentId,
                type: d.type || '',
            }));
        } catch (error) {
            console.error('Failed to fetch device types from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single device type by ID
     */
    async getDeviceTypeById(documentId: string) {
        try {
            const query = `
                query GetDeviceType($documentId: ID!) {
                    deviceType(documentId: $documentId) {
                        documentId
                        type
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query,
                variables: { documentId }
            });
            const data = response.data?.data?.deviceType;
            return data ? { id: data.id, documentId: data.documentId, type: data.type || '' } : null;
        } catch (error) {
            console.error(`Failed to fetch device type ${documentId} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all services from Strapi
     */
    async getServices(deviceTypeId?: string) {
        try {
            const query = `
                query GetServices($deviceTypeId: String) {
                    services(filters: { device_type: { documentId: { eq: $deviceTypeId } } }) {
                        documentId
                        name
                        face_value
                        description
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query: deviceTypeId ? query : `query { services { documentId name face_value description } }`,
                variables: deviceTypeId ? { deviceTypeId } : undefined
            });
            return response.data?.data?.services || [];
        } catch (error) {
            console.error('Failed to fetch services from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single service by ID
     */
    async getServiceById(documentId: string) {
        try {
            const query = `
                query GetService($documentId: ID!) {
                    service(documentId: $documentId) {
                        documentId
                        name
                        face_value
                        description
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query,
                variables: { documentId }
            });
            return response.data?.data?.service;
        } catch (error) {
            console.error(`Failed to fetch service ${documentId} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all subscriptions
     */
    async getSubscriptions(planType?: string, duration?: string) {
        try {
            const query = `
                query GetSubscriptions($planType: String, $duration: String) {
                    subscriptions(filters: { plan_type: { eq: $planType }, duration: { eq: $duration } }) {
                        documentId
                        name
                        plan_type
                        duration
                        cost
                        services { documentId name face_value }
                        parts { documentId name price }
                    }
                }
            `;
            // Simplified for now - will need proper variable handling if only one param is passed
            const response = await cmsApi.post('/graphql', {
                query: (planType || duration) ? query : `query { subscriptions { documentId name plan_type duration cost services { documentId name } parts { documentId name } } }`,
                variables: { planType, duration }
            });
            return response.data?.data?.subscriptions || [];
        } catch (error) {
            console.error('Failed to fetch subscriptions from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single subscription by ID
     */
    async getSubscriptionById(documentId: string) {
        try {
            const query = `
                query GetSubscription($documentId: ID!) {
                    subscription(documentId: $documentId) {
                       documentId
                        name
                        plan_type
                        duration
                        cost
                        services { documentId name face_value }
                        parts { documentId name price }
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query,
                variables: { documentId }
            });
            return response.data?.data?.subscription;
        } catch (error) {
            console.error(`Failed to fetch subscription ${documentId} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all parts from Strapi
     */
    async getParts(type?: 'Parts' | 'Repair' | 'Service', category?: string) {
        try {
            const query = `
                query GetParts($type: String, $category: String) {
                    parts(filters: { status: { eq: "ACTIVE" }, type: { eq: $type }, category: { eq: $category } }, pagination: { limit: 100 }) {
                       documentId
                       name
                       price
                       category
                       type
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query: (type || category) ? query : `query { parts(filters: { status: { eq: "ACTIVE" } }, pagination: { limit: 100 }) { documentId name price category type } }`,
                variables: { type, category }
            });
            return response.data?.data?.parts || [];
        } catch (error) {
            console.error('Failed to fetch parts from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single part by ID
     */
    async getPartById(documentId: string) {
        try {
            const query = `
                query GetPart($documentId: ID!) {
                    part(documentId: $documentId) {
                       documentId
                       name
                       price
                       category
                       type
                    }
                }
            `;
            const response = await cmsApi.post('/graphql', {
                query, variables: { documentId }
            });
            return response.data?.data?.part;
        } catch (error) {
            console.error(`Failed to fetch part ${documentId} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch parts grouped by category for a specific type
     */
    async getPartsGroupedByType(type: 'Parts' | 'Repair' | 'Service') {
        try {
            const parts = await this.getParts(type);

            console.log('Fetched parts for type:', type, 'Count:', parts.length);

            // Group by category (Strapi v5 returns flat structure)
            const grouped: Record<string, any[]> = {};
            parts.forEach((part: any) => {
                const category = part.category;
                if (!category) {
                    console.warn(`Part ${part.id} has no category`);
                    return; // Skip parts without category
                }

                if (!grouped[category]) {
                    grouped[category] = [];
                }
                grouped[category].push({
                    id: part.documentId,
                    documentId: part.documentId,
                    name: part.name,
                    price: parseFloat(part.price || 0),
                    qty: 0,
                });
            });

            console.log('Grouped categories for', type, ':', Object.keys(grouped));
            return grouped;
        } catch (error) {
            console.error('Failed to fetch grouped parts:', error);
            throw error;
        }
    }
}

export default new CMSService();
