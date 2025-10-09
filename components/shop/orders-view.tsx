"use client";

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { mockOrders } from "@/lib/data/shop-mock";
import type { Order, OrderStatus } from "@/lib/types/shop";
import { useQuery } from "@tanstack/react-query";
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Eye,
    MoreVertical,
    Package,
    Search,
    ShoppingCart,
    Truck,
    X,
    XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";

const statusConfig: Record<
    OrderStatus,
    {
        label: string;
        variant: "default" | "secondary" | "destructive" | "outline";
        icon: any;
    }
> = {
    pending: {
        label: "En attente",
        variant: "secondary",
        icon: Clock,
    },
    processing: {
        label: "En traitement",
        variant: "default",
        icon: Package,
    },
    shipped: {
        label: "Expédiée",
        variant: "outline",
        icon: Truck,
    },
    delivered: {
        label: "Livrée",
        variant: "default",
        icon: CheckCircle2,
    },
    cancelled: {
        label: "Annulée",
        variant: "destructive",
        icon: XCircle,
    },
};

export function OrdersView() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    const { data: orders = mockOrders, isLoading } = useQuery({
        queryKey: ["orders"],
        queryFn: () => mockOrders,
    });

    const filteredOrders = useMemo(() => {
        let filtered = orders;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (o) =>
                    o.orderNumber.toLowerCase().includes(query) ||
                    o.customerName.toLowerCase().includes(query) ||
                    o.customerEmail.toLowerCase().includes(query)
            );
        }

        if (statusFilter !== "all") {
            filtered = filtered.filter((o) => o.status === statusFilter);
        }

        return filtered;
    }, [orders, searchQuery, statusFilter]);

    const stats = useMemo(() => {
        return {
            total: orders.length,
            pending: orders.filter((o) => o.status === "pending").length,
            processing: orders.filter((o) => o.status === "processing").length,
            shipped: orders.filter((o) => o.status === "shipped").length,
            revenue: orders
                .filter((o) => o.status !== "cancelled")
                .reduce((acc, o) => acc + o.total, 0),
        };
    }, [orders]);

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
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Commandes
                        </CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Toutes périodes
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
                        <div className="text-2xl font-bold">{stats.pending}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            À traiter
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            En cours
                        </CardTitle>
                        <Package className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.processing + stats.shipped}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Traitement + Expédition
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Chiffre d'affaires
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatPrice(stats.revenue)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Hors annulations
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Actions */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 w-full sm:w-auto space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher une commande..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-9"
                        />
                        {searchQuery && (
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                className="absolute right-1 top-1/2 -translate-y-1/2"
                                onClick={() => setSearchQuery("")}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous</SelectItem>
                            <SelectItem value="pending">En attente</SelectItem>
                            <SelectItem value="processing">
                                En traitement
                            </SelectItem>
                            <SelectItem value="shipped">Expédiée</SelectItem>
                            <SelectItem value="delivered">Livrée</SelectItem>
                            <SelectItem value="cancelled">Annulée</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Results */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                    {filteredOrders.length} commande
                    {filteredOrders.length > 1 ? "s" : ""}
                </span>
                {(searchQuery || statusFilter !== "all") &&
                    filteredOrders.length !== orders.length && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchQuery("");
                                setStatusFilter("all");
                            }}
                        >
                            <X className="mr-1.5 h-3.5 w-3.5" />
                            Réinitialiser
                        </Button>
                    )}
            </div>

            {/* Orders Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Liste des commandes</CardTitle>
                    <CardDescription>
                        Suivez et gérez l'état de vos commandes
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div
                                    key={i}
                                    className="h-16 rounded-lg bg-muted animate-pulse"
                                />
                            ))}
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="text-center py-12">
                            <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">
                                Aucune commande trouvée
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {searchQuery || statusFilter !== "all"
                                    ? "Essayez de modifier vos critères de recherche"
                                    : "Les commandes apparaîtront ici"}
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Numéro</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Articles</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredOrders.map((order) => {
                                    const StatusIcon =
                                        statusConfig[order.status].icon;
                                    return (
                                        <TableRow key={order.id}>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {order.orderNumber}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {order.customerName}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {order.customerEmail}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    {formatDate(order.createdAt)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5">
                                                    <Package className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-sm">
                                                        {order.items.length}{" "}
                                                        article
                                                        {order.items.length > 1
                                                            ? "s"
                                                            : ""}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {formatPrice(order.total)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        statusConfig[order.status]
                                                            .variant
                                                    }
                                                    className="gap-1.5"
                                                >
                                                    <StatusIcon className="h-3 w-3" />
                                                    {
                                                        statusConfig[order.status]
                                                            .label
                                                    }
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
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
                                                        <DropdownMenuItem>
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            Voir les détails
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            <Package className="mr-2 h-4 w-4" />
                                                            Marquer comme expédiée
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                                                            <XCircle className="mr-2 h-4 w-4" />
                                                            Annuler la commande
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
