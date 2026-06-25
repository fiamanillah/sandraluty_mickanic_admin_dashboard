import { DollarSign, CreditCard, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DashboardStats } from '../types';

interface StatCardsProps {
  data: DashboardStats;
}

export function StatCards({ data }: StatCardsProps) {
  const cards = [
    {
      title: 'Total Recharge Revenue',
      value: `$${data.totalRechargeRevenue.toFixed(2)}`,
      sub: `${data.rechargeStats.summary.totalRecharges} total recharges`,
      icon: CreditCard,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      extra: null,
    },
    {
      title: 'Subscription Earnings',
      value: `$${data.totalEarningsFromSubscription.toFixed(2)}`,
      sub: `${data?.subscriptionStats?.summary?.totalSubscriptions} subscriptions sold`,
      icon: DollarSign,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      // ✅ render plan badges
      extra: (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.entries(data.byPlan ?? {}).map(([plan, info]) => (
            <Badge
              key={plan}
              variant="secondary"
              className="text-xs capitalize gap-1"
            >
              {plan}
              <span className="font-bold">{info.count}</span>
              <span className="text-muted-foreground">· ${info.revenue.toFixed(2)}</span>
            </Badge>
          ))}
        </div>
      ),
    },
    {
      title: 'Active Subscriptions',
      value: data.numberOfActiveSubscriptions.toString(),
      sub: 'Currently active',
      icon: Users,
      color: 'text-violet-500',
      bg: 'bg-violet-500/10',
      extra: null,
    },
    {
      title: 'Total Revenue',
      value: `$${(data.totalRechargeRevenue + data.totalEarningsFromSubscription).toFixed(2)}`,
      sub: 'Recharge + Subscriptions',
      icon: TrendingUp,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      extra: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`rounded-md p-2 ${card.bg}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
              {card.extra} {/* ✅ plan badges render here */}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
