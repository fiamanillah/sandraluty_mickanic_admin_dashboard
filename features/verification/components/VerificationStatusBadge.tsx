import { cn } from '@/lib/utils';
import type { VerificationStatus } from '../types';

const config: Record<VerificationStatus, { label: string; classes: string }> = {
  PENDING:     { label: 'Pending',     classes: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  IN_PROGRESS: { label: 'In Progress', classes: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  APPROVED:    { label: 'Approved',    classes: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  REJECTED:    { label: 'Rejected',    classes: 'bg-red-500/10 text-red-600 border-red-500/20' },
};

export function VerificationStatusBadge({ status }: { status: VerificationStatus }) {
  const c = config[status] ?? config.PENDING;
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
      c.classes
    )}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {c.label}
    </span>
  );
}