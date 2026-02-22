import axios from 'axios';

const CMS_BASE_URL = 'https://serwise-strapi.onrender.com/api';
// const CMS_BASE_URL = 'http://10.29.15.6:1337/api';
const CMS_TOKEN = 'f4eccc44c4419a4e4836ee925ffd94300330212b5f40bd398d42a4c6f9d3ca35a136b98b252a4b3e41ba2080d57abd874873543eacc76f2858d3ab2712c115389aec6b9d67f063671cbe548d3798429e7243bb8f579cd71992e2fce6166698aff2fa5a7e9f6baf73b5636de7535e4595e0141440d274a6bbda7eaf63eec49b30';

const cmsApi = axios.create({
    baseURL: CMS_BASE_URL,
    headers: {
        Authorization: `Bearer ${CMS_TOKEN}`,
    },
});

class CMSService {
    /**
     * Fetch all device types from Strapi (id + type name for mapping)
     */
    async getDeviceTypes(): Promise<{ id: number; type: string }[]> {
        try {
            const response = await cmsApi.get(
                '/device-types?filters[status][$eq]=ACTIVE&pagination[pageSize]=100'
            );
            const data = response.data?.data ?? [];
            return data.map((d: any) => ({
                id: d.id,
                type: d.attributes?.type ?? '',
            }));
        } catch (error) {
            console.error('Failed to fetch device types from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single device type by ID
     */
    async getDeviceTypeById(id: number) {
        try {
            const response = await cmsApi.get(`/device-types/${id}`);
            const data = response.data?.data;
            return data ? { id: data.id, type: data.attributes?.type ?? '' } : null;
        } catch (error) {
            console.error(`Failed to fetch device type ${id} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all services from Strapi
     */
    async getServices(deviceTypeId?: number) {
        try {
            let url = '/services?populate=*';
            if (deviceTypeId) {
                url += `&filters[device_type][id][$eq]=${deviceTypeId}`;
            }
            const response = await cmsApi.get(url);
            return response.data.data;
        } catch (error) {
            console.error('Failed to fetch services from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single service by ID
     */
    async getServiceById(id: number) {
        try {
            const response = await cmsApi.get(`/services/${id}?populate=*`);
            return response.data.data;
        } catch (error) {
            console.error(`Failed to fetch service ${id} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all subscriptions
     */
    async getSubscriptions(planType?: string, duration?: string) {
        try {
            let url = '/subscriptions?populate=*';
            if (planType) {
                url += `&filters[plan_type][$eq]=${planType}`;
            }
            if (duration) {
                url += `&filters[duration][$eq]=${duration}`;
            }
            const response = await cmsApi.get(url);
            return response.data.data;
        } catch (error) {
            console.error('Failed to fetch subscriptions from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single subscription by ID
     */
    async getSubscriptionById(id: number) {
        try {
            const response = await cmsApi.get(`/subscriptions/${id}?populate=*`);
            return response.data.data;
        } catch (error) {
            console.error(`Failed to fetch subscription ${id} from CMS:`, error);
            throw error;
        }
    }

    /**
     * Fetch all parts from Strapi
     */
    async getParts(type?: 'Parts' | 'Repair' | 'Service', category?: string) {
        try {
            let url = '/parts?filters[status][$eq]=ACTIVE&pagination[pageSize]=100';
            if (type) {
                url += `&filters[type][$eq]=${type}`;
            }
            if (category) {
                url += `&filters[category][$eq]=${category}`;
            }
            const response = await cmsApi.get(url);
            return response.data.data;
        } catch (error) {
            console.error('Failed to fetch parts from CMS:', error);
            throw error;
        }
    }

    /**
     * Fetch single part by ID
     */
    async getPartById(id: number) {
        try {
            const response = await cmsApi.get(`/parts/${id}`);
            return response.data.data;
        } catch (error) {
            console.error(`Failed to fetch part ${id} from CMS:`, error);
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
                    id: part.id,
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
