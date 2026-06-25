'use client';

import { useState, useCallback } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { TablePagination } from '@/components/common/TablePagination';
import { VerificationStatusBadge } from '@/features/verification/components/VerificationStatusBadge';
import { VerificationDocModal } from '@/features/verification/components/VerificationDocModal';
import { useGetVerificationRequestsQuery } from '@/features/verification/verificationApi';
import type {
  VerificationRequest,
  VerificationQuery,
  VerificationStatus,
} from '@/features/verification/types';

const STATUS_OPTIONS: { label: string; value: VerificationStatus | 'ALL' }[] = [
  { label: 'All',         value: 'ALL' },
  { label: 'Pending',     value: 'PENDING' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Approved',    value: 'APPROVED' },
  { label: 'Rejected',    value: 'REJECTED' },
];

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default function VerificationPage() {
  const [query, setQuery] = useState<VerificationQuery>({
    page: 1,
    limit: 10,
    sortBy: 'verification_requested_at',
    sortOrder: 'desc',
    verification_status: 'ALL',
  });

  const [selectedRequest, setSelectedRequest] =
    useState<VerificationRequest | null>(null);

  const { data: response, isLoading, isFetching, isError, refetch } =
    useGetVerificationRequestsQuery(query);

    console.log('Verification requests response:', response);
  const requests = response?.data ?? [];
  const meta = response?.meta;

  const columns: ColumnDef<VerificationRequest>[] = [
    {
      id: 'user',
      header: 'Contractor',
      cell: ({ row }) => {
        const u = row.original.user;
        const initials = `${u.first_name[0]}${u.last_name[0]}`.toUpperCase();
        return (
          <div className="flex items-center gap-3 min-w-45">
            <Avatar className="h-9 w-9 border shrink-0">
              <AvatarImage src={u.profile_url ?? undefined} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {u.first_name} {u.last_name}
              </p>
              <p className="text-xs text-muted-foreground truncate">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'plan',
      header: 'Plan',
      cell: () => (
        <Badge variant="secondary" className="text-xs gap-1 capitalize">
          👑 Premium
        </Badge>
      ),
    },
    {
      id: 'documents',
      header: 'Documents',
      cell: ({ row }) => {
        const docs = row?.original?.verification_documents;
        return (
          <div className="flex items-center gap-1.5">
            <div className="flex -space-x-2">
              {docs?.slice(0, 3).map((url, i) => (
                <div
                  key={i}
                  className="h-8 w-8 rounded-md border-2 border-background overflow-hidden bg-muted"
                >
                  <img
                    src={url}
                    alt={`doc-${i}`}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {docs?.length} file{docs?.length !== 1 ? 's' : ''}
            </span>
          </div>
        );
      },
    },
    {
      id: 'verification_status',
      header: 'Status',
      cell: ({ row }) => (
        <VerificationStatusBadge status={row.original.verification_status} />
      ),
    },
    {
      id: 'requested_at',
      header: 'Requested',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {format(new Date(row.original.verification_requested_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const isPending =
          row.original.verification_status === 'PENDING' ||
          row.original.verification_status === 'IN_PROGRESS';
        return (
          <Button
            size="sm"
            variant={isPending ? 'default' : 'outline'}
            className="h-7 text-xs"
            onClick={() => setSelectedRequest(row.original)}
          >
            {isPending ? 'Review' : 'View'}
          </Button>
        );
      },
    },
  ];

  const table = useReactTable({
    data: requests,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Verification Requests</h1>
            <p className="text-xs text-muted-foreground">
              Review and approve contractor document submissions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isLoading && meta && (
            <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-sm font-bold">{meta.total}</span>
            </div>
          )}

          {/* Status filter */}
          <Select
            value={query.verification_status ?? 'ALL'}
            onValueChange={(val) =>
              setQuery((q) => ({
                ...q,
                verification_status: val as VerificationStatus | 'ALL',
                page: 1,
              }))
            }
          >
            <SelectTrigger className="h-9 w-37.5">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">
            Failed to load verification requests
          </p>
          <Button variant="outline" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}

      {/* Table */}
      {isLoading || isFetching ? (
        <TableSkeleton />
      ) : (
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
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-40 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <ShieldCheck className="h-8 w-8 opacity-30" />
                      <p className="text-sm">No verification requests</p>
                      <p className="text-xs">Try changing the status filter</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedRequest(row.original)}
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
      )}

      {/* Pagination */}
      {meta && (
        <TablePagination
          page={meta.page}
          total={meta.total}
          limit={meta.limit}
          onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
          entityName="requests"
        />
      )}

      {/* Modal */}
      <VerificationDocModal
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
      />

    </div>
  );
}