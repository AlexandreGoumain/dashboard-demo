"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { UserFilters } from "@/components/users/user-filters";
import { UserForm, type UserFormValues } from "@/components/users/user-form";
import { UsersTable } from "@/components/users/users-table";
import { useDebounce } from "@/hooks/use-debounce";
import {
    createUser,
    deleteUser,
    fetchUsers,
    updateUser,
} from "@/lib/api/users";
import type { UserRole, UserSummary } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";

//TODO: i18n

export function UsersView() {
    const { t } = useI18n();
    const [page, setPage] = useState(1);
    const limit = 10;
    const [search, setSearch] = useState("");
    const [role, setRole] = useState<"ALL" | UserRole>("ALL");
    const debouncedSearch = useDebounce(search, 400);

    const [isCreateOpen, setCreateOpen] = useState(false);
    const [isEditOpen, setEditOpen] = useState(false);
    const [isDeleteOpen, setDeleteOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);

    const queryClient = useQueryClient();

    const { data, isLoading, isFetching } = useQuery({
        queryKey: ["users", { page, limit, search: debouncedSearch }],
        queryFn: () => fetchUsers({ page, limit, search: debouncedSearch }),
    });

    const users = useMemo(() => {
        const list = data?.data ?? [];
        if (role === "ALL") return list;
        return list.filter((user) => user.role === role);
    }, [data, role]);

    const pagination = data?.pagination ?? {
        page,
        limit,
        total: users.length,
        totalPages: Math.max(1, Math.ceil(users.length / limit)),
    };

    const createMutation = useMutation({
        mutationFn: (values: UserFormValues) =>
            createUser({
                name: values.name,
                email: values.email,
                role: values.role,
                password: values.password ?? "",
            }),
        onSuccess: () => {
            toast.success(
                t("users_ui.toasts.created", {
                    defaultValue: "Utilisateur créé avec succès",
                })
            );
            queryClient.invalidateQueries({ queryKey: ["users"] });
            setCreateOpen(false);
            setPage(1);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("users_ui.toasts.create_failed", {
                          defaultValue: "Impossible de créer l'utilisateur",
                      });
            toast.error(message);
        },
    });

    const updateMutation = useMutation({
        mutationFn: (values: UserFormValues & { id: string }) =>
            updateUser(values.id, {
                name: values.name,
                email: values.email,
                role: values.role,
                password: values.password || undefined,
            }),
        onSuccess: () => {
            toast.success(
                t("users_ui.toasts.updated", {
                    defaultValue: "Utilisateur mis à jour",
                })
            );
            queryClient.invalidateQueries({ queryKey: ["users"] });
            setEditOpen(false);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("users_ui.toasts.update_failed", {
                          defaultValue:
                              "Impossible de mettre à jour l'utilisateur",
                      });
            toast.error(message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteUser(id),
        onSuccess: () => {
            toast.success(
                t("users_ui.toasts.deleted", {
                    defaultValue: "Utilisateur supprimé",
                })
            );
            queryClient.invalidateQueries({ queryKey: ["users"] });
            setDeleteOpen(false);
            if (pagination.page > 1 && users.length === 1) {
                setPage((prev) => Math.max(1, prev - 1));
            }
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("users_ui.toasts.delete_failed", {
                          defaultValue: "Impossible de supprimer l'utilisateur",
                      });
            toast.error(message);
        },
    });

    const handleCreate = (values: UserFormValues) => {
        createMutation.mutate(values);
    };

    const handleEdit = (values: UserFormValues) => {
        if (!selectedUser) return;
        updateMutation.mutate({ ...values, id: selectedUser.id });
    };

    const handleDelete = () => {
        if (!selectedUser) return;
        deleteMutation.mutate(selectedUser.id);
    };

    return (
        <div className="space-y-6">
            {isFetching ? (
                <div className="text-xs text-muted-foreground">
                    {t("users_ui.refreshing", {
                        defaultValue: "Actualisation des utilisateurs...",
                    })}
                </div>
            ) : null}

            <UserFilters
                search={search}
                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                role={role}
                onRoleChange={setRole}
                onCreate={() => {
                    setSelectedUser(null);
                    setCreateOpen(true);
                }}
            />

            <UsersTable
                users={users}
                isLoading={isLoading}
                pagination={pagination}
                page={page}
                onPageChange={setPage}
                onEdit={(user) => {
                    setSelectedUser(user);
                    setEditOpen(true);
                }}
                onDelete={(user) => {
                    setSelectedUser(user);
                    setDeleteOpen(true);
                }}
            />

            <Dialog open={isCreateOpen} onOpenChange={setCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t("users_ui.dialogs.create_title", {
                                defaultValue: "Nouvel utilisateur",
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t("users_ui.dialogs.create_desc", {
                                defaultValue:
                                    "Renseignez les informations de l'utilisateur. Un mot de passe temporaire peut être envoyé par e-mail.",
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <UserForm
                        mode="create"
                        onSubmit={handleCreate}
                        isSubmitting={createMutation.isPending}
                        submitLabel={t("users_ui.form.submit_create", {
                            defaultValue: "Créer",
                        })}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t("users_ui.dialogs.edit_title", {
                                defaultValue: "Modifier l'utilisateur",
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t("users_ui.dialogs.edit_desc", {
                                defaultValue:
                                    "Mettez à jour les informations du profil. Laissez le mot de passe vide pour le conserver.",
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <UserForm
                        mode="edit"
                        defaultValues={selectedUser ?? undefined}
                        onSubmit={handleEdit}
                        isSubmitting={updateMutation.isPending}
                        submitLabel={t("users_ui.form.submit_save", {
                            defaultValue: "Enregistrer",
                        })}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t("users_ui.dialogs.delete_title", {
                                defaultValue: "Supprimer cet utilisateur ?",
                            })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("users_ui.dialogs.delete_desc", {
                                defaultValue:
                                    "Cette action est définitive. L'utilisateur sera supprimé ainsi que ses statistiques associées.",
                            })}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t("common.actions.cancel", {
                                defaultValue: "Annuler",
                            })}
                        </AlertDialogCancel>
                        <AlertDialogAction asChild>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending
                                    ? t("users_ui.deleting", {
                                          defaultValue: "Suppression...",
                                      })
                                    : t("users_ui.table.delete", {
                                          defaultValue: "Supprimer",
                                      })}
                            </Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
