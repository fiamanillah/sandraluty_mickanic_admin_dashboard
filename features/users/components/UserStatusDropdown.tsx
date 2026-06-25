'use client';

import { useState } from 'react';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { UserStatusBadge } from './UserStatusBadge';
import type { UserStatus } from '../types';
import { useUpdateUserStatusMutation } from '../userApi';

const ALL_STATUSES: UserStatus[] = ['ACTIVE', 'SUSPENDED'];

interface UserStatusDropdownProps {
  userId: string;
  currentStatus: UserStatus;
}

export function UserStatusDropdown({ userId, currentStatus }: UserStatusDropdownProps) {
  const [updateStatus, { isLoading }] = useUpdateUserStatusMutation();
  const [open, setOpen] = useState(false);

  const handleSelect = async (user_status: UserStatus) => {
    if (user_status === currentStatus ) return;
    setOpen(false);
    try {
      await updateStatus({ userId, user_status }).unwrap();

      toast.success(`User status updated to ${user_status}`);
    } catch {
      toast.error('Failed to update status. Please try again.');
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto p-0 hover:bg-transparent flex items-center gap-1 group"
          disabled={isLoading}
        >
          {isLoading
            ? <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            : <UserStatusBadge status={currentStatus} />
          }
          <ChevronsUpDown className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-36">
        {ALL_STATUSES.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => handleSelect(status)}
            className="flex items-center justify-between cursor-pointer"
          >
            <UserStatusBadge status={status} />
            {status === currentStatus && <Check className="h-3 w-3 text-muted-foreground" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}