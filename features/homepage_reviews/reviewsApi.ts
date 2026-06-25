import { baseApi } from '@/store/baseApi';
import type { ReviewsResponse, Review } from './types';

export const reviewsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({

    getHomePageReviews: builder.query<ReviewsResponse, void>({
      query: () => '/admin/reviews/home-page',
      providesTags: ['Homepage_Review'],
    }),

    createReview: builder.mutation<{ data: Review }, FormData>({
      query: (body) => ({
        url: '/admin/reviews/home-page',
        method: 'POST',
        body,
        formData: true,
      }),
      invalidatesTags: ['Homepage_Review'],
    }),

    updateReview: builder.mutation<{ data: Review }, { id: string; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/admin/reviews/home-page/${id}`,
        method: 'PATCH',
        body,
        formData: true,
      }),
      invalidatesTags: ['Homepage_Review'],
    }),

    deleteReview: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/reviews/home-page/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Homepage_Review'],
    }),

  }),
});

export const {
  useGetHomePageReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewsApi;