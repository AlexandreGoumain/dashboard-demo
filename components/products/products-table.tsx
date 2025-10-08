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

//TODO: i18n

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
    const columns = useMemo<ColumnDef<ProductSummary>[]>(() => {
        return [
            {
                accessorKey: "name",
                header: "Produit",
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
                header: "Categorie",
                cell: ({ row }) => row.original.category?.name ?? "-",
            },
            {
                accessorKey: "price",
                header: "Prix",
                cell: ({ row }) => formatCurrency(row.original.price),
            },
            {
                accessorKey: "marginPercentage",
                header: "Marge %",
                cell: ({ row }) =>
                    `${row.original.marginPercentage.toFixed(1)}%`,
            },
            {
                accessorKey: "stock",
                header: "Stock",
                cell: ({ row }) => formatNumber(row.original.stock),
            },
            {
                accessorKey: "status",
                header: "Statut",
                cell: ({ row }) => (
                    <Badge variant={statusVariant[row.original.status]}>
                        {row.original.status}
                    </Badge>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                cell: ({ row }) => (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">
                                    Ouvrir le menu produit
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/products/${row.original.id}`}
                                    className="flex items-center gap-2"
                                >
                                    <Eye className="h-4 w-4" /> Voir la fiche
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => onEdit(row.original)}
                            >
                                <Pencil className="mr-2 h-4 w-4" /> Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-red-600 focus:text-red-600"
                                onClick={() => onDelete(row.original)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ),
            },
        ];
    }, [onDelete, onEdit]);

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
                    Page{" "}
                    <span className="font-semibold text-foreground">
                        {page}
                    </span>{" "}
                    sur{" "}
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
                        Précédent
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
                        Suivant
                    </Button>
                </div>
            </div>
        </div>
    );
}
