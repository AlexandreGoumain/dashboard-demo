"use client";

//TODO: i18n

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { fetchProductById } from "@/lib/api/products";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Box, ShoppingCart } from "lucide-react";
import Link from "next/link";

interface ProductDetailViewProps {
    productId: string;
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
    const {
        data: product,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["products", "detail", productId],
        queryFn: () => fetchProductById(productId),
    });

    if (isLoading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
                <Spinner className="h-8 w-8" />
                <p className="text-sm text-muted-foreground">
                    Chargement des informations produit...
                </p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <Card className="border-destructive/40 bg-destructive/5">
                <CardHeader>
                    <CardTitle>Produit introuvable</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>Nous n&apos;avons pas pu retrouver ce produit.</p>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/products">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Revenir au catalogue
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    const marginValue = product.price - product.cost;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                    <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="-ml-2 w-fit"
                    >
                        <Link href="/products">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Link>
                    </Button>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {product.name}
                    </h1>
                    <p className="text-muted-foreground">
                        Vue detaillee du produit et performances commerciales.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="uppercase">
                        {product.status}
                    </Badge>
                    {product.category ? (
                        <Badge variant="secondary" className="gap-1">
                            <Box className="h-3.5 w-3.5" />
                            {product.category.name}
                        </Badge>
                    ) : null}
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="border-border/60 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Informations produit</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">SKU</p>
                            <p className="text-sm font-medium">{product.sku}</p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Cree le
                            </p>
                            <p className="text-sm font-medium">
                                {formatDate(product.createdAt)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Prix de vente
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(product.price)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Cout d&apos;achat
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(product.cost)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Marge
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(marginValue)} (
                                {product.marginPercentage.toFixed(1)}%)
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Stock
                            </p>
                            <p className="text-sm font-medium">
                                {formatNumber(product.stock)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>Chiffres cles</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Ventes cumulees
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(product.totalSales)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Revenus generes
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatCurrency(product.totalRevenue)}
                            </p>
                        </div>
                        {product.createdBy ? (
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Cree par
                                </p>
                                <p className="text-sm font-medium">
                                    {product.createdBy.name ??
                                        product.createdBy.email}
                                </p>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            </div>

            <Card className="border-border/60">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <ShoppingCart className="h-4 w-4" />
                        Dernieres ventes
                    </CardTitle>
                    <Badge variant="secondary">
                        {formatNumber(
                            product.salesCount ?? product.sales?.length ?? 0
                        )}{" "}
                        ventes
                    </Badge>
                </CardHeader>
                <CardContent>
                    {product.sales && product.sales.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Quantite</TableHead>
                                        <TableHead>Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {product.sales.map((sale) => (
                                        <TableRow key={sale.id}>
                                            <TableCell>
                                                {formatDate(sale.saleDate)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(sale.quantity)}
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(
                                                    sale.totalPrice
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Aucune vente recente enregistre pour ce produit.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
