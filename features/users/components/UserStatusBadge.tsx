import { cn } from '@/lib/utils';
import type { UserStatus } from '../types';

const statusConfig: Record<UserStatus, { label: string; classes: string }> = {
  ACTIVE:    { label: 'Active',    classes: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  INACTIVE:  { label: 'Inactive',  classes: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
  SUSPENDED: { label: 'Suspended', classes: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  DELETED:   { label: 'Deleted',   classes: 'bg-red-500/10 text-red-600 border-red-500/20' },
};

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const config = statusConfig[status] ?? statusConfig.INACTIVE;
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
      config.classes
    )}>
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}