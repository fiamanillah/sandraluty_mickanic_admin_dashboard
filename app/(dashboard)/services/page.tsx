'use client';

import { useState } from 'react';
import { Plus, Wrench, AlertCircle, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ServiceCard } from '@/features/services/components/ServiceCard';
import { ServiceFormModal } from '@/features/services/components/ServiceFormModal';
import { DeleteServiceDialog } from '@/features/services/components/DeleteServiceDialog';
import type { Service } from '@/features/services/types';
import { useGetServicesQuery } from '@/features/services/serviceApi';

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-27.5 rounded-xl" />
      ))}
    </div>
  );
}

export default function ServicesPage() {
  const { data: response, isLoading, isError, refetch } = useGetServicesQuery();

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);

  const services = response?.data ?? [];
  const activeCount = services.filter((s) => s.is_active).length;

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingService(null);
  };

  return (
    <div className="space-y-5">

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Wrench className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Service Categories</h1>
            <p className="text-xs text-muted-foreground">
              Manage all service categories available for contractors
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats pills */}
          {!isLoading && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-sm font-bold">{services.length}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border bg-emerald-500/10 border-emerald-500/20 px-3 py-1.5">
                <span className="text-xs text-emerald-600">Active</span>
                <span className="text-sm font-bold text-emerald-600">{activeCount}</span>
              </div>
            </div>
          )}

          {/* Create button */}
          <Button size="sm" className="gap-1.5" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load service categories</p>
          <Button variant="outline" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <ServicesSkeleton />
      ) : services.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 gap-3 text-muted-foreground">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Wrench className="h-5 w-5" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">No service categories yet</p>
            <p className="text-xs mt-0.5">Click "Add Service" to create your first one</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Service
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onEdit={handleEdit}
              onDelete={setDeletingService}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <ServiceFormModal
        open={formOpen}
        onClose={handleFormClose}
        editingService={editingService}
      />

      {/* Delete Confirm Dialog */}
      <DeleteServiceDialog
        service={deletingService}
        onClose={() => setDeletingService(null)}
      />

    </div>
  );
}