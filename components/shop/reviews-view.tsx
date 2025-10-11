"use client";

import { ReviewsGrid } from "@/components/shop/reviews-grid";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ItemsPerPage } from "@/components/ui/items-per-page";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ViewToggle } from "@/components/ui/view-toggle";
import {
    fetchShopReviews,
    updateShopReviewStatus,
    deleteShopReview,
} from "@/lib/api/shop/reviews";
import type { Review, ReviewStatus } from "@/lib/types/shop";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import {
    Check,
    CheckCircle2,
    Clock,
    Eye,
    MessageSquare,
    MoreVertical,
    Search,
    Star,
    Trash2,
    X,
} from "lucide-react";
import { useInstance } from "@/hooks/use-instance";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const statusConfig: Record<
    ReviewStatus,
    {
        label: string;
        variant: "default" | "secondary" | "destructive" | "outline";
        icon: LucideIcon;
    }
> = {
    pending: {
        label: "En attente",
        variant: "secondary",
        icon: Clock,
    },
    approved: {
        label: "ApprouvA",
        variant: "default",
        icon: CheckCircle2,
    },
    rejected: {
        label: "RejetA",
        variant: "destructive",
        icon: X,
    },
};

export function ReviewsView() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [ratingFilter, setRatingFilter] = useState<string>("all");
    const [viewMode, setViewMode] = useState<"list" | "grid">("list");
    const [itemsPerPage, setItemsPerPage] = useState(6);
    const [currentPage, setCurrentPage] = useState(1);
    const queryClient = useQueryClient();

    const { activeInstance, isSuper: isSuperRole, ready: instancesReady } =
        useInstance();
    const instanceId = activeInstance?.id;
    const instanceKey = instanceId ?? "default";
    const queriesReady =
        !isSuperRole || (instancesReady && Boolean(instanceId));

    const { data: reviews = [], isLoading } = useQuery({
        queryKey: ["shop-reviews", instanceKey],
        queryFn: async () => {
            const { data } = await fetchShopReviews({
                page: 1,
                limit: 500,
                instanceId,
            });
            return data;
        },
        enabled: queriesReady,
        staleTime: 60_000,
    });

    const isInstanceLoading = isSuperRole && !queriesReady;

    const filteredReviews = useMemo(() => {
        let filtered = reviews;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (r) =>
                    r.productName.toLowerCase().includes(query) ||
                    r.customerName.toLowerCase().includes(query) ||
                    r.comment.toLowerCase().includes(query)
            );
        }

        if (statusFilter !== "all") {
            filtered = filtered.filter((r) => r.status === statusFilter);
        }

        if (ratingFilter !== "all") {
            filtered = filtered.filter(
                (r) => r.rating === parseInt(ratingFilter)
            );
        }

        return filtered;
    }, [reviews, searchQuery, statusFilter, ratingFilter]);

    const paginatedReviews = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredReviews.slice(startIndex, endIndex);
    }, [filteredReviews, currentPage, itemsPerPage]);

    const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

    const handleItemsPerPageChange = (value: number) => {
        setItemsPerPage(value);
        setCurrentPage(1);
    };

    const updateReviewStatusMutation = useMutation({
        mutationFn: async ({
            reviewId,
            status,
        }: {
            reviewId: string;
            status: ReviewStatus;
        }) => {
            return await updateShopReviewStatus(reviewId, status, { instanceId });
        },
        onSuccess: (review) => {
            queryClient.setQueryData<Review[]>(["shop-reviews", instanceKey], (old = []) =>
                old.map((item) => (item.id === review.id ? review : item))
            );

            const message =
                review.status === "approved" ? "Avis approuvA" : "Avis rejetA";
            const toastFn =
                review.status === "approved" ? toast.success : toast.error;
            toastFn(message);
        },
        onError: (error) => {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Impossible de mettre A  jour l'avis"
            );
        },
    });

    const deleteReviewMutation = useMutation({
        mutationFn: async (review: Review) => {
            await deleteShopReview(review.id, { instanceId });
        },
        onSuccess: (_, review) => {
            let nextLength = 0;
            queryClient.setQueryData<Review[]>(
                ["shop-reviews", instanceKey],
                (old = []) => {
                    const next = old.filter((item) => item.id !== review.id);
                    nextLength = next.length;
                    return next;
                }
            );
            const nextTotalPages = Math.max(
                1,
                Math.ceil(nextLength / itemsPerPage)
            );
            setCurrentPage((prev) => Math.min(prev, nextTotalPages));
            toast.success(`Avis de ${review.customerName} supprime`);
        },
        onError: () => {
            toast.error("Impossible de supprimer l'avis");
        },
    });
    const handleApprove = (review: Review) => {
        updateReviewStatusMutation.mutate({
            reviewId: review.id,
            status: "approved",
        });
    };

    const handleReject = (review: Review) => {
        updateReviewStatusMutation.mutate({
            reviewId: review.id,
            status: "rejected",
        });
    };

    const handleReply = (review: Review) => {
        toast.info(
            `Ouvrir une rAponse pour ${review.customerName} (fonctionnalitA A  implAmenter).`
        );
    };

    const handleViewProduct = (review: Review) => {
        toast.info(
            `Afficher le produit "${review.productName}" (fonctionnalitA A  intAgrer).`
        );
    };

    const handleDelete = (review: Review) => {
        if (deleteReviewMutation.isPending) {
            return;
        }
        if (confirm(`Supprimer l'avis de ${review.customerName} ?`)) {
            deleteReviewMutation.mutate(review);
        }
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const handleRatingFilterChange = (value: string) => {
        setRatingFilter(value);
        setCurrentPage(1);
    };

    const stats = useMemo(() => {
        const avgRating =
            reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

        return {
            total: reviews.length,
            pending: reviews.filter((r) => r.status === "pending").length,
            approved: reviews.filter((r) => r.status === "approved").length,
            avgRating: avgRating.toFixed(1),
            distribution: {
                5: reviews.filter((r) => r.rating === 5).length,
                4: reviews.filter((r) => r.rating === 4).length,
                3: reviews.filter((r) => r.rating === 3).length,
                2: reviews.filter((r) => r.rating === 2).length,
                1: reviews.filter((r) => r.rating === 1).length,
            },
        };
    }, [reviews]);

    if (isInstanceLoading) {
        return (
            <div className="flex min-h-[200px] items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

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
                        className={`h-3.5 w-3.5 ${
                            star <= rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                        }`}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Avis
                        </CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {stats.approved} approuvAs
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            En attente
                        </CardTitle>
                        <Clock className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.pending}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            A modArer
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Note Moyenne
                        </CardTitle>
                        <Star className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.avgRating}
                        </div>
                        {renderStars(parseFloat(stats.avgRating))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Distribution
                        </CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-1">
                            {[5, 4, 3, 2, 1].map((rating) => (
                                <div
                                    key={rating}
                                    className="flex items-center gap-2 text-xs"
                                >
                                    <span className="w-4 text-muted-foreground">
                                        {rating}a ...
                                    </span>
                                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                        <div
                                            className="h-full bg-yellow-400"
                                            style={{
                                                width: `${
                                                    (stats.distribution[
                                                        rating as keyof typeof stats.distribution
                                                    ] /
                                                        stats.total) *
                                                    100
                                                }%`,
                                            }}
                                        />
                                    </div>
                                    <span className="w-6 text-right text-muted-foreground">
                                        {
                                            stats.distribution[
                                                rating as keyof typeof stats.distribution
                                            ]
                                        }
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 w-full sm:w-auto space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un avis..."
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="pl-9 pr-9"
                        />
                        {searchQuery && (
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                className="absolute right-1 top-1/2 -translate-y-1/2"
                                onClick={() => handleSearchChange("")}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>

                    <Select
                        value={statusFilter}
                        onValueChange={handleStatusFilterChange}
                    >
                        <SelectTrigger className="w-full sm:w-[150px]">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous</SelectItem>
                            <SelectItem value="pending">En attente</SelectItem>
                            <SelectItem value="approved">ApprouvAs</SelectItem>
                            <SelectItem value="rejected">RejetAs</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        value={ratingFilter}
                        onValueChange={handleRatingFilterChange}
                    >
                        <SelectTrigger className="w-full sm:w-[130px]">
                            <SelectValue placeholder="Note" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes</SelectItem>
                            <SelectItem value="5">5 Atoiles</SelectItem>
                            <SelectItem value="4">4 Atoiles</SelectItem>
                            <SelectItem value="3">3 Atoiles</SelectItem>
                            <SelectItem value="2">2 Atoiles</SelectItem>
                            <SelectItem value="1">1 Atoile</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-3">
                    <ViewToggle view={viewMode} onViewChange={setViewMode} />
                    <ItemsPerPage
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        options={[3, 6, 9, 18]}
                    />
                </div>
            </div>

            {/* Results */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{filteredReviews.length} avis</span>
                    {(searchQuery ||
                        statusFilter !== "all" ||
                        ratingFilter !== "all") &&
                        filteredReviews.length !== reviews.length && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    handleSearchChange("");
                                    handleStatusFilterChange("all");
                                    handleRatingFilterChange("all");
                                }}
                            >
                                <X className="mr-1.5 h-3.5 w-3.5" />
                                RAinitialiser
                            </Button>
                        )}
                </div>

                {totalPages > 1 && (
                    <div className="text-sm text-muted-foreground">
                        Page {currentPage} sur {totalPages}
                    </div>
                )}
            </div>

            {/* Reviews Display */}
            {viewMode === "list" ? (
                isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-32 rounded-lg border bg-card animate-pulse"
                            />
                        ))}
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <Card>
                        <CardContent className="text-center py-12">
                            <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">
                                Aucun avis trouvA
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {searchQuery ||
                                statusFilter !== "all" ||
                                ratingFilter !== "all"
                                    ? "Essayez de modifier vos critA res de recherche"
                                    : "Les avis clients apparaAtront ici"}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {paginatedReviews.map((review) => {
                            const StatusIcon = statusConfig[review.status].icon;
                            return (
                                <Card key={review.id}>
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0 space-y-2">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <CardTitle className="text-base">
                                                                {
                                                                    review.customerName
                                                                }
                                                            </CardTitle>
                                                            {renderStars(
                                                                review.rating
                                                            )}
                                                            <Badge
                                                                variant={
                                                                    statusConfig[
                                                                        review
                                                                            .status
                                                                    ].variant
                                                                }
                                                                className="gap-1.5"
                                                            >
                                                                <StatusIcon className="h-3 w-3" />
                                                                {
                                                                    statusConfig[
                                                                        review
                                                                            .status
                                                                    ].label
                                                                }
                                                            </Badge>
                                                        </div>
                                                        <CardDescription className="mt-1">
                                                            {review.productName}{" "}
                                                            a{" "}
                                                            {formatDate(
                                                                review.createdAt
                                                            )}
                                                        </CardDescription>
                                                    </div>
                                                </div>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                    >
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    {review.status ===
                                                        "pending" && (
                                                        <>
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    handleApprove(
                                                                        review
                                                                    )
                                                                }
                                                                className="text-green-600 focus:text-green-600"
                                                            >
                                                                <Check className="mr-2 h-4 w-4" />
                                                                Approuver
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    handleReject(
                                                                        review
                                                                    )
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
                                                            handleViewProduct(
                                                                review
                                                            )
                                                        }
                                                    >
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Voir le produit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleReply(review)
                                                        }
                                                    >
                                                        <MessageSquare className="mr-2 h-4 w-4" />
                                                        RApondre
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleDelete(review)
                                                        }
                                                        className="text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Supprimer
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {review.comment}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )
            ) : (
                <ReviewsGrid
                    reviews={paginatedReviews}
                    isLoading={isLoading}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onReply={handleReply}
                    onViewProduct={handleViewProduct}
                    onDelete={handleDelete}
                />
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setCurrentPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={currentPage === 1 || isLoading}
                        >
                            PrAcAdent
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({
                                length: Math.min(5, totalPages),
                            }).map((_, index) => {
                                const pageNumber = index + 1;
                                const isCurrentPage =
                                    pageNumber === currentPage;

                                return (
                                    <Button
                                        key={pageNumber}
                                        variant={
                                            isCurrentPage
                                                ? "default"
                                                : "outline"
                                        }
                                        size="sm"
                                        className="w-8 h-8 p-0"
                                        onClick={() =>
                                            setCurrentPage(pageNumber)
                                        }
                                    >
                                        {pageNumber}
                                    </Button>
                                );
                            })}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setCurrentPage((prev) =>
                                    Math.min(totalPages, prev + 1)
                                )
                            }
                            disabled={currentPage === totalPages || isLoading}
                        >
                            Suivant
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}







