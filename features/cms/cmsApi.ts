import { baseApi } from '@/store/baseApi';

export interface CmsResponse {
  success: boolean;
  message: string;
  data: any;
}

export const cmsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAllCms: builder.query<CmsResponse, void>({
      query: () => '/cms',
      providesTags: ['CMS'],
    }),

    getCmsByKey: builder.query<CmsResponse, string>({
      query: (key) => `/cms/${key}`,
      providesTags: (result, error, key) => [{ type: 'CMS', id: key }],
    }),

    updateCmsByKey: builder.mutation<CmsResponse, { key: string; value: any }>({
      query: ({ key, value }) => ({
        url: `/cms/${key}`,
        method: 'PUT',
        body: { value },
      }),
      invalidatesTags: (result, error, { key }) => [
        'CMS',
        { type: 'CMS', id: key },
      ],
    }),

    uploadImage: builder.mutation<{ success: boolean; data: { url: string; objectName: string } }, FormData>({
      query: (body) => ({
        url: '/uploads/single',
        method: 'POST',
        body,
        formData: true,
      }),
    }),
  }),
});

export const {
  useGetAllCmsQuery,
  useGetCmsByKeyQuery,
  useUpdateCmsByKeyMutation,
  useUploadImageMutation,
} = cmsApi;
