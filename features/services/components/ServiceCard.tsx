'use client';

import { Pencil, Trash2, DollarSign, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Service } from '../types';

interface ServiceCardProps {
  service: Service;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
}

export function ServiceCard({ service, onEdit, onDelete }: ServiceCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all hover:shadow-md hover:border-primary/30">

      {/* Active indicator strip */}
      <div className={`absolute left-0 top-0 h-full w-1 ${service.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />

      <CardContent className="pl-5 pr-4 py-4">
        <div className="flex items-start justify-between gap-3">

          {/* Icon + Info */}
          <div className="flex items-start gap-3 min-w-0">
            {/* Icon */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
              {service.icon_url ? (
                <img
                  src={service.icon_url}
                  alt={service.name}
                  className="h-5 w-5 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <Tag className="h-4 w-4 text-primary" />
              )}
            </div>

            {/* Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-sm truncate">{service.name}</h3>
                <Badge
                  variant={service.is_active ? 'default' : 'secondary'}
                  className="text-[10px] px-1.5 py-0"
                >
                  {service.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div className="flex items-center gap-1 mt-0.5">
                <code className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {service.slug}
                </code>
              </div>

              {service.description && (
                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                  {service.description}
                </p>
              )}

              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                  <DollarSign className="h-3 w-3" />
                  {parseFloat(service.service_fee).toFixed(2)} fee
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {format(new Date(service.created_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>

          {/* Actions — visible on hover */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(service)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(service)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>

        </div>
      </CardContent>
    </Card>
  );
}