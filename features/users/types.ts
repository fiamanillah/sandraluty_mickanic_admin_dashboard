export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED';
export type UserRole = 'CONSUMER' | 'CONTRACTOR';

export interface Subscription {
  planType: string;
  verification_status: string;
  status: string;
}

export interface User {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  username: string | null;
  email: string;
  phone: string;
  profile_url: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  user_status: UserStatus;
  user_deleted: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  credit_wallet: { balance: string };
  contractor: { average_rating: string; completed_jobs_count: number } | null;
  subscriptions: Subscription[];
}

export interface UsersResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: User[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserFilters {
  search?: string;
  status?: UserStatus | '';
  plan?: string;
  page?: number;
  limit?: number;
}

export interface UpdateUserStatusRequest {
  userId: string;
  user_status: UserStatus;
}