'use client';

import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { UserFilters, UserStatus } from '../types';

interface UsersFiltersProps {
    filters: UserFilters;
    onChange: (filters: UserFilters) => void;
}

const STATUS_OPTIONS: { label: string; value: UserStatus | 'all' }[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Suspended', value: 'SUSPENDED' },
];

const PLAN_OPTIONS = [
    { label: 'All Plans', value: 'all' },
    { label: 'Free', value: 'free' },
    { label: 'Pro', value: 'pro' },
    { label: 'Premium', value: 'premium' },
];

export function UsersFilters({ filters, onChange }: UsersFiltersProps) {
    const hasActiveFilters = filters.search || filters.status || filters.plan;

    const reset = () => onChange({ page: 1, limit: 10 });

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Search */}
            <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search name or email..."
                    value={filters.search ?? ''}
                    onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
                    className="pl-9 h-9"
                />
            </div>

            {/* Status filter */}
            <Select
                value={filters.status ?? ''}
                onValueChange={(val) =>
                    onChange({ ...filters, status: val as UserStatus | '', page: 1 })
                }
            >
                <SelectTrigger className="h-9 w-37.5">
                    <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Plan filter */}
            <Select
                value={filters.plan ?? ''}
                onValueChange={(val) => onChange({ ...filters, plan: val, page: 1 })}
            >
                <SelectTrigger className="h-9 w-35">
                    <SelectValue placeholder="All Plans" />
                </SelectTrigger>
                <SelectContent>
                    {PLAN_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Clear filters */}
            {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={reset} className="h-9 gap-1.5 text-muted-foreground">
                    <X className="h-3.5 w-3.5" />
                    Clear
                </Button>
            )}
        </div>
    );
}