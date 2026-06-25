'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { RechargeChartEntry } from '../types';
import { format, parseISO } from 'date-fns';

interface RechargeBarChartProps {
  data: RechargeChartEntry[];
  period: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-background p-3 shadow-md text-sm">
      <p className="font-medium mb-1">{label}</p>
      <p className="text-blue-500">Revenue: <span className="font-semibold">${payload[0]?.value}</span></p>
      <p className="text-muted-foreground">Recharges: <span className="font-semibold">{payload[1]?.value}</span></p>
    </div>
  );
};

export function RechargeBarChart({ data, period }: RechargeBarChartProps) {
  const formatted = data.map((entry) => ({
    ...entry,
    label: format(parseISO(entry.date), period === 'month' ? 'MMM d' : 'EEE, MMM d'),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recharge Revenue</CardTitle>
        <CardDescription>Daily recharge amounts and count</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={formatted} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))' }} />
            <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Amount" />
            <Bar dataKey="count" fill="hsl(var(--primary) / 0.3)" radius={[4, 4, 0, 0]} name="Count" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}