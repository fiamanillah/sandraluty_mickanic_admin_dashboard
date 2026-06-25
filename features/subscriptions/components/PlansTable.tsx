'use client';

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Edit2, Trash2, Check, X } from 'lucide-react';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { SubscriptionPlan } from '../types';

interface PlansTableProps {
  data: SubscriptionPlan[];
  isLoading: boolean;
  onEdit: (plan: SubscriptionPlan) => void;
  onDelete: (plan: SubscriptionPlan) => void;
}

export function PlansTable({ data, isLoading, onEdit, onDelete }: PlansTableProps) {
  const columns: ColumnDef<SubscriptionPlan>[] = [
    {
      id: 'name',
      header: 'Plan Name',
      cell: ({ row }) => {
        const plan = row.original;
        return (
          <div className="flex flex-col min-w-40">
            <span className="font-semibold text-sm">{plan.name}</span>
            <span className="text-xs text-muted-foreground font-mono">key: {plan.key}</span>
            {plan.description && (
              <span className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                {plan.description}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'price',
      header: 'Price & Billing',
      cell: ({ row }) => {
        const plan = row.original;
        return (
          <div className="flex flex-col">
            <span className="font-medium text-sm">
              ${parseFloat(plan.price).toFixed(2)} {plan.currency}
            </span>
            <span className="text-xs text-muted-foreground capitalize">
              Every {plan.interval_count > 1 ? `${plan.interval_count} ` : ''}{plan.interval}
            </span>
          </div>
        );
      },
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const plan = row.original;
        return (
          <Badge
            variant="outline"
            className={
              plan.is_active
                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
            }
          >
            {plan.is_active ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    },
    {
      id: 'features',
      header: 'Features Summary',
      cell: ({ row }) => {
        const plan = row.original;
        const features = [];
        if (plan.free_profile) features.push('Free Profile');
        if (plan.browse_and_search_listings) features.push('Search Listings');
        if (plan.unlimited_bids) features.push('Unlimited Bids');
        if (plan.highlighted_name) features.push('Highlighted Name');
        if (plan.verified_badge) features.push('Verified Badge');
        if (plan.top_client_list_access) features.push('Client List Access');
        if (plan.targeted_notifications) features.push('Targeted Notifications');
        if (plan.partner_access) features.push('Partner Access');
        
        const bidDiscount = parseFloat(plan.discounted_bid_fee_percent);
        if (bidDiscount > 0) {
          features.push(`${bidDiscount}% Bid Discount`);
        }

        return (
          <div className="flex flex-wrap gap-1 max-w-100">
            {features.map((f, i) => (
              <Badge key={i} variant="secondary" className="text-[10px] py-0 px-1.5 font-normal capitalize">
                {f}
              </Badge>
            ))}
            {features.length === 0 && (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        );
      },
    },
    {
      id: 'delay',
      header: 'Notification Delay',
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.new_job_post_notification_delay}s
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const plan = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(plan)}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(plan)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-xl border overflow-hidden">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="bg-muted/50 hover:bg-muted/50">
              {hg.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground h-10"
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-40 text-center">
                <p className="text-sm text-muted-foreground">No subscription plans found</p>
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="hover:bg-muted/30 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
