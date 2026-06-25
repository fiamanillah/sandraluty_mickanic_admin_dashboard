import { baseApi } from '@/store/baseApi';
import type { DashboardStatsResponse, Period } from './types';

export const dashboardApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStatsResponse, Period>({
      query: (period) => ({
        url: '/admin/overview/dashboard-stats',
        params: { period },
      }),
      providesTags: ['Dashboard'],
    }),
  }),
});

export const { useGetDashboardStatsQuery } = dashboardApi;