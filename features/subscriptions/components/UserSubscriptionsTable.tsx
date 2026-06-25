'use client';

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { Crown, Wallet, ShieldAlert, Edit2 } from 'lucide-react';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { VerificationStatusBadge } from '@/features/verification/components/VerificationStatusBadge';
import type { UserSubscription, SubscriptionStatus } from '../types';

interface UserSubscriptionsTableProps {
  data: UserSubscription[];
  isLoading: boolean;
  onEdit: (sub: UserSubscription) => void;
}

const statusConfig: Record<SubscriptionStatus, { label: string; classes: string }> = {
  ACTIVE:     { label: 'Active',     classes: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  TRIALING:   { label: 'Trialing',   classes: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  INACTIVE:   { label: 'Inactive',   classes: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
  PAST_DUE:   { label: 'Past Due',   classes: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  CANCELLED:  { label: 'Cancelled',  classes: 'bg-red-500/10 text-red-600 border-red-500/20' },
  EXPIRED:    { label: 'Expired',    classes: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
  INCOMPLETE: { label: 'Incomplete', classes: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
};

export function UserSubscriptionsTable({ data, isLoading, onEdit }: UserSubscriptionsTableProps) {
  const columns: ColumnDef<UserSubscription>[] = [
    {
      id: 'user',
      header: 'Contractor',
      cell: ({ row }) => {
        const sub = row.original;
        const u = sub.user;
        if (!u) return <span className="text-xs text-muted-foreground">—</span>;
        
        const fullName = `${u.first_name} ${u.last_name}`;
        const initials = `${u.first_name[0]}${u.last_name[0]}`.toUpperCase();
        return (
          <div className="flex items-center gap-3 min-w-50">
            <Avatar className="h-9 w-9 border shrink-0">
              <AvatarImage src={u.profile_url ?? undefined} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{fullName}</p>
              <p className="text-xs text-muted-foreground truncate">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'plan',
      header: 'Subscribed Plan',
      cell: ({ row }) => {
        const sub = row.original;
        return (
          <div className="flex flex-col gap-0.5">
            <Badge variant="secondary" className="w-fit text-xs capitalize gap-1 py-0 px-1.5 font-normal">
              <Crown className="h-3 w-3 text-amber-500 shrink-0" />
              {sub.plan?.name || sub.planType || 'Free'}
            </Badge>
            {sub.plan && (
              <span className="text-[10px] text-muted-foreground">
                ${parseFloat(sub.plan.price).toFixed(2)} / {sub.plan.interval}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'status',
      header: 'Billing Status',
      cell: ({ row }) => {
        const sub = row.original;
        const conf = statusConfig[sub.status] ?? statusConfig.INACTIVE;
        return (
          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${conf.classes}`}>
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
            {conf.label}
          </span>
        );
      },
    },
    {
      id: 'dates',
      header: 'Current Period',
      cell: ({ row }) => {
        const sub = row.original;
        if (!sub.current_period_start || !sub.current_period_end) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="flex flex-col text-xs text-muted-foreground whitespace-nowrap">
            <span>Start: {format(new Date(sub.current_period_start), 'MMM d, yyyy')}</span>
            <span>End: {format(new Date(sub.current_period_end), 'MMM d, yyyy')}</span>
          </div>
        );
      },
    },
    {
      id: 'auto_renew',
      header: 'Auto Renew',
      cell: ({ row }) => {
        const sub = row.original;
        return (
          <Badge
            variant="outline"
            className={
              sub.auto_renew
                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
            }
          >
            {sub.auto_renew ? 'Yes' : 'No'}
          </Badge>
        );
      },
    },
    {
      id: 'verification',
      header: 'Doc Verification',
      cell: ({ row }) => {
        const sub = row.original;
        if (!sub.verification_status) {
          return <span className="text-xs text-muted-foreground">No Request</span>;
        }
        return (
          <div className="flex flex-col gap-0.5">
            <VerificationStatusBadge status={sub.verification_status} />
            {sub.verification_status === 'REJECTED' && sub.verification_rejection_reason && (
              <span className="text-[10px] text-destructive flex items-center gap-0.5 truncate max-w-40" title={sub.verification_rejection_reason}>
                <ShieldAlert className="h-2.5 w-2.5 shrink-0" />
                {sub.verification_rejection_reason}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={() => onEdit(row.original)}
          >
            <Edit2 className="h-3 w-3" />
            Manage
          </Button>
        </div>
      ),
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
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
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
                <p className="text-sm text-muted-foreground">No user subscriptions found</p>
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
