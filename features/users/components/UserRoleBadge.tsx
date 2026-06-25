import { cn } from '@/lib/utils';
import type { UserRole } from '../types';

const roleConfig: Record<UserRole, { label: string; classes: string }> = {
  CONSUMER:   { label: 'Consumer',   classes: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  CONTRACTOR: { label: 'Contractor', classes: 'bg-violet-500/10 text-violet-600 border-violet-500/20' },
};

export function UserRoleBadge({ role }: { role: UserRole }) {
  const config = roleConfig[role] ?? roleConfig.CONSUMER;
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
      config.classes
    )}>
      {config.label}
    </span>
  );
}