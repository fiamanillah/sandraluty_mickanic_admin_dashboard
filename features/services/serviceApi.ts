import { baseApi } from '@/store/baseApi';
import type {
    ServicesResponse,
    CreateServiceInput,
    UpdateServiceInput,
    Service,
} from './types';

export const servicesApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({

        getServices: builder.query<ServicesResponse, void>({
            query: () => '/admin/service-category',
            providesTags: ['Service'],
        }),

        createService: builder.mutation<{ data: Service }, CreateServiceInput>({
            query: (body) => ({
                url: '/admin/service-category/create',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Service'],
        }),

        updateService: builder.mutation<{ data: Service }, { id: string; body: UpdateServiceInput }>({
            query: ({ id, body }) => ({
                url: `/admin/service-category/update/${id}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: ['Service'],
        }),

        deleteService: builder.mutation<void, string>({
            query: (id) => ({
                url: `/admin/service-category/delete/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Service'],
        }),

    }),
});

export const {
    useGetServicesQuery,
    useCreateServiceMutation,
    useUpdateServiceMutation,
    useDeleteServiceMutation,
} = servicesApi;