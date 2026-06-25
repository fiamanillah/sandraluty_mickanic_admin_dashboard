import Link from 'next/link';
import { LayoutDashboard, ArrowRight, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RootPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center max-w-md gap-6">

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
          <Shield className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">AdminPanel</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Manage users, services, jobs, reviews and monitor
            your platform's activity from one place.
          </p>
        </div>

        <div className="flex items-center gap-3">
         
          <Button asChild size="sm">
            <Link href="/overview">
              Go to Dashboard
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Admin access only</span>
        </div>
      </div>
    </div>
  );
}