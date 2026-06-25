'use client';

import { useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SidebarNav } from './SidebarNav';
import { Button } from '@/components/ui/button';
import { TooltipProvider } from '@/components/ui/tooltip';

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'relative flex flex-col border-r bg-card transition-all duration-300 ease-in-out',
          collapsed ? 'w-15' : 'w-55'
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex h-16 items-center border-b px-4 shrink-0',
            collapsed ? 'justify-center px-2' : 'gap-2'
          )}
        >
          {!collapsed && (
            <span className="font-semibold text-sm tracking-tight truncate">
              Admin Panel
            </span>
          )}
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav collapsed={collapsed} />
        </div>

        {/* Collapse toggle */}
        <div className={cn('border-t p-2', collapsed ? 'flex justify-center' : '')}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8 text-muted-foreground"
          >
            {collapsed
              ? <PanelLeftOpen className="h-4 w-4" />
              : <PanelLeftClose className="h-4 w-4" />
            }
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}