'use client';

import { toast } from 'sonner';
import { Loader2, TriangleAlert } from 'lucide-react';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useDeleteReviewMutation } from '../reviewsApi';
import type { Review } from '../types';

interface DeleteReviewDialogProps {
  review: Review | null;
  onClose: () => void;
}

export function DeleteReviewDialog({ review, onClose }: DeleteReviewDialogProps) {
  const [deleteReview, { isLoading }] = useDeleteReviewMutation();

  const handleDelete = async () => {
    if (!review) return;
    try {
      await deleteReview(review.id).unwrap();
      toast.success(`"${review.reviewer_name}"'s review deleted`);
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to delete review');
      onClose();
    }
  };

  const initials = review?.reviewer_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '';

  return (
    <AlertDialog open={!!review} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <AlertDialogTitle>Delete Review</AlertDialogTitle>
              <AlertDialogDescription className="mt-0.5">
                This action cannot be undone.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        {/* Review preview */}
        {review && (
          <div className="rounded-lg border bg-muted/40 px-4 py-3 flex items-center gap-3">
            <Avatar className="h-9 w-9 shrink-0 border">
              <AvatarImage src={review.reviewer_profile_url ?? undefined} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{review.reviewer_name}</p>
              <p className="text-xs text-muted-foreground truncate">
                "{review.comment}"
              </p>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete Review
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}