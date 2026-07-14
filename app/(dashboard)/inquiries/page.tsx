'use client';

import { useState } from 'react';
import { Mail, Trash2, Eye, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useGetAllContactMessagesQuery,
  useDeleteContactMessageMutation,
  ContactMessage,
} from '@/features/contact/contactApi';

export default function InquiriesPage() {
  const { data: response, isLoading, isError, refetch } = useGetAllContactMessagesQuery();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteContactMessageMutation();

  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);

  const messages = response?.data || [];

  const handleDelete = async () => {
    if (!deletingMessageId) return;
    try {
      await deleteMessage(deletingMessageId).unwrap();
      toast.success('Inquiry message deleted successfully');
      setDeletingMessageId(null);
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to delete inquiry');
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Mail className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">Contact Inquiries</h1>
          <p className="text-xs text-muted-foreground">
            Manage and reply to messages sent by platform visitors and clients
          </p>
        </div>
      </div>

      {isError && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive font-medium">Failed to load contact messages</p>
          <Button variant="outline" size="sm" onClick={refetch}>Try again</Button>
        </div>
      )}

      {/* Main content table */}
      <Card>
        <CardHeader>
          <CardTitle>All Inquiries</CardTitle>
          <CardDescription>
            You have received {messages.length} total message{messages.length === 1 ? '' : 's'} via the contact form.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground border border-dashed rounded-lg">
              No inquiries found. When users submit the contact form, they will appear here.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sender Name</TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages.map((msg) => (
                    <TableRow key={msg.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{msg.name}</TableCell>
                      <TableCell>{msg.email}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{msg.subject}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(msg.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => setSelectedMessage(msg)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeletingMessageId(msg.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* --- View Inquiry Modal --- */}
      <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
        {selectedMessage && (
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Inquiry Details</DialogTitle>
              <DialogDescription>
                Submitted by {selectedMessage.name} on {formatDate(selectedMessage.createdAt)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3 border-y border-border">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-xs text-muted-foreground font-semibold uppercase tracking-wider">From</span>
                  <span className="font-medium text-foreground">{selectedMessage.name}</span>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground font-semibold uppercase tracking-wider">Email</span>
                  <a href={`mailto:${selectedMessage.email}`} className="text-primary hover:underline font-medium break-all">
                    {selectedMessage.email}
                  </a>
                </div>
              </div>

              <div>
                <span className="block text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">Subject</span>
                <span className="font-semibold text-foreground text-sm">{selectedMessage.subject}</span>
              </div>

              <div className="space-y-1">
                <span className="block text-xs text-muted-foreground font-semibold uppercase tracking-wider">Message</span>
                <div className="bg-muted/40 border rounded-xl p-4 text-sm leading-relaxed text-foreground whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {selectedMessage.message}
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setSelectedMessage(null)}>
                Close
              </Button>
              <Button asChild>
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                  className="gap-1.5"
                >
                  <Mail className="h-4 w-4" />
                  Reply via Email
                </a>
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* --- Delete Confirmation Dialog --- */}
      <Dialog open={!!deletingMessageId} onOpenChange={(open) => !open && setDeletingMessageId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this inquiry message? This action is permanent and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={isDeleting} onClick={() => setDeletingMessageId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={isDeleting} onClick={handleDelete} className="gap-1.5">
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete Inquiry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
