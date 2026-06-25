'use client';

import { useState } from 'react';
import { useGetDashboardStatsQuery } from '@/features/dashboard/dashboardApi';
import { StatCards } from '@/features/dashboard/components/StatCards';
import { UserStatCards } from '@/features/dashboard/components/UserStatCards'; // ✅ new
import { RechargeBarChart } from '@/features/dashboard/components/RechargeBarChart';
import { SubscriptionAreaChart } from '@/features/dashboard/components/SubscriptionAreaChart';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import type { Period } from '@/features/dashboard/types';

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Daily', value: 'day' },
  { label: 'Weekly', value: 'week' },
  { label: 'Monthly', value: 'month' },
];

function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-32 rounded-xl" />
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <Skeleton className="h-91 rounded-xl" />;
}

export default function OverviewPage() {
  const [period, setPeriod] = useState<Period>('month');
  const { data: response, isLoading, isError, refetch } = useGetDashboardStatsQuery(period);

  const stats = response?.data;

  return (
    <div className="space-y-6">

      {/* Page heading + period filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Monitor your revenue, subscriptions, users and jobs activity
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border bg-muted p-1">
          {PERIODS.map((p) => (
            <Button
              key={p.value}
              variant={period === p.value ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setPeriod(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load dashboard stats</p>
          <Button variant="outline" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}

      {/* Revenue stat cards */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-0.5">
          Revenue
        </p>
        {isLoading ? <StatCardsSkeleton /> : stats && <StatCards data={stats} />}
      </div>

      {/* ✅ User & Job stat cards */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-0.5">
          Users & Jobs
        </p>
        {isLoading ? <StatCardsSkeleton /> : stats && <UserStatCards data={stats.userStats} />}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {isLoading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : stats && (
          <>
            <RechargeBarChart
              data={stats.rechargeStats.rechargechartData}
              period={period}
            />
            <SubscriptionAreaChart
              data={stats.subscriptionStats.subscriptionChartData}
              period={period}
            />
          </>
        )}
      </div>

    </div>
  );
}