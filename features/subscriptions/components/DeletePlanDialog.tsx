'use client';

import { toast } from 'sonner';
import { Loader2, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { SubscriptionPlan } from '../types';
import { useDeletePlanMutation } from '../subscriptionsApi';

interface DeletePlanDialogProps {
  plan: SubscriptionPlan | null;
  onClose: () => void;
}

export function DeletePlanDialog({ plan, onClose }: DeletePlanDialogProps) {
  const [deletePlan, { isLoading }] = useDeletePlanMutation();

  const handleDelete = async () => {
    if (!plan) return;
    try {
      const res = await deletePlan(plan.id).unwrap();
      toast.success(res?.message ?? `"${plan.name}" deleted successfully`);
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to delete subscription plan');
      onClose();
    }
  };

  return (
    <AlertDialog open={!!plan} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <AlertDialogTitle>Delete Subscription Plan</AlertDialogTitle>
              <AlertDialogDescription className="mt-0.5">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-foreground">"{plan?.name}"</span>?
                This will deactivate the plan in Stripe.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <p className="text-xs text-muted-foreground rounded-lg bg-muted px-3 py-2 border">
          ⚠️ If active subscribers are present, the plan will be soft-deactivated (made unavailable for new purchases) instead of hard deleted.
        </p>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
