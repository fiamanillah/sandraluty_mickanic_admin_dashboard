'use client';

import { useState, useCallback } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  ArrowUpDown, ArrowUp, ArrowDown,
  Briefcase, AlertCircle, ChevronUp, ChevronDown,
} from 'lucide-react';
import { format } from 'date-fns';

import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { TablePagination } from '@/components/common/TablePagination';

import { JobStatusBadge } from '@/features/jobs/components/JobStatusBadge';
import { JobStatusDropdown } from '@/features/jobs/components/JobStatusDropdown';
import type { Job, JobStatus, JobsQuery, SortOrder } from '@/features/jobs/types';
import { useGetAllJobsQuery } from '@/features/jobs/jobApi';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const ALL_STATUSES: { label: string; value: JobStatus | '' }[] = [
  { label: 'All Statuses',  value: '' },
  { label: 'Draft',         value: 'DRAFT' },
  { label: 'Published',     value: 'PUBLISHED' },
  { label: 'In Progress',   value: 'IN_PROGRESS' },
  { label: 'Completed',     value: 'COMPLETED' },
  { label: 'Cancelled',     value: 'CANCELLED' },
  { label: 'Disputed',      value: 'DISPUTED' },
];

function SortIcon({ field, sortBy, sortOrder }: {
  field: string;
  sortBy: string;
  sortOrder: SortOrder;
}) {
  if (sortBy !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />;
  return sortOrder === 'asc'
    ? <ArrowUp className="h-3.5 w-3.5 text-primary" />
    : <ArrowDown className="h-3.5 w-3.5 text-primary" />;
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default function JobsPage() {
  const [query, setQuery] = useState<JobsQuery>({
    page: 1,
    limit: 10,
    sortBy: 'posted_at',
    sortOrder: 'desc',
    status: '',
  });

  const { data: response, isLoading, isFetching, isError, refetch } =
    useGetAllJobsQuery(query);

  const jobs = response?.data ?? [];
  const meta = response?.meta;

  const toggleSort = useCallback((field: string) => {
    setQuery((prev) => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'desc' ? 'asc' : 'desc',
      page: 1,
    }));
  }, []);

  const columns: ColumnDef<Job>[] = [
    {
      id: 'title',
      header: () => (
        <button
          onClick={() => toggleSort('title')}
          className="flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          Job
          <SortIcon field="title" sortBy={query.sortBy!} sortOrder={query.sortOrder!} />
        </button>
      ),
      cell: ({ row }) => {
        const job = row.original;
        return (
          <div className="min-w-50 max-w-65">
            <p className="text-sm font-medium truncate">{job.title}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {job.description}
            </p>
            {job.tags.length > 0 && (
              <div className="flex gap-1 mt-1 flex-wrap">
                {job.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
                {job.tags.length > 2 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{job.tags.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'service',
      header: 'Service',
      cell: ({ row }) => (
        <Badge variant="secondary" className="text-xs whitespace-nowrap">
          {row.original.service?.name ?? '—'}
        </Badge>
      ),
    },
    {
      id: 'consumer',
      header: 'Posted By',
      cell: ({ row }) => {
        const c = row.original.consumer;
        if (!c) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="flex items-center gap-2">
           <Avatar className="h-9 w-9 border">
            <AvatarImage src={c.profile_url ?? undefined} />
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {`${c.first_name[0]}${c.last_name[0]}`.toUpperCase()}
            </AvatarFallback>
          </Avatar>
            <span className="text-sm whitespace-nowrap">
              {c.first_name} {c.last_name}
            </span>
          </div>
        );
      },
    },
    {
      id: 'vehicle_type',
      header: 'Vehicle',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground capitalize">
          {row.original.vehicle_type || '—'}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <JobStatusDropdown
          jobId={row.original.id}
          currentStatus={row.original.status}
        />
      ),
    },
    {
      id: 'posted_at',
      header: () => (
        <button
          onClick={() => toggleSort('posted_at')}
          className="flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          Posted
          <SortIcon field="posted_at" sortBy={query.sortBy!} sortOrder={query.sortOrder!} />
        </button>
      ),
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {format(new Date(row.original.posted_at), 'MMM d, yyyy')}
        </span>
      ),
    },
  ];

  const table = useReactTable({
    data: jobs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-5">

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Briefcase className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Jobs</h1>
            <p className="text-xs text-muted-foreground">
              Monitor and manage all posted jobs
            </p>
          </div>
        </div>

        {/* Stats + filters row */}
        <div className="flex flex-wrap items-center gap-2">
          {!isLoading && meta && (
            <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-sm font-bold">{meta.total}</span>
            </div>
          )}

          {/* Status filter */}
          <Select
            value={query.status || 'all'}
            onValueChange={(val) =>
              setQuery((q) => ({
                ...q,
                status: val === 'all' ? '' : val as JobStatus,
                page: 1,
              }))
            }
          >
            <SelectTrigger className="h-9 w-40">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {ALL_STATUSES.map((s) => (
                <SelectItem key={s.value || 'all'} value={s.value || 'all'}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort order toggle */}
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 text-xs"
            onClick={() =>
              setQuery((q) => ({
                ...q,
                sortOrder: q.sortOrder === 'desc' ? 'asc' : 'desc',
              }))
            }
          >
            {query.sortOrder === 'desc'
              ? <><ChevronDown className="h-3.5 w-3.5" /> Newest</>
              : <><ChevronUp className="h-3.5 w-3.5" /> Oldest</>
            }
          </Button>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load jobs</p>
          <Button variant="outline" size="sm" onClick={refetch}>Try again</Button>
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
              {jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-40 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Briefcase className="h-8 w-8 opacity-30" />
                      <p className="text-sm">No jobs found</p>
                      <p className="text-xs">Try adjusting your filters</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/30 transition-colors">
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
          entityName="jobs"
        />
      )}

    </div>
  );
}
