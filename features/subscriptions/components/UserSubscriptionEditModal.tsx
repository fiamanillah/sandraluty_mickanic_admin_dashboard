'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Calendar, FileText, AlertTriangle, ShieldCheck, Download } from 'lucide-react';
import { format } from 'date-fns';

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


import type { UserSubscription, SubscriptionStatus, VerificationStatus } from '../types';
import {
  useUpdateUserSubscriptionMutation,
  useCancelUserSubscriptionMutation,
} from '../subscriptionsApi';

interface UserSubscriptionEditModalProps {
  subscription: UserSubscription | null;
  onClose: () => void;
}

// Utility to format date for input fields (YYYY-MM-DD)
const formatDateForInput = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'yyyy-MM-dd');
  } catch {
    return '';
  }
};

// Utility to parse date back to ISO string or null
const parseInputDate = (dateStr: string): string | null => {
  if (!dateStr) return null;
  return new Date(dateStr).toISOString();
};

export function UserSubscriptionEditModal({ subscription, onClose }: UserSubscriptionEditModalProps) {
  const open = !!subscription;

  const [updateUserSubscription, { isLoading: isUpdating }] = useUpdateUserSubscriptionMutation();
  const [cancelUserSubscription, { isLoading: isCanceling }] = useCancelUserSubscriptionMutation();
  
  const [confirmCancel, setConfirmCancel] = useState(false);

  const form = useForm({
    defaultValues: {
      status: 'ACTIVE' as SubscriptionStatus,
      auto_renew: true,
      trial_end_date: '',
      current_period_start: '',
      current_period_end: '',
      verification_status: 'PENDING' as VerificationStatus | '',
      verification_rejection_reason: '',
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
    },
  });

  // Populate form fields
  useEffect(() => {
    if (subscription) {
      setConfirmCancel(false);
      form.reset({
        status: subscription.status,
        auto_renew: subscription.auto_renew,
        trial_end_date: formatDateForInput(subscription.trial_end_date),
        current_period_start: formatDateForInput(subscription.current_period_start),
        current_period_end: formatDateForInput(subscription.current_period_end),
        verification_status: subscription.verification_status || '',
        verification_rejection_reason: subscription.verification_rejection_reason || '',
        free_profile: subscription.free_profile,
        browse_and_search_listings: subscription.browse_and_search_listings,
        new_job_post_notification_delay: subscription.new_job_post_notification_delay,
        unlimited_bids: subscription.unlimited_bids,
        highlighted_name: subscription.highlighted_name,
        verified_badge: subscription.verified_badge,
        top_client_list_access: subscription.top_client_list_access,
        discounted_bid_fee_percent: parseFloat(subscription.discounted_bid_fee_percent),
        targeted_notifications: subscription.targeted_notifications,
        partner_access: subscription.partner_access,
      });
    }
  }, [subscription, open]);

  if (!subscription) return null;

  const handleFormSubmit = async (values: any) => {
    try {
      await updateUserSubscription({
        userId: subscription.user_id,
        planId: subscription.plan_id,
        body: {
          status: values.status,
          auto_renew: values.auto_renew,
          trial_end_date: parseInputDate(values.trial_end_date),
          current_period_start: parseInputDate(values.current_period_start),
          current_period_end: parseInputDate(values.current_period_end),
          verification_status: values.verification_status || null,
          verification_rejection_reason: values.verification_status === 'REJECTED' ? values.verification_rejection_reason : null,
          free_profile: values.free_profile,
          browse_and_search_listings: values.browse_and_search_listings,
          new_job_post_notification_delay: values.new_job_post_notification_delay,
          unlimited_bids: values.unlimited_bids,
          highlighted_name: values.highlighted_name,
          verified_badge: values.verified_badge,
          top_client_list_access: values.top_client_list_access,
          discounted_bid_fee_percent: values.discounted_bid_fee_percent,
          targeted_notifications: values.targeted_notifications,
          partner_access: values.partner_access,
        },
      }).unwrap();
      toast.success('User subscription updated successfully');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to update user subscription');
    }
  };

  const handleCancelSubscription = async () => {
    try {
      const res = await cancelUserSubscription({
        userId: subscription.user_id,
        planId: subscription.plan_id,
      }).unwrap();
      toast.success(res?.message ?? 'Subscription successfully canceled');
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? 'Failed to cancel subscription');
    }
  };

  const watchVerificationStatus = form.watch('verification_status');
  const isFreePlan = subscription.planType === 'free';
  const docsList = subscription.verification_documents as string[] | null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-hidden flex flex-col p-6">
        <DialogHeader className="pb-2">
          <DialogTitle>Manage Contractor Subscription</DialogTitle>
          <DialogDescription>
            Contractor: <span className="font-semibold text-foreground">{subscription.user?.first_name} {subscription.user?.last_name}</span> ({subscription.user?.email})
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-6 pt-2">
          {/* Section: Uploaded Verification Documents */}
          {docsList && docsList.length > 0 && (
            <div className="space-y-3 rounded-lg border p-4 bg-muted/20">
              <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                <FileText className="h-4 w-4 text-primary" />
                Submitted Verification Documents
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {docsList.map((url, index) => (
                  <div key={index} className="relative group rounded-lg border overflow-hidden bg-card aspect-video flex items-center justify-center">
                    <img
                      src={url}
                      alt={`Verification Document ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-full bg-background/80 hover:bg-background text-foreground transition-colors"
                        title="View Fullscreen"
                      >
                        <ShieldCheck className="h-4 w-4" />
                      </a>
                      <a
                        href={url}
                        download={`document-${index + 1}`}
                        className="p-1.5 rounded-full bg-background/80 hover:bg-background text-foreground transition-colors"
                        title="Download Document"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
              
              {/* Billing and Status Configuration */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Billing & Status</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billing Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="TRIALING">Trialing</SelectItem>
                          <SelectItem value="INACTIVE">Inactive</SelectItem>
                          <SelectItem value="PAST_DUE">Past Due</SelectItem>
                          <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          <SelectItem value="EXPIRED">Expired</SelectItem>
                          <SelectItem value="INCOMPLETE">Incomplete</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="auto_renew" render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border px-4 py-2 mt-2">
                      <div>
                        <FormLabel className="text-sm">Auto Renew</FormLabel>
                        <FormDescription className="text-[10px]">Toggle subscription auto-renewal</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField control={form.control} name="trial_end_date" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trial End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="current_period_start" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Period Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="current_period_end" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Period End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Verification Review */}
              <div className="space-y-4 rounded-lg border p-4 bg-muted/10">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Verification Review</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="verification_status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verification Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="No verification requested" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PENDING">Pending Review</SelectItem>
                          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                          <SelectItem value="APPROVED">Approved (Verified)</SelectItem>
                          <SelectItem value="REJECTED">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {watchVerificationStatus === 'REJECTED' && (
                  <FormField control={form.control} name="verification_rejection_reason" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rejection Reason <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g. Blurred document, missing license ID, or expired date..."
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}
              </div>

              {/* Custom Feature Overrides */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Feature Overrides</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="new_job_post_notification_delay" render={({ field }) => (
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

                  <FormField control={form.control} name="discounted_bid_fee_percent" render={({ field }) => (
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
                  <FormField control={form.control} name="free_profile" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Free Profile Page</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="browse_and_search_listings" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Browse and Search Listings</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="unlimited_bids" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Unlimited Bids</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="highlighted_name" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Highlighted Name</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="verified_badge" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Verified Badge Grant</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="top_client_list_access" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Top Client List Access</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="targeted_notifications" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5 border-b md:border-b-0">
                      <FormLabel className="text-xs font-normal">Targeted Notifications</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="partner_access" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 py-1.5">
                      <FormLabel className="text-xs font-normal">Partner Network Access</FormLabel>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Dangerous operations section (Cancellation) */}
              {!isFreePlan && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-destructive">Cancel Subscription</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Cancel contractor's premium tier. This immediately terminates the recurring plan on Stripe and downgrades the contractor to the Free plan.
                      </p>
                    </div>
                  </div>

                  {confirmCancel ? (
                    <div className="flex items-center gap-2 pt-1.5">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isCanceling}
                        onClick={handleCancelSubscription}
                      >
                        {isCanceling && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                        Yes, Cancel Subscription
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmCancel(false)}
                      >
                        Nevermind
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setConfirmCancel(true)}
                    >
                      Cancel & Downgrade to Free
                    </Button>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button type="button" variant="outline" onClick={onClose} disabled={isUpdating}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
