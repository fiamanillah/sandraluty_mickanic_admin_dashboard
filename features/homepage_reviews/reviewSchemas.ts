import { z } from 'zod';

export const reviewSchema = z.object({
    reviewer_name: z.string().min(2, 'Name must be at least 2 characters'),
    rating: z
        .number('Rating is required')
        .min(1, 'Min rating is 1')
        .max(5, 'Max rating is 5'),
    comment: z.string().min(10, 'Comment must be at least 10 characters'),
    service_id: z.string().uuid('Please select a service'),
    profile_image: z
        .instanceof(typeof window !== 'undefined' ? File : Object as any)
        .optional()
        .nullable(),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;