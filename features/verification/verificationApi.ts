import { baseApi } from '@/store/baseApi';
import type {
    VerificationResponse,
    VerificationQuery,
    VerifyContractorBody,
    VerifyContractorResult,
} from './types';

export const verificationApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({

        getVerificationRequests: builder.query<VerificationResponse, VerificationQuery>({
            query: (params) => ({
                url: '/admin/users/verification-requests',
                params: {
                    page: params.page ?? 1,
                    limit: params.limit ?? 10,
                    sortBy: params.sortBy ?? 'verification_requested_at',
                    sortOrder: params.sortOrder ?? 'desc',
                    verification_status: params.verification_status ?? 'ALL',
                },
            }),
            providesTags: ['Verification'],
        }),

        verifyContractor: builder.mutation<VerifyContractorResult, { contractorId: string; planId: string; body: VerifyContractorBody }>({
            query: ({ contractorId, planId, body }) => ({
                url: `/admin/users/${contractorId}/${planId}/verify`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Verification'],
        }),

    }),
});

export const {
    useGetVerificationRequestsQuery,
    useVerifyContractorMutation,
} = verificationApi;