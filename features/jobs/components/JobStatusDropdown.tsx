'use client';

import { useState } from 'react';
import { Check, ChevronsUpDown, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { JobStatusBadge } from './JobStatusBadge';
import type { JobStatus } from '../types';
import { useUpdateJobStatusMutation } from '../jobApi';

const ALL_STATUSES: JobStatus[] = [
    'DRAFT',
    'PUBLISHED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
    'DISPUTED',
];
const LOCKED_STATUSES: JobStatus[] = ['IN_PROGRESS', 'COMPLETED'];

interface JobStatusDropdownProps {
    jobId: string;
    currentStatus: JobStatus;
}

export function JobStatusDropdown({ jobId, currentStatus }: JobStatusDropdownProps) {
    const [open, setOpen] = useState(false);
    const [pendingStatus, setPendingStatus] = useState<JobStatus | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const [updateJobStatus, { isLoading }] = useUpdateJobStatusMutation();

    // step 1 — user picks a status from dropdown
    const handleSelect = (status: JobStatus) => {
        if (status === currentStatus) return;

        if (LOCKED_STATUSES.includes(currentStatus)) {
            toast.warning(`Cannot change status — job is ${currentStatus.replace('_', ' ')}`);
            setOpen(false);
            return;
        }
        setOpen(false);+
        setPendingStatus(status);
        setConfirmOpen(true);
    };

    // step 2 — user confirms in dialog
    const handleConfirm = async () => {
        if (!pendingStatus) return;
        try {
            await updateJobStatus({ jobId, status: pendingStatus }).unwrap();
            toast.success(`Status changed to ${pendingStatus}`);
        } catch (err: any) {
            toast.error(err?.data?.message ?? 'Failed to update status');
        } finally {
            setConfirmOpen(false);
            setPendingStatus(null);
        }
    };

    const handleCancel = () => {
        setConfirmOpen(false);
        setPendingStatus(null);
    };

    return (
        <>
            {/* Dropdown */}
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 hover:bg-transparent flex items-center gap-1 group"
                        disabled={isLoading}
                    >
                        {isLoading
                            ? <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                            : <JobStatusBadge status={currentStatus} />
                        }
                        <ChevronsUpDown className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-44">
                    <DropdownMenuLabel className="text-[10px] uppercase tracking-wide text-muted-foreground">
                        Change Status
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {ALL_STATUSES.map((status) => (
                        <DropdownMenuItem
                            key={status}
                            onClick={() => handleSelect(status)}
                            className="flex items-center justify-between cursor-pointer"
                            disabled={status === currentStatus || LOCKED_STATUSES.includes(status)} 
                        >
                            <JobStatusBadge status={status} />
                            {status === currentStatus && (
                                <Check className="h-3 w-3 text-muted-foreground" />
                            )}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Confirm Dialog */}
            <Dialog open={confirmOpen} onOpenChange={(v) => !v && handleCancel()}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Confirm Status Change</DialogTitle>
                        <DialogDescription>
                            You are about to change the job status. Please review before confirming.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Transition visual */}
                    <div className="flex items-center justify-center gap-3 rounded-lg border bg-muted/40 px-4 py-5">
                        <div className="flex flex-col items-center gap-1">
                            <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                                Current
                            </span>
                            <JobStatusBadge status={currentStatus} />
                        </div>

                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />

                        <div className="flex flex-col items-center gap-1">
                            <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                                New
                            </span>
                            {pendingStatus && <JobStatusBadge status={pendingStatus} />}
                        </div>
                    </div>

                    {/* Previous status note */}
                    <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2.5">
                        <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                            <span className="font-semibold">Note:</span> The previous status was{' '}
                            <span className="font-semibold">
                                {currentStatus.replace('_', ' ')}
                            </span>
                            . You can revert back by selecting it again from the dropdown at any time.
                        </p>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirm} disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirm Change
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
