import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/format";
import type { Pagination, UserSummary } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

//TODO: i18n

interface UsersTableProps {
    users: UserSummary[];
    isLoading: boolean;
    onEdit: (user: UserSummary) => void;
    onDelete: (user: UserSummary) => void;
    pagination: Pagination;
    page: number;
    onPageChange: (page: number) => void;
}

export function UsersTable({
    users,
    isLoading,
    onEdit,
    onDelete,
    pagination,
    page,
    onPageChange,
}: UsersTableProps) {
    const columns = useMemo<ColumnDef<UserSummary>[]>(() => {
        return [
            {
                accessorKey: "name",
                header: "Nom",
                cell: ({ row }) => (
                    <div className="flex flex-col">
                        <Link
                            href={`/users/${row.original.id}`}
                            className="font-medium text-primary hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                            {row.original.email}
                        </span>
                    </div>
                ),
            },
            {
                accessorKey: "role",
                header: "Role",
                cell: ({ row }) => (
                    <Badge
                        variant={
                            row.original.role === "ADMIN"
                                ? "default"
                                : "secondary"
                        }
                    >
                        {row.original.role}
                    </Badge>
                ),
            },
            {
                accessorKey: "productsCount",
                header: "Produits",
                cell: ({ row }) => (
                    <span>{row.original.productsCount ?? 0}</span>
                ),
            },
            {
                accessorKey: "createdAt",
                header: "Inscription",
                cell: ({ row }) => (
                    <span className="text-sm text-muted-foreground">
                        {formatDate(row.original.createdAt)}
                    </span>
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
                                    Ouvrir le menu utilisateur
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link
                                    href={`/users/${row.original.id}`}
                                    className="flex items-center gap-2"
                                >
                                    <Eye className="h-4 w-4" /> Voir le profil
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
                    data={users}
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
