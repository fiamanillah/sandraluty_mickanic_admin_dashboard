'use client';

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { Star, Wallet, Crown } from 'lucide-react';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { UserRoleBadge } from './UserRoleBadge';
import { UserStatusDropdown } from './UserStatusDropdown';
import type { User } from '../types';

interface UsersTableProps {
  data: User[];
  isLoading: boolean;
}

const columns: ColumnDef<User>[] = [
  {
    id: 'user',
    header: 'User',
    cell: ({ row }) => {
      const u = row.original;
      const fullName = `${u.first_name} ${u.last_name}`;
      const initials = `${u.first_name[0]}${u.last_name[0]}`.toUpperCase();
      return (
        <div className="flex items-center gap-3 min-w-50">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src={u.profile_url ?? undefined} />
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium truncate">{fullName}</p>
              {u.subscriptions.some(s => s.status === 'ACTIVE') && (
                <Crown className="h-3 w-3 text-amber-500 shrink-0" />
              )}
            </div>
            <p className="text-xs text-muted-foreground truncate">{u.email}</p>
          </div>
        </div>
      );
    },
  },
  {
    id: 'role',
    header: 'Current Role',
    cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
  },
  {
    id: 'status',
    header: 'Status ',
    cell: ({ row }) => (
      <UserStatusDropdown
        userId={row.original.id}
        currentStatus={row.original.user_status}
      />
    ),
  },
  {
    id: 'subscription',
    header: 'Plan',
    cell: ({ row }) => {
      const sub = row.original.subscriptions[0];
      if (!sub) return <span className="text-xs text-muted-foreground">Free</span>;
      return (
        <div className="flex flex-col gap-0.5">
          <Badge variant="secondary" className="w-fit text-xs capitalize gap-1">
            <Crown className="h-2.5 w-2.5 text-amber-500" />
            {sub.planType}
          </Badge>
          <span className="text-[10px] text-muted-foreground capitalize">
            {sub.verification_status}
          </span>
        </div>
      );
    },
  },
  {
    id: 'wallet',
    header: 'Wallet',
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-sm">
        <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-medium">
          ${parseFloat(row.original.credit_wallet.balance).toFixed(2)}
        </span>
      </div>
    ),
  },
  {
    id: 'contractor',
    header: 'Rating / Jobs',
    cell: ({ row }) => {
      const c = row.original.contractor;
      if (!c) return <span className="text-xs text-muted-foreground">—</span>;
      return (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1 text-xs">
            <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
            <span className="font-medium">{parseFloat(c.average_rating).toFixed(1)}</span>
          </div>
          <span className="text-[10px] text-muted-foreground">
            {c.completed_jobs_count} jobs done
          </span>
        </div>
      );
    },
  },
  {
    id: 'verified',
    header: 'Verified',
    cell: ({ row }) => {
      const u = row.original;
      return (
        <div className="flex flex-col gap-0.5 text-[10px]">
          <span className={u.email_verified ? 'text-emerald-500' : 'text-muted-foreground'}>
            {u.email_verified ? '✓' : '✗'} Email
          </span>
          <span className={u.phone_verified ? 'text-emerald-500' : 'text-muted-foreground'}>
            {u.phone_verified ? '✓' : '✗'} Phone
          </span>
        </div>
      );
    },
  },
  {
    id: 'joined',
    header: 'Joined',
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {format(new Date(row.original.created_at), 'MMM d, yyyy')}
      </span>
    ),
  },
];

export function UsersTable({ data, isLoading }: UsersTableProps) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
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
                <TableHead key={header.id} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground h-10">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-40 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <p className="text-sm">No users found</p>
                  <p className="text-xs">Try adjusting your filters</p>
                </div>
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