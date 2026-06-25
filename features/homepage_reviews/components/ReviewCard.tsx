'use client';

import { Pencil, Trash2, Star, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Review } from '../types';

interface ReviewCardProps {
    review: Review;
    onEdit: (review: Review) => void;
    onDelete: (review: Review) => void;
}

export function ReviewCard({ review, onEdit, onDelete }: ReviewCardProps) {
    const initials = review.reviewer_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <Card className="group relative overflow-hidden transition-all hover:shadow-md hover:border-primary/30">
            {/* Rating strip at top */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-amber-400 to-amber-200" />

            <CardContent className="pt-5 pb-4 px-4">

                {/* Header — avatar + name + actions */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-border shrink-0">
                            <AvatarImage src={review.reviewer_profile_url ?? undefined} />
                            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-sm font-semibold leading-tight">{review.reviewer_name}</p>
                            <p className="text-[10px] text-muted-foreground">
                                {format(new Date(review.created_at), 'MMM d, yyyy')}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1.5 text-xs cursor-pointer"
                            onClick={() => onEdit(review)}
                        >
                            <Pencil className="h-3 w-3" />
                            Edit Review
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive cursor-pointer"
                            onClick={() => onDelete(review)}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>

                {/* Stars */}
                <div className="flex items-center gap-0.5 mt-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${i < review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground/20'
                                }`}
                        />
                    ))}
                    <span className="ml-1.5 text-xs font-medium">{review.rating}.0</span>
                </div>

                {/* Comment */}
                <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    "{review.comment}"
                </p>

                {/* Service badge */}
                {review.service && (
                    <div className="mt-3 flex items-center gap-1.5">
                        <Badge variant="secondary" className="text-[10px] gap-1 px-2 py-0.5">
                            <Tag className="h-2.5 w-2.5" />
                            {review.service.name}
                        </Badge>
                    </div>
                )}

            </CardContent>
        </Card>
    );
}