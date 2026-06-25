'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
    Loader2, CheckCircle, XCircle,
    ExternalLink, FileImage, Crown, Calendar,
} from 'lucide-react';
import { format } from 'date-fns';

import {
    Dialog, DialogContent, DialogHeader,
    DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { VerificationStatusBadge } from './VerificationStatusBadge';
import { useVerifyContractorMutation } from '../verificationApi';
import type { VerificationRequest } from '../types';

interface VerificationDocModalProps {
    request: VerificationRequest | null;
    onClose: () => void;
}

export function VerificationDocModal({ request, onClose }: VerificationDocModalProps) {
    const [action, setAction] = useState<'APPROVED' | 'REJECTED' | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [verifyContractor, { isLoading }] = useVerifyContractorMutation();

    const handleClose = () => {
        setAction(null);
        setRejectionReason('');
        setSelectedImage(null);
        onClose();
    };

    const handleSubmit = async () => {
        if (!request) return;
        if (action === 'REJECTED' && !rejectionReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }
        try {
            await verifyContractor({
                contractorId: request.user.id,
                planId: request.plan_id,
                body: {
                    verification_status: action!,
                    ...(action === 'REJECTED' && { verification_rejection_reason: rejectionReason }),
                },
            }).unwrap();

            toast.success(
                action === 'APPROVED'
                    ? `${request.user.first_name}'s documents approved`
                    : `${request.user.first_name}'s documents rejected`
            );
            handleClose();
        } catch (err: any) {
            toast.error(err?.data?.message ?? 'Failed to update verification status');
        }
    };

    const isActionable =
        request?.verification_status === 'PENDING' ||
        request?.verification_status === 'IN_PROGRESS';

    const initials = request
        ? `${request.user.first_name[0]}${request.user.last_name[0]}`.toUpperCase()
        : '';
    console.log(request)
    return (
        <>
            {/* Main modal */}
            <Dialog open={!!request && !selectedImage} onOpenChange={(v) => !v && handleClose()}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Verification Request</DialogTitle>
                        <DialogDescription>
                            Review the submitted documents and approve or reject.
                        </DialogDescription>
                    </DialogHeader>

                    {request && (
                        <div className="space-y-4">

                            {/* User info */}
                            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                                <Avatar className="h-11 w-11 border-2 border-border shrink-0">
                                    <AvatarImage src={request.user.profile_url ?? undefined} />
                                    <AvatarFallback className="text-sm font-semibold bg-primary/10 text-primary">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">
                                        {request.user.first_name} {request.user.last_name}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {request.user.email}
                                    </p>
                                </div>
                                <VerificationStatusBadge status={request.verification_status} />
                            </div>

                            {/* Meta info */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                    <Crown className="h-4 w-4 text-amber-500 shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                                            Plan
                                        </p>
                                        <p className="text-xs font-semibold capitalize">Premium</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 rounded-lg border px-3 py-2.5">
                                    <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                                            Requested
                                        </p>
                                        <p className="text-xs font-semibold">
                                            {format(new Date(request.verification_requested_at), 'MMM d, yyyy')}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Documents */}
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                                    Submitted Documents ({request?.verification_documents.length})
                                </p>
                                {request?.verification_documents.length === 0 ? (
                                    <p className="text-xs text-muted-foreground">No documents submitted.</p>
                                ) : (
                                    <div className="grid grid-cols-3 gap-2">
                                        {request.verification_documents.map((url, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedImage(url)}
                                                className="group relative aspect-square rounded-lg border overflow-hidden bg-muted hover:border-primary/50 transition-colors"
                                            >
                                                <img
                                                    src={url}
                                                    alt={`Document ${i + 1}`}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).style.display = 'none';
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                                                    <ExternalLink className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="absolute bottom-1 right-1 bg-black/50 rounded px-1">
                                                    <span className="text-[9px] text-white">Doc {i + 1}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Action area — only for pending/in_progress */}
                            {isActionable && (
                                <>
                                    <Separator />
                                    <div className="space-y-3">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                            Decision
                                        </p>

                                        {/* Toggle buttons */}
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setAction(action === 'APPROVED' ? null : 'APPROVED')}
                                                className={`flex-1 flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${action === 'APPROVED'
                                                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                                                    : 'hover:border-emerald-500/50 hover:bg-emerald-500/5 text-muted-foreground'
                                                    }`}
                                            >
                                                <CheckCircle className="h-4 w-4" />
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => setAction(action === 'REJECTED' ? null : 'REJECTED')}
                                                className={`flex-1 flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${action === 'REJECTED'
                                                    ? 'border-red-500 bg-red-500/10 text-red-600'
                                                    : 'hover:border-red-500/50 hover:bg-red-500/5 text-muted-foreground'
                                                    }`}
                                            >
                                                <XCircle className="h-4 w-4" />
                                                Reject
                                            </button>
                                        </div>

                                        {/* Rejection reason */}
                                        {action === 'REJECTED' && (
                                            <div className="space-y-1.5">
                                                <Label className="text-xs">
                                                    Rejection Reason <span className="text-destructive">*</span>
                                                </Label>
                                                <Textarea
                                                    placeholder="Explain why the documents are being rejected..."
                                                    className="resize-none text-sm"
                                                    rows={3}
                                                    value={rejectionReason}
                                                    onChange={(e) => setRejectionReason(e.target.value)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Footer */}
                            <div className="flex justify-end gap-2 pt-1">
                                <Button className='cursor-pointer' variant="outline" onClick={handleClose} disabled={isLoading}>
                                    {isActionable ? 'Cancel' : 'Close'}
                                </Button>
                                {isActionable && action && (
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={isLoading || (action === 'REJECTED' && !rejectionReason.trim())}
                                        variant={action === 'APPROVED' ? 'default' : 'destructive'}
                                        className='cursor-pointer'
                                    >
                                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin " />}
                                        {action === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
                                    </Button>
                                )}
                            </div>

                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Full image preview */}
            <Dialog open={!!selectedImage} onOpenChange={(v) => !v && setSelectedImage(null)}>
                <DialogContent className="sm:max-w-2xl p-2">
                    <div className="relative">
                        <img
                            src={selectedImage ?? ''}
                            alt="Document preview"
                            className="w-full rounded-lg object-contain max-h-[80vh]"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                            <a
                                href={selectedImage ?? ''}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                            >
                                <ExternalLink className="h-4 w-4 text-white" />
                            </a>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}