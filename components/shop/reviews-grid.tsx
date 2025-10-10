"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Review, ReviewStatus } from "@/lib/types/shop";
import { cn } from "@/lib/utils";
import {
    Calendar,
    Check,
    Eye,
    MessageSquare,
    MoreVertical,
    Star,
    Trash2,
    User,
    X,
} from "lucide-react";

interface ReviewsGridProps {
    reviews: Review[];
    isLoading?: boolean;
    onApprove: (review: Review) => void;
    onReject: (review: Review) => void;
    onReply: (review: Review) => void;
    onViewProduct: (review: Review) => void;
    onDelete: (review: Review) => void;
}

const statusConfig: Record<
    ReviewStatus,
    {
        label: string;
        variant: "default" | "secondary" | "destructive" | "outline";
        bgColor: string;
        textColor: string;
    }
> = {
    pending: {
        label: "En attente",
        variant: "secondary",
        bgColor: "bg-orange-50",
        textColor: "text-orange-600",
    },
    approved: {
        label: "Approuvé",
        variant: "default",
        bgColor: "bg-green-50",
        textColor: "text-green-600",
    },
    rejected: {
        label: "Rejeté",
        variant: "destructive",
        bgColor: "bg-red-50",
        textColor: "text-red-600",
    },
};

export function ReviewsGrid({
    reviews,
    isLoading = false,
    onApprove,
    onReject,
    onReply,
    onViewProduct,
    onDelete,
}: ReviewsGridProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={cn(
                            "h-3.5 w-3.5",
                            star <= rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                        )}
                    />
                ))}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index} className="animate-pulse">
                        <CardHeader className="space-y-3">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                            <div className="h-6 bg-muted rounded w-20" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="h-3 bg-muted rounded" />
                            <div className="h-3 bg-muted rounded w-2/3" />
                            <div className="flex justify-between">
                                <div className="h-4 bg-muted rounded w-16" />
                                <div className="h-4 bg-muted rounded w-20" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucun avis trouvé</h3>
                <p className="text-muted-foreground max-w-md">
                    Les avis clients apparaîtront ici dès que les clients
                    commenceront à donner leur avis.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => {
                const statusInfo = statusConfig[review.status];

                return (
                    <Card
                        key={review.id}
                        className="group hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                                        <h3 className="font-medium text-sm truncate">
                                            {review.customerName}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1.5 mb-2">
                                        {renderStars(review.rating)}
                                        <div
                                            className={cn(
                                                "px-1.5 py-0.5 rounded-full text-xs font-medium",
                                                statusInfo.bgColor,
                                                statusInfo.textColor
                                            )}
                                        >
                                            {statusInfo.label}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Calendar className="h-3 w-3" />
                                        <span>
                                            {formatDate(review.createdAt)}
                                        </span>
                                    </div>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <MoreVertical className="h-3.5 w-3.5" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        {review.status === "pending" && (
                                            <>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onApprove(review)
                                                    }
                                                    className="text-green-600 focus:text-green-600"
                                                >
                                                    <Check className="mr-2 h-4 w-4" />
                                                    Approuver
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onReject(review)
                                                    }
                                                    className="text-destructive focus:text-destructive"
                                                >
                                                    <X className="mr-2 h-4 w-4" />
                                                    Rejeter
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                            </>
                                        )}
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onViewProduct(review)
                                            }
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            Voir le produit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => onReply(review)}
                                        >
                                            <MessageSquare className="mr-2 h-4 w-4" />
                                            Répondre
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => onDelete(review)}
                                            className="text-destructive focus:text-destructive"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Supprimer
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-3">
                            <div className="text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1">
                                Produit:{" "}
                                <span className="font-medium">
                                    {review.productName}
                                </span>
                            </div>

                            <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">
                                {review.comment}
                            </p>

                            {review.status === "pending" && (
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        variant="default"
                                        size="sm"
                                        onClick={() => onApprove(review)}
                                        className="flex-1 h-7 text-xs"
                                    >
                                        <Check className="h-3 w-3 mr-1" />
                                        Approuver
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onReply(review)}
                                        className="flex-1 h-7 text-xs"
                                    >
                                        <MessageSquare className="h-3 w-3 mr-1" />
                                        Répondre
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
