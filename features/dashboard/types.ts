export type Period = 'day' | 'week' | 'month';

export interface RechargeChartEntry {
  date: string;
  amount: number;
  count: number;
}

export interface SubscriptionChartEntry {
  date: string;
  revenue: number;
  count: number;
}

export interface UserStats {
  users: {
    total: number;
    active: number;
    suspended: number;
    deleted: number;
  };
  jobs: {
    total: number;
    inProgress: number;
    completed: number;
  };
}

export interface DashboardStats {
  totalRechargeRevenue: number;
  totalEarningsFromSubscription: number;
   byPlan: Record<string, { count: number; revenue: number }>;
  numberOfActiveSubscriptions: number;
  rechargeStats: {
    rechargechartData: RechargeChartEntry[];
    summary: {
      totalMoney: number;
      totalRecharges: number;
      period: Period;
    };
  };
  subscriptionStats: {
    subscriptionChartData: SubscriptionChartEntry[];
    summary: {
      totalMoney: number;
      totalSubscriptions: number;
      period: Period;
    };
  };
  userStats: UserStats; 
}

export interface DashboardStatsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: DashboardStats;
}