'use client';

import { toast } from 'sonner';
import { Loader2, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Service } from '../types';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useDeleteServiceMutation } from '../serviceApi';

interface DeleteServiceDialogProps {
  service: Service | null;
  onClose: () => void;
}

export function DeleteServiceDialog({ service, onClose }: DeleteServiceDialogProps) {
  const [deleteService, { isLoading }] = useDeleteServiceMutation();

  const handleDelete = async () => {
    if (!service) return;
    try {
      await deleteService(service.id).unwrap();
      toast.success(`"${service.name}" deleted successfully`);
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to delete service');
      onClose();
    }
  };

  return (
    <AlertDialog open={!!service} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <AlertDialogTitle>Delete Service</AlertDialogTitle>
              <AlertDialogDescription className="mt-0.5">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-foreground">"{service?.name}"</span>?
                This action cannot be undone.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <p className="text-xs text-muted-foreground rounded-lg bg-muted px-3 py-2 border">
          ⚠️ Deletion will fail if contractors or jobs are associated with this service.
        </p>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}