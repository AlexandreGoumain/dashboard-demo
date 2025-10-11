"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Order, OrderStatus } from "@/lib/types/shop";
import { cn } from "@/lib/utils";
import { Eye, MoreVertical, Package, Truck, User, XCircle } from "lucide-react";

interface OrdersGridProps {
    orders: Order[];
    isLoading?: boolean;
    onView: (order: Order) => void;
    onMarkAsShipped: (order: Order) => void;
    onCancel: (order: Order) => void;
}

const statusConfig: Record<
    OrderStatus,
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
    processing: {
        label: "En traitement",
        variant: "default",
        bgColor: "bg-blue-50",
        textColor: "text-blue-600",
    },
    shipped: {
        label: "Expédiée",
        variant: "outline",
        bgColor: "bg-purple-50",
        textColor: "text-purple-600",
    },
    delivered: {
        label: "Livrée",
        variant: "default",
        bgColor: "bg-green-50",
        textColor: "text-green-600",
    },
    cancelled: {
        label: "Annulée",
        variant: "destructive",
        bgColor: "bg-red-50",
        textColor: "text-red-600",
    },
};

export function OrdersGrid({
    orders,
    isLoading = false,
    onView,
    onMarkAsShipped,
    onCancel,
}: OrdersGridProps) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR",
        }).format(price);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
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

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">
                    Aucune commande trouvée
                </h3>
                <p className="text-muted-foreground max-w-md">
                    Les commandes apparaîtront ici dès que les clients
                    commenceront à passer des commandes.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {orders.map((order) => {
                const statusInfo = statusConfig[order.status];

                return (
                    <Card
                        key={order.id}
                        className="group hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-mono text-sm font-medium leading-tight truncate">
                                        {order.orderNumber}
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {formatDate(order.createdAt)}
                                    </p>
                                </div>
                                <div
                                    className={cn(
                                        "px-2 py-1 rounded-full text-xs font-medium",
                                        statusInfo.bgColor,
                                        statusInfo.textColor
                                    )}
                                >
                                    {statusInfo.label}
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pb-3 space-y-3">
                            <div className="flex items-center gap-2 text-sm">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium truncate">
                                        {order.customerName}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {order.customerEmail}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <Package className="h-3.5 w-3.5" />
                                    <span>
                                        {order.items.length} article
                                        {order.items.length > 1 ? "s" : ""}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">
                                        {formatPrice(order.total)}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {order.items.length > 0 &&
                                            `Moy: ${formatPrice(
                                                order.total / order.items.length
                                            )}`}
                                    </p>
                                </div>
                            </div>

                            {/* Preview des produits */}
                            <div className="flex items-center gap-1">
                                {order.items.slice(0, 3).map((item, index) => (
                                    <div
                                        key={index}
                                        className="w-6 h-6 rounded bg-muted border flex items-center justify-center"
                                        title={item.productName}
                                    >
                                        <Package className="h-3 w-3 text-muted-foreground" />
                                    </div>
                                ))}
                                {order.items.length > 3 && (
                                    <div className="w-6 h-6 rounded bg-muted border flex items-center justify-center text-xs text-muted-foreground">
                                        +{order.items.length - 3}
                                    </div>
                                )}
                            </div>
                        </CardContent>

                        <CardFooter className="pt-2">
                            <div className="flex gap-2 w-full">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onView(order)}
                                    className="flex-1"
                                >
                                    <Eye className="h-4 w-4 mr-2" />
                                    Détails
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-8 h-8 p-0"
                                        >
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() => onView(order)}
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            Voir les détails
                                        </DropdownMenuItem>
                                        {order.status === "processing" && (
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onMarkAsShipped(order)
                                                }
                                            >
                                                <Truck className="mr-2 h-4 w-4" />
                                                Marquer comme expédiée
                                            </DropdownMenuItem>
                                        )}
                                        {(order.status === "pending" ||
                                            order.status === "processing") && (
                                            <>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onCancel(order)
                                                    }
                                                    className="text-destructive focus:text-destructive"
                                                >
                                                    <XCircle className="mr-2 h-4 w-4" />
                                                    Annuler la commande
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardFooter>
                    </Card>
                );
            })}
        </div>
    );
}
