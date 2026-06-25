import { z } from 'zod';

const baseServiceSchema = {
    name: z.string().min(2, 'Name must be at least 2 characters'),
    service_fee: z
        .number('Must be a number')
        .min(0, 'Fee must be 0 or more'),
    icon_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    description: z.string().optional(),
};

export const createServiceSchema = z.object({
    ...baseServiceSchema,
    
});

export const updateServiceSchema = z.object({
    ...baseServiceSchema,
    is_active: z.boolean(),
});

export type CreateServiceFormValues = z.infer<typeof createServiceSchema>;
export type UpdateServiceFormValues = z.infer<typeof updateServiceSchema>;