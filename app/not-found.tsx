import Link from 'next/link';
import { Home, MoveLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center text-center max-w-md">

        {/* 404 number */}
        <div className="relative mb-6">
          <p className="text-[120px] font-black leading-none text-muted/30 select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <MoveLeft className="h-7 w-7 text-primary" />
            </div>
          </div>
        </div>

        {/* Text */}
        <h1 className="text-2xl font-bold tracking-tight mb-2">
          Page not found
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed mb-8">
          The page you're looking for doesn't exist or has been moved.
          Head back to the dashboard to continue.
        </p>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="javascript:history.back()">
              <MoveLeft className="h-4 w-4 mr-1.5" />
              Go Back
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/overview">
              <Home className="h-4 w-4 mr-1.5" />
              Dashboard
            </Link>
          </Button>
        </div>

      </div>
    </div>
  );
}