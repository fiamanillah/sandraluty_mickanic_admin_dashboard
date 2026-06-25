'use client';

import { useState } from 'react';
import { Crown, Plus, Search, HelpCircle, Users, CreditCard, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { TablePagination } from '@/components/common/TablePagination';

// Subscriptions feature imports
import { PlansTable } from '@/features/subscriptions/components/PlansTable';
import { PlanFormModal } from '@/features/subscriptions/components/PlanFormModal';
import { DeletePlanDialog } from '@/features/subscriptions/components/DeletePlanDialog';
import { UserSubscriptionsTable } from '@/features/subscriptions/components/UserSubscriptionsTable';
import { UserSubscriptionEditModal } from '@/features/subscriptions/components/UserSubscriptionEditModal';

import {
  useGetPlansQuery,
  useGetUserSubscriptionsQuery,
} from '@/features/subscriptions/subscriptionsApi';
import type { SubscriptionPlan, UserSubscription, SubscriptionStatus } from '@/features/subscriptions/types';

export default function SubscriptionsPage() {
  const [activeTab, setActiveTab] = useState('user-subs');

  // --- Subscriptions Plans queries and state ---
  const { data: plansRes, isLoading: plansLoading } = useGetPlansQuery(undefined);
  const plans = plansRes?.data ?? [];
  const activePlansCount = plans.filter((p) => p.is_active).length;

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<SubscriptionPlan | null>(null);

  // --- User Subscriptions queries and state ---
  const [searchVal, setSearchVal] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [planFilter, setPlanFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const limit = 10;

  const userSubQuery = {
    page,
    limit,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    planId: planFilter === 'ALL' ? undefined : planFilter,
    search: searchVal.trim() === '' ? undefined : searchVal.trim(),
  };

  const { data: userSubsRes, isLoading: userSubsLoading, isFetching: userSubsFetching } =
    useGetUserSubscriptionsQuery(userSubQuery);
  const userSubs = userSubsRes?.data ?? [];
  const meta = userSubsRes?.meta;

  const [selectedUserSub, setSelectedUserSub] = useState<UserSubscription | null>(null);

  // Handlers
  const handleEditPlan = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingPlan(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Crown className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Subscription Management</h1>
            <p className="text-xs text-muted-foreground">
              Configure membership plans, oversee user subscriptions, and review contractor verification credentials
            </p>
          </div>
        </div>

        {activeTab === 'plans' && (
          <Button size="sm" className="gap-1.5" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Plan
          </Button>
        )}
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Plans */}
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Subscription Tiers</p>
            <h3 className="text-xl font-bold mt-0.5">
              {activePlansCount} <span className="text-xs font-normal text-muted-foreground">/ {plans.length} Active</span>
            </h3>
          </div>
        </div>

        {/* Card 2: Active User Subscriptions */}
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Subscribed Contractors</p>
            <h3 className="text-xl font-bold mt-0.5">
              {meta?.total ?? 0} <span className="text-xs font-normal text-muted-foreground">Registered</span>
            </h3>
          </div>
        </div>

        {/* Card 3: Verification requests info */}
        <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Doc Verification Panel</p>
            <h3 className="text-xl font-bold mt-0.5">
              Active <span className="text-xs font-normal text-muted-foreground">Integration Done</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Tabs Container */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="border-b bg-transparent p-0 h-10 w-full justify-start rounded-none">
          <TabsTrigger
            value="user-subs"
            className="border-b-2 border-transparent px-4 py-2 text-sm font-medium rounded-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            User Subscriptions
          </TabsTrigger>
          <TabsTrigger
            value="plans"
            className="border-b-2 border-transparent px-4 py-2 text-sm font-medium rounded-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Subscription Plans
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: User Subscriptions */}
        <TabsContent value="user-subs" className="space-y-4">
          {/* Filters and search */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search contractor name or email..."
                className="pl-9 h-9"
                value={searchVal}
                onChange={(e) => {
                  setSearchVal(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Plan Type filter */}
              <Select
                value={planFilter}
                onValueChange={(val) => {
                  setPlanFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-40">
                  <SelectValue placeholder="All Plans" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Plans</SelectItem>
                  {plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Billing Status Filter */}
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-40">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="TRIALING">Trialing</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="PAST_DUE">Past Due</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                  <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* User Subscriptions Table */}
          <UserSubscriptionsTable
            data={userSubs}
            isLoading={userSubsLoading || userSubsFetching}
            onEdit={setSelectedUserSub}
          />

          {/* Table Pagination */}
          {meta && meta.totalPages > 1 && (
            <TablePagination
              page={page}
              total={meta.total}
              limit={limit}
              onPageChange={setPage}
              entityName="subscriptions"
            />
          )}
        </TabsContent>

        {/* Tab 2: Subscription Plans */}
        <TabsContent value="plans" className="space-y-4">
          <PlansTable
            data={plans}
            isLoading={plansLoading}
            onEdit={handleEditPlan}
            onDelete={setDeletingPlan}
          />
        </TabsContent>
      </Tabs>

      {/* --- Dialog Modals --- */}

      {/* Plan Create/Edit Form Modal */}
      <PlanFormModal
        open={formOpen}
        onClose={handleFormClose}
        editingPlan={editingPlan}
      />

      {/* Plan Delete Confirmation Modal */}
      <DeletePlanDialog
        plan={deletingPlan}
        onClose={() => setDeletingPlan(null)}
      />

      {/* User Subscription Details & Edit Control Modal */}
      <UserSubscriptionEditModal
        subscription={selectedUserSub}
        onClose={() => setSelectedUserSub(null)}
      />
    </div>
  );
}
