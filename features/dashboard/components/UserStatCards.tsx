import { Users, UserCheck, UserX, Briefcase, Loader, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { UserStats } from '../types';

interface UserStatCardsProps {
  data: UserStats;
}

export function UserStatCards({ data }: UserStatCardsProps) {
  const cards = [
    {
      title: 'Total Users',
      value: data.users.total,
      sub: `${data.users.active} active · ${data.users.suspended} suspended`,
      icon: Users,
      color: 'text-sky-500',
      bg: 'bg-sky-500/10',
    },
    {
      title: 'Active Users',
      value: data.users.active,
      sub: `${data.users.deleted} deleted accounts`,
      icon: UserCheck,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Total Jobs',
      value: data.jobs.total,
      sub: `${data.jobs.completed} completed`,
      icon: Briefcase,
      color: 'text-violet-500',
      bg: 'bg-violet-500/10',
    },
    {
      title: 'Jobs In Progress',
      value: data.jobs.inProgress,
      sub: `${data.jobs.total - data.jobs.inProgress} remaining`,
      icon: Loader,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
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
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}