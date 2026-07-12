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
  }),
});

export const {
  useGetAllCmsQuery,
  useGetCmsByKeyQuery,
  useUpdateCmsByKeyMutation,
} = cmsApi;
