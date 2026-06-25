'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import {
  Form, FormControl, FormField,
  FormItem, FormLabel, FormMessage, FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

import {
  createServiceSchema,
  updateServiceSchema,
  type CreateServiceFormValues,
  type UpdateServiceFormValues,
} from '../serviceSchemas';
import type { Service } from '../types';
import { useCreateServiceMutation, useUpdateServiceMutation } from '../serviceApi';

interface ServiceFormModalProps {
  open: boolean;
  onClose: () => void;
  editingService?: Service | null;
}

export function ServiceFormModal({ open, onClose, editingService }: ServiceFormModalProps) {
  const isEditing = !!editingService;

  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const isLoading = isCreating || isUpdating;

  // ---- Create form ----
  const createForm = useForm<CreateServiceFormValues>({
    resolver: zodResolver(createServiceSchema),
    defaultValues: { name: '', service_fee: 2, icon_url: '', description: '' },
  });

  // ---- Update form ----
  const updateForm = useForm<UpdateServiceFormValues>({
    resolver: zodResolver(updateServiceSchema),
    defaultValues: {
      name: '',
      service_fee: 2,
      icon_url: '',
      description: '',
      is_active: true,
    },
  });

  // Populate edit form
  useEffect(() => {
    if (editingService) {
      updateForm.reset({
        name: editingService.name,
        service_fee: parseFloat(editingService.service_fee),
        icon_url: editingService.icon_url ?? '',
        description: editingService.description ?? '',
        is_active: editingService.is_active,
      });
    } else {
      createForm.reset({ name: '', service_fee: 2, icon_url: '', description: '' });
    }
  }, [editingService]);

  // ---- Submit handlers ----
  const onCreateSubmit = async (values: CreateServiceFormValues) => {
    try {
      await createService({
        ...values,
        icon_url: values.icon_url || undefined,
        description: values.description || undefined,
      }).unwrap();
      toast.success('Service created successfully');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Something went wrong');
    }
  };

  const onUpdateSubmit = async (values: UpdateServiceFormValues) => {
    try {
      await updateService({
        id: editingService!.id,
        body: {
          ...values,
          icon_url: values.icon_url || undefined,
          description: values.description || undefined,
        },
      }).unwrap();
      toast.success('Service updated successfully');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Something went wrong');
    }
  };

  // ---- Shared fields renderer ----
  const SharedFields = ({ control }: { control: any }) => (
    <>
      <FormField control={control} name="name" render={({ field }) => (
        <FormItem>
          <FormLabel>Name <span className="text-destructive">*</span></FormLabel>
          <FormControl>
            <Input placeholder="e.g. Engine Repair" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={control} name="service_fee" render={({ field }) => (
        <FormItem>
          <FormLabel>Service Fee ($) <span className="text-destructive">*</span></FormLabel>
          <FormControl>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="2.00"
              {...field}
              onChange={(e) => field.onChange(parseFloat(e.target.value))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={control} name="icon_url" render={({ field }) => (
        <FormItem>
          <FormLabel>
            Icon URL{' '}
            <span className="text-muted-foreground text-xs">(optional)</span>
          </FormLabel>
          <FormControl>
            <Input placeholder="https://example.com/icon.svg" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={control} name="description" render={({ field }) => (
        <FormItem>
          <FormLabel>
            Description{' '}
            <span className="text-muted-foreground text-xs">(optional)</span>
          </FormLabel>
          <FormControl>
            <Textarea
              placeholder="Brief description of the service..."
              className="resize-none"
              rows={3}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />
    </>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Service' : 'Create Service'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the service category details below.'
              : 'Fill in the details to create a new service category.'}
          </DialogDescription>
        </DialogHeader>

        {/* ---- CREATE FORM ---- */}
        {!isEditing && (
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4 pt-1">
              <SharedFields control={createForm.control} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Service
                </Button>
              </div>
            </form>
          </Form>
        )}

        {/* ---- UPDATE FORM ---- */}
        {isEditing && (
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(onUpdateSubmit)} className="space-y-4 pt-1">
              <SharedFields control={updateForm.control} />

              {/* is_active toggle — edit only */}
              <FormField control={updateForm.control} name="is_active" render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border px-4 py-3">
                  <div>
                    <FormLabel className="text-sm font-medium">Active</FormLabel>
                    <FormDescription className="text-xs">
                      Inactive services won't be available to contractors.
                      Cannot deactivate if jobs are associated.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )} />

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        )}

      </DialogContent>
    </Dialog>
  );
}