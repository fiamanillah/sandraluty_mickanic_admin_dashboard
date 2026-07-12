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
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';

import {
  createPlanSchema,
  updatePlanSchema,
  type CreatePlanFormValues,
  type UpdatePlanFormValues,
} from '../subscriptionSchemas';
import type { SubscriptionPlan } from '../types';
import { useCreatePlanMutation, useUpdatePlanMutation } from '../subscriptionsApi';

interface PlanFormModalProps {
  open: boolean;
  onClose: () => void;
  editingPlan?: SubscriptionPlan | null;
}

export function PlanFormModal({ open, onClose, editingPlan }: PlanFormModalProps) {
  const isEditing = !!editingPlan;

  const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdatePlanMutation();
  const isLoading = isCreating || isUpdating;

  // ---- Create form ----
  const createForm = useForm<CreatePlanFormValues>({
    resolver: zodResolver(createPlanSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 9.99,
      currency: 'USD',
      interval: 'month',
      interval_count: 1,
      free_profile: true,
      browse_and_search_listings: true,
      new_job_post_notification_delay: 30,
      unlimited_bids: true,
      highlighted_name: false,
      verified_badge: false,
      top_client_list_access: false,
      discounted_bid_fee_percent: 0,
      targeted_notifications: false,
      partner_access: false,
      is_active: true,
    },
  });

  // ---- Update form ----
  const updateForm = useForm<UpdatePlanFormValues>({
    resolver: zodResolver(updatePlanSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0.0,
      free_profile: true,
      browse_and_search_listings: true,
      new_job_post_notification_delay: 30,
      unlimited_bids: true,
      highlighted_name: false,
      verified_badge: false,
      top_client_list_access: false,
      discounted_bid_fee_percent: 0,
      targeted_notifications: false,
      partner_access: false,
      is_active: true,
    },
  });

  // Populate edit form
  useEffect(() => {
    if (editingPlan) {
      updateForm.reset({
        name: editingPlan.name,
        description: editingPlan.description ?? '',
        price: parseFloat(editingPlan.price.toString()),
        free_profile: editingPlan.free_profile,
        browse_and_search_listings: editingPlan.browse_and_search_listings,
        new_job_post_notification_delay: editingPlan.new_job_post_notification_delay,
        unlimited_bids: editingPlan.unlimited_bids,
        highlighted_name: editingPlan.highlighted_name,
        verified_badge: editingPlan.verified_badge,
        top_client_list_access: editingPlan.top_client_list_access,
        discounted_bid_fee_percent: parseFloat(editingPlan.discounted_bid_fee_percent),
        targeted_notifications: editingPlan.targeted_notifications,
        partner_access: editingPlan.partner_access,
        is_active: editingPlan.is_active,
      });
    } else {
      createForm.reset({
        name: '',
        description: '',
        price: 9.99,
        currency: 'USD',
        interval: 'month',
        interval_count: 1,
        free_profile: true,
        browse_and_search_listings: true,
        new_job_post_notification_delay: 30,
        unlimited_bids: true,
        highlighted_name: false,
        verified_badge: false,
        top_client_list_access: false,
        discounted_bid_fee_percent: 0,
        targeted_notifications: false,
        partner_access: false,
        is_active: true,
      });
    }
  }, [editingPlan, open]);

  // ---- Submit handlers ----
  const onCreateSubmit = async (values: CreatePlanFormValues) => {
    try {
      await createPlan({
        ...values,
        description: values.description || undefined,
      }).unwrap();
      toast.success('Subscription plan created successfully');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to create plan');
    }
  };

  const onUpdateSubmit = async (values: UpdatePlanFormValues) => {
    try {
      await updatePlan({
        id: editingPlan!.id,
        body: {
          ...values,
          description: values.description || undefined,
        },
      }).unwrap();
      toast.success('Subscription plan updated successfully');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to update plan');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-6">
        <DialogHeader className="pb-2">
          <DialogTitle>{isEditing ? 'Edit Subscription Plan' : 'Create Subscription Plan'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modify subscription details. Note: Changing the price will automatically register a new price instance on Stripe for future subscribers.'
              : 'Add a new subscription plan with feature parameters and price, automatically synced to Stripe.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4 pt-2">
          {/* ---- CREATE FORM ---- */}
          {!isEditing && (
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-6">
                
                {/* Section: Basic details */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Basic Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={createForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Plan Name <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Pro Monthly" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="9.99"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField control={createForm.control} name="currency" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="USD">USD ($)</SelectItem>
                            <SelectItem value="CAD">CAD (C$)</SelectItem>
                            <SelectItem value="EUR">EUR (€)</SelectItem>
                            <SelectItem value="GBP">GBP (£)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="interval" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Billing Interval</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select interval" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="month">Monthly</SelectItem>
                            <SelectItem value="year">Annually</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="interval_count" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Interval Count</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                          />
                        </FormControl>
                        <FormDescription className="text-[10px]">
                          E.g. Billing every 3 months = 3
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={createForm.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide details about the plan advantages..."
                          className="resize-none"
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Section: Features */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Features Configuration</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={createForm.control} name="new_job_post_notification_delay" render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Job Notification Delay (seconds)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                          />
                        </FormControl>
                        <FormDescription className="text-[10px]">
                          Delay before alerting users on new job posts
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="discounted_bid_fee_percent" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discounted Bid Fee Percent (%)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 rounded-lg border p-4 bg-muted/30">
                    <FormField control={createForm.control} name="free_profile" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Free Profile Page</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="browse_and_search_listings" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Browse and Search Listings</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="unlimited_bids" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Unlimited Bids</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="highlighted_name" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Highlighted Name</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="verified_badge" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Verified Badge Grant</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="top_client_list_access" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Top Client List Access</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="targeted_notifications" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Targeted Notifications</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={createForm.control} name="partner_access" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5">
                        <FormLabel className="text-xs font-normal">Partner Network Access</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                </div>

                <FormField control={createForm.control} name="is_active" render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <FormLabel className="text-sm font-medium">Plan Status (Active)</FormLabel>
                      <FormDescription className="text-xs">
                        Inactive plans cannot be purchased by contractors.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )} />

                <div className="flex justify-end gap-2 pt-2 border-t">
                  <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Plan
                  </Button>
                </div>
              </form>
            </Form>
          )}

          {/* ---- EDIT / UPDATE FORM ---- */}
          {isEditing && (
            <Form {...updateForm}>
              <form onSubmit={updateForm.handleSubmit(onUpdateSubmit)} className="space-y-6">
                
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Basic Details</h3>
                  
                  <FormField control={updateForm.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plan Name <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Pro Monthly" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={updateForm.control} name="price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plan Price ($) <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="e.g. 19.99"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={updateForm.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide details about the plan advantages..."
                          className="resize-none"
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Features Configuration</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={updateForm.control} name="new_job_post_notification_delay" render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Job Notification Delay (seconds)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="discounted_bid_fee_percent" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discounted Bid Fee Percent (%)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 rounded-lg border p-4 bg-muted/30">
                    <FormField control={updateForm.control} name="free_profile" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Free Profile Page</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="browse_and_search_listings" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Browse and Search Listings</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="unlimited_bids" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Unlimited Bids</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="highlighted_name" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Highlighted Name</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="verified_badge" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Verified Badge Grant</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="top_client_list_access" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Top Client List Access</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="targeted_notifications" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                        <FormLabel className="text-xs font-normal">Targeted Notifications</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />

                    <FormField control={updateForm.control} name="partner_access" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5">
                        <FormLabel className="text-xs font-normal">Partner Network Access</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                </div>

                <FormField control={updateForm.control} name="is_active" render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <FormLabel className="text-sm font-medium">Plan Status (Active)</FormLabel>
                      <FormDescription className="text-xs">
                        Inactive plans cannot be purchased by contractors.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )} />

                <div className="flex justify-end gap-2 pt-2 border-t">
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
