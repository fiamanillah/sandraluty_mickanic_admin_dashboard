export type Interval = 'month' | 'year';
export type Currency = 'CAD' | 'USD' | 'EUR' | 'GBP';

export type SubscriptionStatus =
  | 'TRIALING'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'PAST_DUE'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'INCOMPLETE';

export type VerificationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'REJECTED';

export interface SubscriptionPlan {
  id: string;
  key: string;
  name: string;
  description: string | null;
  price: string; // Decimals are returned as strings in JSON responses
  currency: Currency;
  duration_days: number | null;
  interval: Interval;
  interval_count: number;
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  
  // Features
  free_profile: boolean;
  browse_and_search_listings: boolean;
  new_job_post_notification_delay: number;
  unlimited_bids: boolean;
  highlighted_name: boolean;
  verified_badge: boolean;
  top_client_list_access: boolean;
  discounted_bid_fee_percent: string;
  targeted_notifications: boolean;
  partner_access: boolean;

  is_active: boolean;
  created_at: string;
  updated_at: string;
  _count?: {
    userSubscriptions: number;
  };
}

export interface UserSubscription {
  user_id: string;
  plan_id: string;
  planType: string | null;
  status: SubscriptionStatus;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  stripe_price_id: string | null;
  stripe_product_id: string | null;
  trial_end_date: string | null;
  auto_renew: boolean;
  current_period_start: string | null;
  current_period_end: string | null;
  canceled_at: string | null;
  cancellation_comment: string | null;
  cancellation_feedback: string | null;
  cancel_at_period_end: boolean | null;

  // Overridden features
  free_profile: boolean;
  browse_and_search_listings: boolean;
  new_job_post_notification_delay: number;
  unlimited_bids: boolean;
  highlighted_name: boolean;
  verified_badge: boolean;
  top_client_list_access: boolean;
  discounted_bid_fee_percent: string;
  targeted_notifications: boolean;
  partner_access: boolean;

  hosted_invoice_url: string | null;
  verification_status: VerificationStatus | null;
  verification_requested_at: string | null;
  verification_approved_at: string | null;
  verification_rejected_at: string | null;
  verification_rejection_reason: string | null;
  verification_documents: string[] | null;

  created_at: string;
  updated_at: string;

  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    profile_url: string | null;
    role: string;
  };
  plan: {
    id: string;
    name: string;
    price: string;
    currency: Currency;
    interval: Interval;
  };
}

export interface CreateSubscriptionPlanInput {
  name: string;
  description?: string;
  price: number;
  currency?: Currency;
  interval?: Interval;
  interval_count?: number;
  duration_days?: number;
  free_profile?: boolean;
  browse_and_search_listings?: boolean;
  new_job_post_notification_delay?: number;
  unlimited_bids?: boolean;
  highlighted_name?: boolean;
  verified_badge?: boolean;
  top_client_list_access?: boolean;
  discounted_bid_fee_percent?: number;
  targeted_notifications?: boolean;
  partner_access?: boolean;
  is_active?: boolean;
}

export interface UpdateSubscriptionPlanInput {
  name?: string;
  description?: string;
  is_active?: boolean;
  free_profile?: boolean;
  browse_and_search_listings?: boolean;
  new_job_post_notification_delay?: number;
  unlimited_bids?: boolean;
  highlighted_name?: boolean;
  verified_badge?: boolean;
  top_client_list_access?: boolean;
  discounted_bid_fee_percent?: number;
  targeted_notifications?: boolean;
  partner_access?: boolean;
}

export interface UpdateUserSubscriptionInput {
  status?: SubscriptionStatus;
  auto_renew?: boolean;
  trial_end_date?: string | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  verification_status?: VerificationStatus | null;
  verification_rejection_reason?: string | null;
  free_profile?: boolean;
  browse_and_search_listings?: boolean;
  new_job_post_notification_delay?: number;
  unlimited_bids?: boolean;
  highlighted_name?: boolean;
  verified_badge?: boolean;
  top_client_list_access?: boolean;
  discounted_bid_fee_percent?: number;
  targeted_notifications?: boolean;
  partner_access?: boolean;
}

export interface UserSubscriptionsQuery {
  page: number;
  limit: number;
  status?: string;
  planId?: string;
  planType?: string;
  search?: string;
}

export interface PlansResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: SubscriptionPlan[];
}

export interface UserSubscriptionsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: UserSubscription[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SinglePlanResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: SubscriptionPlan;
}

export interface SingleUserSubscriptionResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: UserSubscription;
}

export interface DeletePlanResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: {
    deactivated?: boolean;
    deleted?: boolean;
    message: string;
    plan?: SubscriptionPlan;
  };
}

export interface CancelSubscriptionResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: {
    success: boolean;
    message: string;
  };
}

