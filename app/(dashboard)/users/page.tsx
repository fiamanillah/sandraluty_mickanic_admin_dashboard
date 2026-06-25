'use client';

import { useState, useCallback } from 'react';
import { Users } from 'lucide-react';
import { UsersTable } from '@/features/users/components/UsersTable';
import { UsersFilters } from '@/features/users/components/UsersFilters';
import { TablePagination } from '@/components/common/TablePagination';

import type { UserFilters } from '@/features/users/types';
import { useGetUsersQuery } from '@/features/users/userApi';
import { useDebounce } from '@/hooks/useDebounce';

const DEFAULT_FILTERS: UserFilters = {
  page: 1,
  limit: 10,
  search: '',
  status: '',
  plan: '',
};

export default function UsersPage() {
  const [filters, setFilters] = useState<UserFilters>(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search ?? '', 500);

  const { data: response, isLoading, isFetching } = useGetUsersQuery({
    ...filters,
    search: debouncedSearch,
  });

  const users = response?.data ?? [];

  const total = response?.meta?.total ?? 0;

  const handleFilterChange = useCallback((newFilters: UserFilters) => {
    setFilters(newFilters);
  }, []);

  return (
    <div className="space-y-5">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Users</h1>
            <p className="text-xs text-muted-foreground">
              Manage and monitor all registered users
            </p>
          </div>
        </div>

        {/* Total count pill */}
        {!isLoading && (
          <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="text-sm font-bold">{total}</span>
          </div>
        )}
      </div>

      {/* Filters */}
      <UsersFilters filters={filters} onChange={handleFilterChange} />

      {/* Table */}
      <UsersTable data={users} isLoading={isLoading || isFetching} />

      {/* Pagination */}
      <TablePagination
        page={filters.page ?? 1}
        total={total}
        limit={filters.limit ?? 10}
        onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
        entityName="users"
      />

    </div>
  );
}