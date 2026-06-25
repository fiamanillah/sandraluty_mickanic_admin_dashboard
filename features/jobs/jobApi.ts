import { baseApi } from '@/store/baseApi';
import type { JobsResponse, JobsQuery, JobStatus, Job } from './types';

export const jobsApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({

        getAllJobs: builder.query<JobsResponse, JobsQuery>({
            query: (params) => ({
                url: '/admin/jobs',
                params: {
                    page: params.page ?? 1,
                    limit: params.limit ?? 10,
                    sortBy: params.sortBy ?? 'posted_at',
                    sortOrder: params.sortOrder ?? 'desc',
                    ...(params.status && { status: params.status }),
                },
            }),
            providesTags: ['Job'],
        }),

        updateJobStatus: builder.mutation<{ data: Job }, { jobId: string; status: JobStatus }>({
            query: ({ jobId, status }) => ({
                url: `/admin/jobs/${jobId}/status`,
                method: 'PATCH',
                body: { status },
            }),
            // optimistic update — no refetch
            async onQueryStarted({ jobId, status }, { dispatch, queryFulfilled, getState }) {
                const patches: any[] = [];

                // patch all cached query variations
                const state = getState() as any;
                const queries = state.api.queries;

                Object.keys(queries).forEach((key) => {
                    if (!key.startsWith('getAllJobs')) return;
                    const patch = dispatch(
                        jobsApi.util.updateQueryData(
                            'getAllJobs' as const,
                            queries[key].originalArgs,
                            (draft: any) => {
                                const job = draft.data.find((j: any) => j.id === jobId);
                                if (job) job.status = status;
                            }
                        )
                    );
                    patches.push(patch);
                });

                try {
                    await queryFulfilled;
                } catch {
                    patches.forEach((p) => p.undo());
                }
            },
        }),

    }),
});

export const { useGetAllJobsQuery, useUpdateJobStatusMutation } = jobsApi;