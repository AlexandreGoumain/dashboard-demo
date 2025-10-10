"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";
import {
    AlertTriangleIcon,
    EditIcon,
    PackageIcon,
    Trash2Icon,
    TrendingDownIcon,
    TrendingUpIcon,
} from "lucide-react";

interface ProductsGridProps {
    products: ProductSummary[];
    isLoading?: boolean;
    onEdit: (product: ProductSummary) => void;
    onDelete: (product: ProductSummary) => void;
}

export function ProductsGrid({
    products,
    isLoading = false,
    onEdit,
    onDelete,
}: ProductsGridProps) {
    const { t } = useI18n();

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                    <Card key={index} className="animate-pulse">
                        <CardHeader className="space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="h-3 bg-muted rounded" />
                            <div className="h-3 bg-muted rounded w-2/3" />
                            <div className="flex gap-2">
                                <div className="h-6 bg-muted rounded w-16" />
                                <div className="h-6 bg-muted rounded w-20" />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <div className="flex gap-2 w-full">
                                <div className="h-8 bg-muted rounded flex-1" />
                                <div className="h-8 bg-muted rounded w-8" />
                            </div>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <PackageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">
                    {t("common.products.empty.title", {
                        defaultValue: "Aucun produit trouvé",
                    })}
                </h3>
                <p className="text-muted-foreground max-w-md">
                    {t("common.products.empty.description", {
                        defaultValue:
                            "Commencez par ajouter des produits à votre catalogue pour les gérer ici.",
                    })}
                </p>
            </div>
        );
    }

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case "ACTIVE":
                return "default";
            case "DRAFT":
                return "secondary";
            case "ARCHIVED":
                return "outline";
            default:
                return "secondary";
        }
    };

    const getStockStatus = (stock: number, minStock?: number) => {
        const threshold = minStock || 10;
        if (stock === 0) {
            return {
                icon: AlertTriangleIcon,
                color: "text-red-500",
                bg: "bg-red-50",
                text: "En rupture",
            };
        } else if (stock <= threshold) {
            return {
                icon: AlertTriangleIcon,
                color: "text-amber-500",
                bg: "bg-amber-50",
                text: "Stock faible",
            };
        }
        return {
            icon: PackageIcon,
            color: "text-green-500",
            bg: "bg-green-50",
            text: "En stock",
        };
    };

    const getMarginIndicator = (price: number, cost?: number) => {
        if (!cost || cost <= 0) return null;
        const margin = ((price - cost) / price) * 100;

        if (margin >= 50) {
            return {
                icon: TrendingUpIcon,
                color: "text-green-500",
                value: `${margin.toFixed(0)}%`,
            };
        } else if (margin >= 20) {
            return {
                icon: TrendingUpIcon,
                color: "text-amber-500",
                value: `${margin.toFixed(0)}%`,
            };
        } else {
            return {
                icon: TrendingDownIcon,
                color: "text-red-500",
                value: `${margin.toFixed(0)}%`,
            };
        }
    };

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
                const stockStatus = getStockStatus(product.stock);
                const marginIndicator = getMarginIndicator(
                    product.price,
                    product.cost
                );

                return (
                    <Card
                        key={product.id}
                        className="group hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-medium leading-tight truncate">
                                        {product.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground truncate">
                                        {product.sku}
                                    </p>
                                </div>
                                <Badge
                                    variant={getStatusBadgeVariant(
                                        product.status
                                    )}
                                    className="shrink-0"
                                >
                                    {t(
                                        `common.products.status.${product.status.toLowerCase()}`,
                                        {
                                            defaultValue: product.status,
                                        }
                                    )}
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="pb-3 space-y-3">
                            {product.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                    {product.description}
                                </p>
                            )}

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">
                                        {new Intl.NumberFormat("fr-FR", {
                                            style: "currency",
                                            currency: "EUR",
                                        }).format(product.price)}
                                    </p>
                                    {product.cost && product.cost > 0 && (
                                        <p className="text-xs text-muted-foreground">
                                            Coût:{" "}
                                            {new Intl.NumberFormat("fr-FR", {
                                                style: "currency",
                                                currency: "EUR",
                                            }).format(product.cost)}
                                        </p>
                                    )}
                                </div>
                                {marginIndicator && (
                                    <div
                                        className={cn(
                                            "flex items-center gap-1",
                                            marginIndicator.color
                                        )}
                                    >
                                        <marginIndicator.icon className="h-4 w-4" />
                                        <span className="text-xs font-medium">
                                            {marginIndicator.value}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between">
                                <div
                                    className={cn(
                                        "flex items-center gap-1.5 px-2 py-1 rounded-full",
                                        stockStatus.bg
                                    )}
                                >
                                    <stockStatus.icon
                                        className={cn(
                                            "h-3.5 w-3.5",
                                            stockStatus.color
                                        )}
                                    />
                                    <span
                                        className={cn(
                                            "text-xs font-medium",
                                            stockStatus.color
                                        )}
                                    >
                                        {stockStatus.text}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        ({product.stock})
                                    </span>
                                </div>

                                {product.category && (
                                    <Badge
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        {product.category.name}
                                    </Badge>
                                )}
                            </div>
                        </CardContent>

                        <CardFooter className="pt-2">
                            <div className="flex gap-2 w-full">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onEdit(product)}
                                    className="flex-1"
                                >
                                    <EditIcon className="h-4 w-4 mr-2" />
                                    {t("common.actions.edit", {
                                        defaultValue: "Modifier",
                                    })}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onDelete(product)}
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    <Trash2Icon className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>
                );
            })}
        </div>
    );
}
