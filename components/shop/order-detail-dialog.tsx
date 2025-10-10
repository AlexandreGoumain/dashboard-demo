"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { Order, OrderStatus } from "@/lib/types/shop";
import type { LucideIcon } from "lucide-react";
import {
    CheckCircle2,
    Clock,
    MapPin,
    Package,
    Truck,
    User,
    XCircle,
} from "lucide-react";

interface OrderDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    order: Order | null;
    onUpdateStatus?: (orderId: string, status: OrderStatus) => void;
}

const statusConfig: Record<
    OrderStatus,
    {
        label: string;
        variant: "default" | "secondary" | "destructive" | "outline";
        icon: LucideIcon;
    }
> = {
    pending: { label: "En attente", variant: "secondary", icon: Clock },
    processing: { label: "En traitement", variant: "default", icon: Package },
    shipped: { label: "Expédiée", variant: "outline", icon: Truck },
    delivered: { label: "Livrée", variant: "default", icon: CheckCircle2 },
    cancelled: { label: "Annulée", variant: "destructive", icon: XCircle },
};

export function OrderDetailDialog({
    open,
    onOpenChange,
    order,
    onUpdateStatus,
}: OrderDetailDialogProps) {
    if (!order) return null;

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR",
        }).format(price);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const StatusIcon = statusConfig[order.status].icon;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <DialogTitle className="text-2xl">
                                Commande {order.orderNumber}
                            </DialogTitle>
                            <DialogDescription className="mt-1.5">
                                Passée le {formatDate(order.createdAt)}
                            </DialogDescription>
                        </div>
                        <Badge
                            variant={statusConfig[order.status].variant}
                            className="gap-1.5"
                        >
                            <StatusIcon className="h-3 w-3" />
                            {statusConfig[order.status].label}
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Client Info */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <User className="h-4 w-4" />
                            Informations client
                        </div>
                        <div className="rounded-lg border p-4 space-y-2">
                            <div className="font-medium">
                                {order.customerName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {order.customerEmail}
                            </div>
                        </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <MapPin className="h-4 w-4" />
                            Adresse de livraison
                        </div>
                        <div className="rounded-lg border p-4 space-y-1 text-sm">
                            <div>{order.shippingAddress.street}</div>
                            <div>
                                {order.shippingAddress.postalCode}{" "}
                                {order.shippingAddress.city}
                            </div>
                            <div>
                                {order.shippingAddress.state},{" "}
                                {order.shippingAddress.country}
                            </div>
                        </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <Package className="h-4 w-4" />
                            Articles commandés
                        </div>
                        <div className="rounded-lg border divide-y">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="p-4 flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                            <Package className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium truncate">
                                                {item.productName}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Quantité: {item.quantity}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm font-medium">
                                        {formatPrice(
                                            item.price * item.quantity
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Separator />

                    {/* Total */}
                    <div className="flex items-center justify-between text-lg font-semibold">
                        <span>Total</span>
                        <span>{formatPrice(order.total)}</span>
                    </div>

                    {/* Actions */}
                    {onUpdateStatus &&
                        order.status !== "cancelled" &&
                        order.status !== "delivered" && (
                            <div className="flex gap-2">
                                {order.status === "pending" && (
                                    <Button
                                        variant="default"
                                        className="flex-1"
                                        onClick={() =>
                                            onUpdateStatus(
                                                order.id,
                                                "processing"
                                            )
                                        }
                                    >
                                        <Package className="mr-2 h-4 w-4" />
                                        Passer en traitement
                                    </Button>
                                )}
                                {order.status === "processing" && (
                                    <Button
                                        variant="default"
                                        className="flex-1"
                                        onClick={() =>
                                            onUpdateStatus(order.id, "shipped")
                                        }
                                    >
                                        <Truck className="mr-2 h-4 w-4" />
                                        Marquer comme expédiée
                                    </Button>
                                )}
                                {order.status === "shipped" && (
                                    <Button
                                        variant="default"
                                        className="flex-1"
                                        onClick={() =>
                                            onUpdateStatus(
                                                order.id,
                                                "delivered"
                                            )
                                        }
                                    >
                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                        Marquer comme livrée
                                    </Button>
                                )}
                                <Button
                                    variant="destructive"
                                    onClick={() =>
                                        onUpdateStatus(order.id, "cancelled")
                                    }
                                >
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Annuler
                                </Button>
                            </div>
                        )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
