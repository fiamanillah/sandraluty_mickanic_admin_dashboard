import { z } from 'zod';

const currencies = ['CAD', 'USD', 'EUR', 'GBP'] as const;
const intervals = ['month', 'year'] as const;

export const createPlanSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .regex(/^[A-Za-z0-9\s_-]+$/, 'Name can only contain letters, numbers, spaces, underscores, and hyphens'),
  description: z.string().optional(),
  price: z.number().positive('Price must be greater than 0'),
  currency: z.enum(currencies),
  interval: z.enum(intervals),
  interval_count: z.number().int().positive(),
  
  // Features
  free_profile: z.boolean(),
  browse_and_search_listings: z.boolean(),
  new_job_post_notification_delay: z.number().int().nonnegative(),
  unlimited_bids: z.boolean(),
  highlighted_name: z.boolean(),
  verified_badge: z.boolean(),
  top_client_list_access: z.boolean(),
  discounted_bid_fee_percent: z.number().min(0).max(100),
  targeted_notifications: z.boolean(),
  partner_access: z.boolean(),
  is_active: z.boolean(),
});

export const updatePlanSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  description: z.string().optional(),
  price: z.number().positive('Price must be greater than 0').optional(),
  is_active: z.boolean().optional(),
  
  // Features
  free_profile: z.boolean().optional(),
  browse_and_search_listings: z.boolean().optional(),
  new_job_post_notification_delay: z.number().int().nonnegative().optional(),
  unlimited_bids: z.boolean().optional(),
  highlighted_name: z.boolean().optional(),
  verified_badge: z.boolean().optional(),
  top_client_list_access: z.boolean().optional(),
  discounted_bid_fee_percent: z.number().min(0).max(100).optional(),
  targeted_notifications: z.boolean().optional(),
  partner_access: z.boolean().optional(),
});

export type CreatePlanFormValues = z.infer<typeof createPlanSchema>;
export type UpdatePlanFormValues = z.infer<typeof updatePlanSchema>;
