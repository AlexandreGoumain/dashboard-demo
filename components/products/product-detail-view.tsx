"use client";

import { useI18n } from "@/components/providers/i18n-provider";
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
    listHref?: string;
}

export function ProductDetailView({
    productId,
    listHref = "/products",
}: ProductDetailViewProps) {
    const { t } = useI18n();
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
                    {t("products_ui.detail.loading")}
                </p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <Card className="border-destructive/40 bg-destructive/5">
                <CardHeader>
                    <CardTitle>
                        {t("products_ui.detail.not_found_title")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>{t("products_ui.detail.not_found_desc")}</p>
                    <Button asChild variant="outline" size="sm">
                        <Link href={listHref}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("products_ui.detail.back_to_list")}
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
                        <Link href={listHref}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("products_ui.detail.back")}
                        </Link>
                    </Button>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {product.name}
                    </h1>
                    <p className="text-muted-foreground">
                        {t("products_ui.detail.subtitle")}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="uppercase">
                        {t(`products_ui.status.${product.status}`)}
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
                        <CardTitle>
                            {t("products_ui.detail.info_title")}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.sku")}
                            </p>
                            <p className="text-sm font-medium">{product.sku}</p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.created_at")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatDate(product.createdAt)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.price")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(product.price)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.cost")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(product.cost)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.margin")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatCurrency(marginValue)} (
                                {product.marginPercentage.toFixed(1)}%)
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.stock")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatNumber(product.stock)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("products_ui.detail.kpis_title")}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.total_sales")}
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(product.totalSales)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t("products_ui.detail.total_revenue")}
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatCurrency(product.totalRevenue)}
                            </p>
                        </div>
                        {product.createdBy ? (
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {t("products_ui.detail.created_by")}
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
                        {t("products_ui.detail.recent_sales")}
                    </CardTitle>
                    <Badge variant="secondary">
                        {formatNumber(
                            product.salesCount ?? product.sales?.length ?? 0
                        )}{" "}
                        {t("products_ui.detail.sales_badge")}
                    </Badge>
                </CardHeader>
                <CardContent>
                    {product.sales && product.sales.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>
                                            {t("products_ui.detail.table.date")}
                                        </TableHead>
                                        <TableHead>
                                            {t(
                                                "products_ui.detail.table.quantity"
                                            )}
                                        </TableHead>
                                        <TableHead>
                                            {t(
                                                "products_ui.detail.table.total"
                                            )}
                                        </TableHead>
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
                            {t("products_ui.detail.no_sales")}
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
