import { baseApi } from '@/store/baseApi';
import type {
  PlansResponse,
  SinglePlanResponse,
  UserSubscriptionsResponse,
  SingleUserSubscriptionResponse,
  CreateSubscriptionPlanInput,
  UpdateSubscriptionPlanInput,
  UpdateUserSubscriptionInput,
  UserSubscriptionsQuery,
  DeletePlanResponse,
  CancelSubscriptionResponse,
} from './types';

export const subscriptionsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getPlans: builder.query<PlansResponse, boolean | undefined>({
      query: (isActive) => ({
        url: '/admin/subscriptions/plans',
        params: isActive !== undefined ? { isActive: String(isActive) } : undefined,
      }),
      providesTags: ['SubscriptionPlan'],
    }),

    getPlanById: builder.query<SinglePlanResponse, string>({
      query: (id) => `/admin/subscriptions/plans/${id}`,
      providesTags: (result, error, id) => [{ type: 'SubscriptionPlan', id }],
    }),

    createPlan: builder.mutation<SinglePlanResponse, CreateSubscriptionPlanInput>({
      query: (body) => ({
        url: '/admin/subscriptions/plans',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SubscriptionPlan'],
    }),

    updatePlan: builder.mutation<SinglePlanResponse, { id: string; body: UpdateSubscriptionPlanInput }>({
      query: ({ id, body }) => ({
        url: `/admin/subscriptions/plans/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        'SubscriptionPlan',
        { type: 'SubscriptionPlan', id },
      ],
    }),

    deletePlan: builder.mutation<DeletePlanResponse, string>({
      query: (id) => ({
        url: `/admin/subscriptions/plans/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SubscriptionPlan'],
    }),

    getUserSubscriptions: builder.query<UserSubscriptionsResponse, UserSubscriptionsQuery>({
      query: (params) => ({
        url: '/admin/subscriptions/user-subscriptions',
        params,
      }),
      providesTags: ['UserSubscription'],
    }),

    updateUserSubscription: builder.mutation<
      SingleUserSubscriptionResponse,
      { userId: string; planId: string; body: UpdateUserSubscriptionInput }
    >({
      query: ({ userId, planId, body }) => ({
        url: `/admin/subscriptions/user-subscriptions/${userId}/${planId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['UserSubscription', 'User'],
    }),

    cancelUserSubscription: builder.mutation<CancelSubscriptionResponse, { userId: string; planId: string }>({
      query: ({ userId, planId }) => ({
        url: `/admin/subscriptions/user-subscriptions/${userId}/${planId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['UserSubscription', 'User'],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useGetPlanByIdQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
  useGetUserSubscriptionsQuery,
  useUpdateUserSubscriptionMutation,
  useCancelUserSubscriptionMutation,
} = subscriptionsApi;
