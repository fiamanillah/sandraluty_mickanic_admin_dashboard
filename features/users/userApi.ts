import { baseApi } from '@/store/baseApi';
import { UpdateUserStatusRequest, UserFilters, UsersResponse } from './types';


export const usersApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({

        getUsers: builder.query<UsersResponse, UserFilters>({
            query: (filters) => ({
                url: '/admin/users',
                params: {
                    ...(filters.search && { search: filters.search }),
                    ...(filters.status && { status: filters.status }),
                    ...(filters.plan && { plan: filters.plan }),
                    page: filters.page ?? 1,
                    limit: filters.limit ?? 5,
                },
            }),
            providesTags: ['User'],
        }),

        updateUserStatus: builder.mutation<void, UpdateUserStatusRequest>({
            query: ({ userId, user_status }) => ({
                url: `/admin/users/${userId}/status`,
                method: 'PATCH',
                body: { user_status },
            }),
            invalidatesTags: ['User'],
        }),


    }),
});

export const { useGetUsersQuery, useUpdateUserStatusMutation } = usersApi;