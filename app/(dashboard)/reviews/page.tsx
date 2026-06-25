'use client';

import { useState } from 'react';
import { Plus, Star, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetHomePageReviewsQuery } from '@/features/homepage_reviews/reviewsApi';
import { Review } from '@/features/homepage_reviews/types';
import { ReviewCard } from '@/features/homepage_reviews/components/ReviewCard';
import { ReviewFormModal } from '@/features/homepage_reviews/components/ReviewFormModal';
import { DeleteReviewDialog } from '@/features/homepage_reviews/components/DeleteReviewDialog';


function ReviewsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-45 rounded-xl" />
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const [deletingReview, setDeletingReview] = useState<Review | null>(null);
  const { data: response, isLoading, isError, refetch } = useGetHomePageReviewsQuery();

  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  // const [deletingReview, setDeletingReview] = useState<Review | null>(null);

  const reviews = response?.data ?? [];

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  const handleEdit = (review: Review) => {
    setEditingReview(review);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingReview(null);
  };

  return (
    <div className="space-y-5">

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
            <Star className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Homepage Reviews</h1>
            <p className="text-xs text-muted-foreground">
              Manage reviews displayed on the public homepage
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats pills */}
          {!isLoading && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-3 py-1.5">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-sm font-bold">{reviews.length}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border bg-amber-500/10 border-amber-500/20 px-3 py-1.5">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold text-amber-600">{avgRating}</span>
              </div>
            </div>
          )}

          <Button size="sm" className="gap-1.5" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Review
          </Button>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load reviews</p>
          <Button variant="outline" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <ReviewsSkeleton />
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 gap-3 text-muted-foreground">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Star className="h-5 w-5" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">No reviews yet</p>
            <p className="text-xs mt-0.5">Click "Add Review" to add your first one</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Review
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onEdit={handleEdit}
              onDelete={setDeletingReview}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ReviewFormModal
        open={formOpen}
        onClose={handleFormClose}
        editingReview={editingReview}
      />
      <DeleteReviewDialog
        review={deletingReview}
        onClose={() => setDeletingReview(null)}
      />

    </div>
  );
}
