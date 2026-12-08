import { api, type Paginated } from '@/lib/api';
import { DASHBOARD_ENDPOINTS } from '../constants/dashboard.constants';
import type { DashboardActivityItem } from '../types/dashboard.types';

export const dashboardApi = {
  async getActivity(
    params: { page: number; limit: number },
    signal?: AbortSignal
  ): Promise<DashboardActivityItem[]> {
    const response = await api.get<
      Paginated<DashboardActivityItem> | DashboardActivityItem[]
    >(DASHBOARD_ENDPOINTS.activity, { query: params, signal });

    if (Array.isArray(response)) {
      return response;
    }
    return response?.data ?? [];
  },
};
