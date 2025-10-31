import api from './api';
import type { DashboardData } from '../types/dashboard';

export const dashboardService = {
  getDashboardData: async (startDate?: string, endDate?: string): Promise<DashboardData> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const queryString = params.toString();
    const url = queryString ? `/dashboard?${queryString}` : '/dashboard';

    const response = await api.get<DashboardData>(url);
    return response.data;
  },
};

export default dashboardService;
