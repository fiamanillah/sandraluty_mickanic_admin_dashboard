import { baseApi } from '@/store/baseApi';
import { ApiResponse, AuthResponse, AuthUser, ForgotPasswordRequest, LoginRequest, ResetPasswordRequest } from '@/types/api.types';


export const authApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({

    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),

    logout: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),

    getMe: builder.query<ApiResponse<AuthUser>, void>({
      query: () => '/users/me',
      providesTags: ['Auth', 'User'],
    }),

    forgotPassword: builder.mutation<{ message: string }, ForgotPasswordRequest>({
      query: (body) => ({
        url: '/auth/forget-password',
        method: 'POST',
        body,
      }),
    }),

    verifyResetOtp: builder.mutation<any, any>({
      query: (body) => ({
        url: '/auth/verify-reset-otp',
        method: 'POST',
        body
      })
    }),

    resetPassword: builder.mutation<{ message: string }, ResetPasswordRequest>({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),

  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useVerifyResetOtpMutation,
  useResetPasswordMutation,
} = authApi;