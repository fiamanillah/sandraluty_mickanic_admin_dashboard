'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Star, Upload, X, User } from 'lucide-react';

import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField,
  FormItem, FormLabel, FormMessage,
} from '@/components/ui/form';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

import { useCreateReviewMutation, useUpdateReviewMutation } from '../reviewsApi';
import { reviewSchema, type ReviewFormValues } from '../reviewSchemas';
import type { Review } from '../types';
import { useGetServicesQuery } from '@/features/services/serviceApi';

interface ReviewFormModalProps {
  open: boolean;
  onClose: () => void;
  editingReview?: Review | null;
}

function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="focus:outline-none transition-transform hover:scale-110"
        >
          <Star
            className={`h-6 w-6 transition-colors ${
              star <= (hovered || value)
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground/30'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        {value > 0 ? `${value} / 5` : 'Select rating'}
      </span>
    </div>
  );
}

export function ReviewFormModal({ open, onClose, editingReview }: ReviewFormModalProps) {
  const isEditing = !!editingReview;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [createReview, { isLoading: isCreating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation();
  const isLoading = isCreating || isUpdating;

  const { data: servicesResponse } = useGetServicesQuery();
  const services = servicesResponse?.data ?? [];

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      reviewer_name: '',
      rating: 5,
      comment: '',
      service_id: '',
      profile_image: null,
    },
  });

  useEffect(() => {
    if (editingReview) {
      form.reset({
        reviewer_name: editingReview.reviewer_name,
        rating: editingReview.rating,
        comment: editingReview.comment,
        service_id: editingReview.service_id,
        profile_image: null,
      });
      setImagePreview(editingReview.reviewer_profile_url);
    } else {
      form.reset({
        reviewer_name: '',
        rating: 5,
        comment: '',
        service_id: '',
        profile_image: null,
      });
      setImagePreview(null);
    }
  }, [editingReview, open]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    form.setValue('profile_image', file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    form.setValue('profile_image', null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const buildFormData = (values: ReviewFormValues): FormData => {
    const fd = new FormData();
    const { profile_image, ...rest } = values;
    fd.append('data', JSON.stringify(rest));
    if (profile_image instanceof File) {
      fd.append('files', profile_image);
    }
    return fd;
  };

  const onSubmit = async (values: ReviewFormValues) => {
    const fd = buildFormData(values);
    try {
      if (isEditing) {
        await updateReview({ id: editingReview.id, body: fd }).unwrap();
        toast.success('Review updated successfully');
      } else {
        await createReview(fd).unwrap();
        toast.success('Review created successfully');
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Something went wrong');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Review' : 'Add Review'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the homepage review details.'
              : 'Add a new review to display on the homepage.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1">

            {/* Profile Image Upload */}
            <FormItem>
              <FormLabel>
                Reviewer Photo{' '}
                <span className="text-muted-foreground text-xs">(optional)</span>
              </FormLabel>
              <div className="flex items-center gap-4">
                {/* Preview */}
                <div className="relative h-14 w-14 shrink-0 rounded-full border-2 border-dashed border-border overflow-hidden bg-muted flex items-center justify-center">
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute top-0 right-0 h-4 w-4 rounded-full bg-destructive text-white flex items-center justify-center"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </>
                  ) : (
                    <User className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {imagePreview ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG or WebP. Max 5MB.
                  </p>
                </div>
              </div>
            </FormItem>

            {/* Reviewer Name */}
            <FormField control={form.control} name="reviewer_name" render={({ field }) => (
              <FormItem>
                <FormLabel>Reviewer Name <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input placeholder="e.g. J. Wilson" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Rating */}
            <FormField control={form.control} name="rating" render={({ field }) => (
              <FormItem>
                <FormLabel>Rating <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <StarRatingInput
                    value={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Service */}
            <FormField control={form.control} name="service_id" render={({ field }) => (
              <FormItem>
                <FormLabel>Service <span className="text-destructive">*</span></FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a service" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            {/* Comment */}
            <FormField control={form.control} name="comment" render={({ field }) => (
              <FormItem>
                <FormLabel>Comment <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Write the review comment..."
                    className="resize-none"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'Save Changes' : 'Add Review'}
              </Button>
            </div>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}