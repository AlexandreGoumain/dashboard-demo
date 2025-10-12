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
import { formatDate } from "@/lib/format";
import type { Pagination, UserSummary } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";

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
    const { t } = useI18n();
    const { user: currentUser } = useAuth();

    const canManageTarget = (targetRole: UserSummary["role"]) => {
        if (currentUser?.role === "SUPER") return true;
        if (currentUser?.role === "ADMIN") return targetRole === "USER";
        return false;
    };

    const columns = useMemo<ColumnDef<UserSummary>[]>(() => {
        return [
            {
                accessorKey: "name",
                header: t("users_ui.table.columns.name"),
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
                header: t("users_ui.table.columns.role"),
                cell: ({ row }) => (
                    <Badge
                        variant={
                            row.original.role === "SUPER"
                                ? "destructive"
                                : row.original.role === "ADMIN"
                                ? "default"
                                : "secondary"
                        }
                    >
                        {t(
                            `users_ui.roles.${row.original.role.toLowerCase()}`,
                            { defaultValue: row.original.role }
                        )}
                    </Badge>
                ),
            },
            {
                accessorKey: "productsCount",
                header: t("users_ui.table.columns.products"),
                cell: ({ row }) => (
                    <span>{row.original.productsCount ?? 0}</span>
                ),
            },
            {
                accessorKey: "createdAt",
                header: t("users_ui.table.columns.created"),
                cell: ({ row }) => (
                    <span className="text-sm text-muted-foreground">
                        {formatDate(row.original.createdAt)}
                    </span>
                ),
            },
            {
                id: "actions",
                header: t("users_ui.table.columns.actions"),
                cell: ({ row }) => {
                    const target = row.original;
                    const canManage = canManageTarget(target.role);
                    return (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">
                                        {t("users_ui.table.menu_sr")}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link
                                        href={`/users/${target.id}`}
                                        className="flex items-center gap-2"
                                    >
                                        <Eye className="h-4 w-4" />{" "}
                                        {t("users_ui.table.view")}
                                    </Link>
                                </DropdownMenuItem>
                                {canManage ? (
                                    <DropdownMenuItem
                                        onClick={() => onEdit(target)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />{" "}
                                        {t("users_ui.table.edit")}
                                    </DropdownMenuItem>
                                ) : null}
                                {canManage ? (
                                    <DropdownMenuItem
                                        className="text-red-600 focus:text-red-600"
                                        onClick={() => onDelete(target)}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />{" "}
                                        {t("users_ui.table.delete")}
                                    </DropdownMenuItem>
                                ) : null}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                },
            },
        ];
    }, [onDelete, onEdit, t]);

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
                    {t("users_ui.table.pagination.page")}{" "}
                    <span className="font-semibold text-foreground">
                        {page}
                    </span>{" "}
                    {t("users_ui.table.pagination.of")}{" "}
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
                        {t("users_ui.table.pagination.prev")}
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
                        {t("users_ui.table.pagination.next")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
