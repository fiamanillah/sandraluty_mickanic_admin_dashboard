import { cn } from '@/lib/utils';
import type { JobStatus } from '../types';

const statusConfig: Record<JobStatus, { label: string; classes: string }> = {
  DRAFT:       { label: 'Draft',       classes: 'bg-slate-500/10 text-slate-500 border-slate-500/20' },
  PUBLISHED:   { label: 'Published',   classes: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  IN_PROGRESS: { label: 'In Progress', classes: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  COMPLETED:   { label: 'Completed',   classes: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  CANCELLED:   { label: 'Cancelled',   classes: 'bg-red-500/10 text-red-500 border-red-500/20' },
  DISPUTED:    { label: 'Disputed',    classes: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const config = statusConfig[status] ?? statusConfig.DRAFT;
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
      config.classes
    )}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}