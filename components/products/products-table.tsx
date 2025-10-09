import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { Pagination, ProductStatus, ProductSummary } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

interface ProductsTableProps {
    products: ProductSummary[];
    isLoading: boolean;
    pagination: Pagination;
    page: number;
    onPageChange: (page: number) => void;
    onEdit: (product: ProductSummary) => void;
    onDelete: (product: ProductSummary) => void;
}

const statusVariant: Record<
    ProductStatus,
    "default" | "secondary" | "outline" | "destructive"
> = {
    ACTIVE: "default",
    INACTIVE: "secondary",
    OUT_OF_STOCK: "destructive",
};

export function ProductsTable({
    products,
    isLoading,
    pagination,
    page,
    onPageChange,
    onEdit,
    onDelete,
}: ProductsTableProps) {
    const { t } = useI18n();

    const columns = useMemo<ColumnDef<ProductSummary>[]>(() => {
        return [
            {
                accessorKey: "name",
                header: t("products_ui.table.columns.product"),
                cell: ({ row }) => (
                    <div className="flex flex-col">
                        <Link
                            href={`/products/${row.original.id}`}
                            className="font-medium text-primary hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                            {row.original.sku}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: "category",
                header: t("products_ui.table.columns.category"),
                cell: ({ row }) => row.original.category?.name ?? "-",
            },
            {
                accessorKey: "price",
                header: t("products_ui.table.columns.price"),
                cell: ({ row }) => formatCurrency(row.original.price),
            },
            {
                accessorKey: "marginPercentage",
                header: t("products_ui.table.columns.margin_pct"),
                cell: ({ row }) =>
                    `${row.original.marginPercentage.toFixed(1)}%`,
            },
            {
                accessorKey: "stock",
                header: t("products_ui.table.columns.stock"),
                cell: ({ row }) => formatNumber(row.original.stock),
            },
            {
                accessorKey: "status",
                header: t("products_ui.table.columns.status"),
                cell: ({ row }) => (
                    <Badge variant={statusVariant[row.original.status]}>
                        {t(`products_ui.status.${row.original.status}`)}
                    </Badge>
                ),
            },
            {
                id: "actions",
                header: t("products_ui.table.columns.actions"),
                cell: ({ row }) => (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">
                                    {t("products_ui.table.menu_sr")}
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/products/${row.original.id}`}
                                    className="flex items-center gap-2"
                                >
                                    <Eye className="h-4 w-4" />{" "}
                                    {t("products_ui.table.view")}
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onEdit(row.original)}
                            >
                                <Pencil className="mr-2 h-4 w-4" />{" "}
                                {t("products_ui.table.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-red-600 focus:text-red-600"
                                onClick={() => onDelete(row.original)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />{" "}
                                {t("products_ui.table.delete")}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ),
            },
        ];
    }, [onDelete, onEdit, t]);

    const totalPages = pagination.totalPages;

    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-border/50 shadow-sm">
                <DataTable
                    columns={columns}
                    data={products}
                    isLoading={isLoading}
                    hideGlobalFilter
                />
            </div>
            <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-border/50 bg-muted/30 px-4 py-3 sm:flex-row">
                <p className="text-sm font-medium text-muted-foreground">
                    {t("products_ui.table.pagination.page")}{" "}
                    <span className="font-semibold text-foreground">
                        {page}
                    </span>{" "}
                    {t("products_ui.table.pagination.of")}{" "}
                    <span className="font-semibold text-foreground">
                        {totalPages}
                    </span>
                </p>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page <= 1}
                        className="min-w-24"
                    >
                        {t("products_ui.table.pagination.prev")}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            onPageChange(Math.min(totalPages, page + 1))
                        }
                        disabled={page >= totalPages}
                        className="min-w-24"
                    >
                        {t("products_ui.table.pagination.next")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
