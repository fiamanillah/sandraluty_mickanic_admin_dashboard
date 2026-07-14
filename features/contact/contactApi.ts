import { baseApi } from '@/store/baseApi';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessagesResponse {
  success: boolean;
  message: string;
  data: ContactMessage[];
}

export const contactApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAllContactMessages: builder.query<ContactMessagesResponse, void>({
      query: () => '/contact',
      providesTags: ['Contact'],
    }),
    deleteContactMessage: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/contact/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Contact'],
    }),
  }),
});

export const {
  useGetAllContactMessagesQuery,
  useDeleteContactMessageMutation,
} = contactApi;
