"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Filter, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { allPermissions, getCategoryKeyFromName, mockRoles } from "./data";
import { RoleCard } from "./role-card";
import { RoleDetailDialog } from "./role-detail-dialog";
import { RoleDialog } from "./role-dialog";
import type { Role, RoleFormData } from "./types";
import { useAuth } from "@/hooks/use-auth";

export function RolesManager() {
    const { t } = useI18n();
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const canDeleteRoles = user?.role === "SUPER";

    // États pour les dialogues
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    // États pour les filtres
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");

    // Récupérer les rôles (mockés pour la démo)
    const { data: roles = mockRoles, isLoading } = useQuery({
        queryKey: ["roles"],
        queryFn: () => mockRoles,
    });

    // Localiser les permissions
    const localizedAllPermissions = useMemo(() => {
        return allPermissions.map((p) => ({
            ...p,
            category: t(
                `users_ui.roles.categories.${getCategoryKeyFromName(p.name)}`,
                { defaultValue: p.category }
            ),
            description: t(`users_ui.roles.perms.${p.name}`, {
                defaultValue: p.description,
            }),
        }));
    }, [t]);

    // Mutation pour créer un rôle
    const createRoleMutation = useMutation({
        mutationFn: (roleData: RoleFormData) => {
            return new Promise<Role>((resolve) => {
                setTimeout(() => {
                    const newRole: Role = {
                        id: Date.now().toString(),
                        name: roleData.name,
                        description: roleData.description,
                        permissions: localizedAllPermissions.filter((p) =>
                            roleData.permissions.includes(p.id)
                        ),
                        userCount: 0,
                        createdAt: new Date().toISOString(),
                    };
                    resolve(newRole);
                }, 1000);
            });
        },
        onSuccess: (newRole) => {
            toast.success("Rôle créé avec succès");
            queryClient.setQueryData<Role[]>(["roles"], (prev) => {
                const current = Array.isArray(prev) ? prev : mockRoles;
                return [...current, newRole];
            });
            setIsCreateDialogOpen(false);
        },
        onError: () => {
            toast.error("Impossible de créer le rôle");
        },
    });

    // Mutation pour mettre à jour un rôle
    const updateRoleMutation = useMutation({
        mutationFn: ({
            roleId,
            data,
        }: {
            roleId: string;
            data: RoleFormData;
        }) => {
            return new Promise<Role>((resolve) => {
                setTimeout(() => {
                    const role = roles.find((r) => r.id === roleId);
                    if (role) {
                        const updatedRole = {
                            ...role,
                            name: data.name,
                            description: data.description,
                            permissions: localizedAllPermissions.filter((p) =>
                                data.permissions.includes(p.id)
                            ),
                        };
                        resolve(updatedRole);
                    }
                    throw new Error("Rôle non trouvé");
                }, 1000);
            });
        },
        onSuccess: (updatedRole) => {
            toast.success("Rôle mis à jour avec succès");
            queryClient.setQueryData<Role[]>(["roles"], (prev) => {
                const current = Array.isArray(prev) ? prev : mockRoles;
                return current.map((r) => (r.id === updatedRole.id ? updatedRole : r));
            });
            setIsEditDialogOpen(false);
            setSelectedRole(null);
        },
        onError: () => {
            toast.error("Impossible de mettre à jour le rôle");
        },
    });

    // Mutation pour supprimer un rôle
    const deleteRoleMutation = useMutation({
        mutationFn: (roleId: string) => {
            void roleId; // placeholder until API integration
            return new Promise<void>((resolve) => {
                setTimeout(() => {
                    resolve();
                }, 1000);
            });
        },
        onSuccess: (_data, roleId) => {
            toast.success("Rôle supprimé avec succès");
            queryClient.setQueryData<Role[]>(["roles"], (prev) => {
                const current = Array.isArray(prev) ? prev : mockRoles;
                return current.filter((r) => r.id !== roleId);
            });
        },
        onError: () => {
            toast.error("Impossible de supprimer le rôle");
        },
    });

    // Handlers
    const handleCreateRole = (data: RoleFormData) => {
        createRoleMutation.mutate(data);
    };

    const handleEditRole = (data: RoleFormData) => {
        if (!selectedRole) return;
        updateRoleMutation.mutate({
            roleId: selectedRole.id,
            data,
        });
    };

    const handleDeleteRole = (role: Role) => {
        if (!canDeleteRoles) {
            toast.error("Seuls les super administrateurs peuvent supprimer des rôles");
            return;
        }
        if (role.name.toLowerCase().includes("super")) {
            toast.error("Le rôle Super ne peut pas être supprimé");
            return;
        }
        if (
            confirm(
                `Êtes-vous sûr de vouloir supprimer le rôle "${role.name}" ?`
            )
        ) {
            deleteRoleMutation.mutate(role.id);
        }
    };

    const handleViewRole = (role: Role) => {
        setSelectedRole(role);
        setIsDetailDialogOpen(true);
    };

    const handleEditClick = (role: Role) => {
        setSelectedRole(role);
        setIsEditDialogOpen(true);
    };

    const handleEditFromDetail = (role: Role) => {
        setSelectedRole(role);
        setIsDetailDialogOpen(false);
        setIsEditDialogOpen(true);
    };

    // Filtrer les rôles
    const filteredRoles = useMemo(() => {
        let filtered = roles;

        // Filtre par recherche
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (role) =>
                    role.name.toLowerCase().includes(query) ||
                    role.description.toLowerCase().includes(query) ||
                    role.permissions.some(
                        (p) =>
                            p.name.toLowerCase().includes(query) ||
                            p.description.toLowerCase().includes(query) ||
                            p.category.toLowerCase().includes(query)
                    )
            );
        }

        // Filtre par catégorie
        if (categoryFilter !== "all") {
            filtered = filtered.filter((role) =>
                role.permissions.some((p) => p.category === categoryFilter)
            );
        }

        return filtered;
    }, [roles, searchQuery, categoryFilter]);

    // Obtenir les catégories uniques
    const categories = useMemo(() => {
        const cats = new Set<string>();
        roles.forEach((role) => {
            role.permissions.forEach((p) => {
                cats.add(p.category);
            });
        });
        return Array.from(cats);
    }, [roles]);

    return (
        <div className="space-y-6">
            {/* Header avec recherche et filtres */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 w-full sm:w-auto space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                    {/* Recherche */}
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un rôle..."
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

                    {/* Filtre par catégorie */}
                    <Select
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                    >
                        <SelectTrigger className="w-full sm:w-[200px]">
                            <Filter className="mr-2 h-4 w-4" />
                            <SelectValue placeholder="Catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes les catégories</SelectItem>
                            {categories.map((category) => (
                                <SelectItem key={category} value={category}>
                                    {category}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Bouton créer */}
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau rôle
                </Button>
            </div>

            {/* Statistiques */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                    {filteredRoles.length} rôle{filteredRoles.length > 1 ? "s" : ""}{" "}
                    {searchQuery || categoryFilter !== "all" ? "trouvé" : "au total"}
                    {filteredRoles.length > 1 ? "s" : ""}
                </span>
                {(searchQuery || categoryFilter !== "all") &&
                    filteredRoles.length !== roles.length && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchQuery("");
                                setCategoryFilter("all");
                            }}
                        >
                            <X className="mr-1.5 h-3.5 w-3.5" />
                            Réinitialiser les filtres
                        </Button>
                    )}
            </div>

            {/* Grille de rôles */}
            {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-64 rounded-lg border bg-card animate-pulse"
                        />
                    ))}
                </div>
            ) : filteredRoles.length === 0 ? (
                <div className="border rounded-lg p-12 text-center">
                    <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                        <Search className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                        Aucun rôle trouvé
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6">
                        {searchQuery || categoryFilter !== "all"
                            ? "Essayez de modifier vos critères de recherche"
                            : "Commencez par créer votre premier rôle"}
                    </p>
                    {!searchQuery && categoryFilter === "all" && (
                        <Button onClick={() => setIsCreateDialogOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Créer un rôle
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredRoles.map((role) => (
                        <RoleCard
                            key={role.id}
                            role={role}
                            onView={handleViewRole}
                            onEdit={handleEditClick}
                            onDelete={canDeleteRoles ? handleDeleteRole : undefined}
                        />
                    ))}
                </div>
            )}

            {/* Dialogue de création */}
            <RoleDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                mode="create"
                allPermissions={localizedAllPermissions}
                onSubmit={handleCreateRole}
                isLoading={createRoleMutation.isPending}
            />

            {/* Dialogue d'édition */}
            <RoleDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                mode="edit"
                role={selectedRole}
                allPermissions={localizedAllPermissions}
                onSubmit={handleEditRole}
                isLoading={updateRoleMutation.isPending}
            />

            {/* Dialogue de détails */}
            <RoleDetailDialog
                open={isDetailDialogOpen}
                onOpenChange={setIsDetailDialogOpen}
                role={selectedRole}
                onEdit={handleEditFromDetail}
            />
        </div>
    );
}
