"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroupItem, ButtonGroupRoot } from "@/components/ui/button-group";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import {
    BarChart3,
    Edit,
    Eye,
    Plus,
    Settings,
    Shield,
    ShoppingBag,
    Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface Role {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
    userCount: number;
    createdAt: string;
}

interface Permission {
    id: string;
    name: string;
    description: string;
    category: string;
    icon: LucideIcon;
}

// Données mockées pour la démo
const mockRoles: Role[] = [
    {
        id: "1",
        name: "Admin",
        description: "Accès complet à toutes les fonctionnalités",
        permissions: [
            {
                id: "1",
                name: "users.read",
                description: "Voir les utilisateurs",
                category: "Utilisateurs",
                icon: Users,
            },
            {
                id: "2",
                name: "users.write",
                description: "Créer/modifier les utilisateurs",
                category: "Utilisateurs",
                icon: Users,
            },
            {
                id: "3",
                name: "users.delete",
                description: "Supprimer les utilisateurs",
                category: "Utilisateurs",
                icon: Users,
            },
            {
                id: "4",
                name: "products.read",
                description: "Voir les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
            {
                id: "5",
                name: "products.write",
                description: "Créer/modifier les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
            {
                id: "6",
                name: "products.delete",
                description: "Supprimer les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
            {
                id: "7",
                name: "analytics.read",
                description: "Voir les analytics",
                category: "Analytics",
                icon: BarChart3,
            },
            {
                id: "8",
                name: "settings.read",
                description: "Voir les paramètres",
                category: "Paramètres",
                icon: Settings,
            },
            {
                id: "9",
                name: "settings.write",
                description: "Modifier les paramètres",
                category: "Paramètres",
                icon: Settings,
            },
        ],
        userCount: 2,
        createdAt: "2024-01-01T00:00:00Z",
    },
    {
        id: "2",
        name: "Manager",
        description: "Gestion des produits et analytics",
        permissions: [
            {
                id: "1",
                name: "users.read",
                description: "Voir les utilisateurs",
                category: "Utilisateurs",
                icon: Users,
            },
            {
                id: "4",
                name: "products.read",
                description: "Voir les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
            {
                id: "5",
                name: "products.write",
                description: "Créer/modifier les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
            {
                id: "7",
                name: "analytics.read",
                description: "Voir les analytics",
                category: "Analytics",
                icon: BarChart3,
            },
        ],
        userCount: 5,
        createdAt: "2024-01-15T00:00:00Z",
    },
    {
        id: "3",
        name: "Utilisateur",
        description: "Accès limité aux fonctionnalités de base",
        permissions: [
            {
                id: "1",
                name: "users.read",
                description: "Voir les utilisateurs",
                category: "Utilisateurs",
                icon: Users,
            },
            {
                id: "4",
                name: "products.read",
                description: "Voir les produits",
                category: "Produits",
                icon: ShoppingBag,
            },
        ],
        userCount: 23,
        createdAt: "2024-01-20T00:00:00Z",
    },
];

const allPermissions = [
    {
        id: "1",
        name: "users.read",
        description: "Voir les utilisateurs",
        category: "Utilisateurs",
        icon: Users,
    },
    {
        id: "2",
        name: "users.write",
        description: "Créer/modifier les utilisateurs",
        category: "Utilisateurs",
        icon: Users,
    },
    {
        id: "3",
        name: "users.delete",
        description: "Supprimer les utilisateurs",
        category: "Utilisateurs",
        icon: Users,
    },
    {
        id: "4",
        name: "products.read",
        description: "Voir les produits",
        category: "Produits",
        icon: ShoppingBag,
    },
    {
        id: "5",
        name: "products.write",
        description: "Créer/modifier les produits",
        category: "Produits",
        icon: ShoppingBag,
    },
    {
        id: "6",
        name: "products.delete",
        description: "Supprimer les produits",
        category: "Produits",
        icon: ShoppingBag,
    },
    {
        id: "7",
        name: "analytics.read",
        description: "Voir les analytics",
        category: "Analytics",
        icon: BarChart3,
    },
    {
        id: "8",
        name: "settings.read",
        description: "Voir les paramètres",
        category: "Paramètres",
        icon: Settings,
    },
    {
        id: "9",
        name: "settings.write",
        description: "Modifier les paramètres",
        category: "Paramètres",
        icon: Settings,
    },
];

export function RolesManager() {
    const { t, locale } = useI18n();
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [newRoleName, setNewRoleName] = useState("");
    const [newRoleDescription, setNewRoleDescription] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
        []
    );

    const queryClient = useQueryClient();

    const { data: roles = mockRoles, isLoading } = useQuery({
        queryKey: ["roles"],
        queryFn: () => mockRoles,
    });

    const createRoleMutation = useMutation({
        mutationFn: (roleData: {
            name: string;
            description: string;
            permissions: string[];
        }) => {
            // Simulation d'API call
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
        onSuccess: () => {
            toast.success("Rôle créé avec succès");
            queryClient.invalidateQueries({ queryKey: ["roles"] });
            setIsCreateDialogOpen(false);
            setNewRoleName("");
            setNewRoleDescription("");
            setSelectedPermissions([]);
        },
        onError: () => {
            toast.error("Impossible de créer le rôle");
        },
    });

    const updateRoleMutation = useMutation({
        mutationFn: ({
            roleId,
            permissions,
        }: {
            roleId: string;
            permissions: string[];
        }) => {
            // Simulation d'API call
            return new Promise<Role>((resolve) => {
                setTimeout(() => {
                    const role = roles.find((r) => r.id === roleId);
                    if (role) {
                        role.permissions = localizedAllPermissions.filter((p) =>
                            permissions.includes(p.id)
                        );
                        resolve(role);
                    }
                    throw new Error("Rôle non trouvé");
                }, 1000);
            });
        },
        onSuccess: () => {
            toast.success("Permissions mises à jour");
            queryClient.invalidateQueries({ queryKey: ["roles"] });
            setIsEditDialogOpen(false);
            setSelectedPermissions([]);
        },
        onError: () => {
            toast.error("Impossible de mettre à jour les permissions");
        },
    });

    const handleCreateRole = () => {
        if (!newRoleName.trim()) {
            toast.error("Le nom du rôle est requis");
            return;
        }
        createRoleMutation.mutate({
            name: newRoleName,
            description: newRoleDescription,
            permissions: selectedPermissions,
        });
    };

    const handleUpdateRole = () => {
        if (!selectedRole) return;
        updateRoleMutation.mutate({
            roleId: selectedRole.id,
            permissions: selectedPermissions,
        });
    };

    const togglePermission = (permissionId: string) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    function getCategoryKeyFromName(name: string) {
        if (name.startsWith("users.")) return "users";
        if (name.startsWith("products.")) return "products";
        if (name.startsWith("analytics.")) return "analytics";
        if (name.startsWith("settings.")) return "settings";
        return "other";
    }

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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale]);

    const groupedPermissions = localizedAllPermissions.reduce(
        (acc, permission) => {
            if (!acc[permission.category]) {
                acc[permission.category] = [];
            }
            acc[permission.category].push(permission);
            return acc;
        },
        {} as Record<string, typeof localizedAllPermissions>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-semibold">
                        Gestion des rôles
                    </h2>
                    <p className="text-muted-foreground">
                        {roles.length} rôle{roles.length > 1 ? "x" : ""}{" "}
                        configuré{roles.length > 1 ? "s" : ""}
                    </p>
                </div>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau rôle
                </Button>
            </div>

            {/* Actions rapides */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Actions rapides</CardTitle>
                    <CardDescription>
                        Gérez rapidement les rôles et permissions
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 flex-wrap">
                        <ButtonGroupRoot>
                            <ButtonGroupItem
                                onClick={() => {
                                    const adminRole = roles.find(
                                        (r) => r.name === "Admin"
                                    );
                                    if (adminRole) {
                                        setSelectedRole(adminRole);
                                        setSelectedPermissions(
                                            adminRole.permissions.map(
                                                (p) => p.id
                                            )
                                        );
                                        setIsEditDialogOpen(true);
                                    }
                                }}
                            >
                                <Shield className="mr-2 h-4 w-4" />
                                Admin
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                onClick={() => {
                                    const managerRole = roles.find(
                                        (r) => r.name === "Manager"
                                    );
                                    if (managerRole) {
                                        setSelectedRole(managerRole);
                                        setSelectedPermissions(
                                            managerRole.permissions.map(
                                                (p) => p.id
                                            )
                                        );
                                        setIsEditDialogOpen(true);
                                    }
                                }}
                            >
                                <Settings className="mr-2 h-4 w-4" />
                                Manager
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                onClick={() => {
                                    const userRole = roles.find(
                                        (r) => r.name === "Utilisateur"
                                    );
                                    if (userRole) {
                                        setSelectedRole(userRole);
                                        setSelectedPermissions(
                                            userRole.permissions.map(
                                                (p) => p.id
                                            )
                                        );
                                        setIsEditDialogOpen(true);
                                    }
                                }}
                            >
                                <Users className="mr-2 h-4 w-4" />
                                Utilisateur
                            </ButtonGroupItem>
                        </ButtonGroupRoot>
                        <ButtonGroupRoot>
                            <ButtonGroupItem
                                onClick={() => {
                                    setSelectedPermissions(
                                        allPermissions.map((p) => p.id)
                                    );
                                    setIsCreateDialogOpen(true);
                                    setNewRoleName("Rôle personnalisé");
                                    setNewRoleDescription(
                                        "Rôle avec toutes les permissions"
                                    );
                                }}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Tout cocher
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                onClick={() => {
                                    setSelectedPermissions([]);
                                    setIsCreateDialogOpen(true);
                                    setNewRoleName("Rôle limité");
                                    setNewRoleDescription(
                                        "Rôle avec permissions minimales"
                                    );
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Tout décocher
                            </ButtonGroupItem>
                        </ButtonGroupRoot>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {roles.map((role) => (
                    <Card
                        key={role.id}
                        className="cursor-pointer transition-all hover:shadow-md"
                    >
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    <CardTitle className="text-lg">
                                        {role.name}
                                    </CardTitle>
                                </div>
                                <Badge
                                    variant={
                                        role.name === "Admin"
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {role.permissions.length} permissions
                                </Badge>
                            </div>
                            <CardDescription>
                                {role.description}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Utilisateurs
                                    </span>
                                    <span className="font-medium">
                                        {role.userCount}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => {
                                            setSelectedRole(role);
                                            setSelectedPermissions(
                                                role.permissions.map(
                                                    (p) => p.id
                                                )
                                            );
                                            setIsEditDialogOpen(true);
                                        }}
                                    >
                                        <Edit className="mr-1 h-3 w-3" />
                                        Modifier
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedRole(role)}
                                    >
                                        <Eye className="mr-1 h-3 w-3" />
                                        Voir
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {selectedRole && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            Permissions du rôle: {selectedRole.name}
                        </CardTitle>
                        <CardDescription>
                            {selectedRole.description}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-6">
                            {Object.entries(groupedPermissions).map(
                                ([category, permissions]) => (
                                    <div key={category} className="space-y-3">
                                        <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                                            {category}
                                        </h3>
                                        <div className="grid gap-2">
                                            {permissions.map((permission) => {
                                                const hasPermission =
                                                    selectedRole.permissions.some(
                                                        (p) =>
                                                            p.id ===
                                                            permission.id
                                                    );
                                                const Icon = permission.icon;
                                                return (
                                                    <div
                                                        key={permission.id}
                                                        className="flex items-center justify-between p-3 rounded-lg border"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Icon className="h-4 w-4 text-muted-foreground" />
                                                            <div>
                                                                <div className="font-medium text-sm">
                                                                    {
                                                                        permission.name
                                                                    }
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {
                                                                        permission.description
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div
                                                            className={`w-2 h-2 rounded-full ${
                                                                hasPermission
                                                                    ? "bg-green-500"
                                                                    : "bg-gray-300"
                                                            }`}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Dialog de création de rôle */}
            <Dialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
            >
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Créer un nouveau rôle</DialogTitle>
                        <DialogDescription>
                            Définissez le nom, la description et les permissions
                            du nouveau rôle.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Nom du rôle</Label>
                                <Input
                                    id="name"
                                    value={newRoleName}
                                    onChange={(e) =>
                                        setNewRoleName(e.target.value)
                                    }
                                    placeholder="Ex: Manager, Modérateur..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={newRoleDescription}
                                    onChange={(e) =>
                                        setNewRoleDescription(e.target.value)
                                    }
                                    placeholder="Décrivez le rôle et ses responsabilités..."
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label>Permissions</Label>
                            <Tabs
                                defaultValue={
                                    Object.keys(groupedPermissions)[0]
                                }
                                className="w-full"
                            >
                                <TabsList className="grid w-full grid-cols-4">
                                    {Object.keys(groupedPermissions).map(
                                        (category) => (
                                            <TabsTrigger
                                                key={category}
                                                value={category}
                                                className="text-xs"
                                            >
                                                {category}
                                            </TabsTrigger>
                                        )
                                    )}
                                </TabsList>
                                {Object.entries(groupedPermissions).map(
                                    ([category, permissions]) => (
                                        <TabsContent
                                            key={category}
                                            value={category}
                                            className="space-y-3"
                                        >
                                            {permissions.map((permission) => {
                                                const isSelected =
                                                    selectedPermissions.includes(
                                                        permission.id
                                                    );
                                                const Icon = permission.icon;
                                                return (
                                                    <div
                                                        key={permission.id}
                                                        className="flex items-center justify-between p-3 rounded-lg border"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Icon className="h-4 w-4 text-muted-foreground" />
                                                            <div>
                                                                <div className="font-medium text-sm">
                                                                    {
                                                                        permission.name
                                                                    }
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {
                                                                        permission.description
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Switch
                                                            checked={isSelected}
                                                            onCheckedChange={() =>
                                                                togglePermission(
                                                                    permission.id
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </TabsContent>
                                    )
                                )}
                            </Tabs>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateDialogOpen(false)}
                        >
                            {t("common.actions.cancel", {
                                defaultValue: "Annuler",
                            })}
                        </Button>
                        <Button
                            onClick={handleCreateRole}
                            disabled={
                                createRoleMutation.isPending ||
                                !newRoleName.trim()
                            }
                        >
                            {createRoleMutation.isPending
                                ? "Création..."
                                : "Créer le rôle"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog de modification de rôle */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Modifier les permissions</DialogTitle>
                        <DialogDescription>
                            Mettez à jour les permissions pour le rôle:{" "}
                            {selectedRole?.name}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <Tabs
                            defaultValue={Object.keys(groupedPermissions)[0]}
                            className="w-full"
                        >
                            <TabsList className="grid w-full grid-cols-4">
                                {Object.keys(groupedPermissions).map(
                                    (category) => (
                                        <TabsTrigger
                                            key={category}
                                            value={category}
                                            className="text-xs"
                                        >
                                            {category}
                                        </TabsTrigger>
                                    )
                                )}
                            </TabsList>
                            {Object.entries(groupedPermissions).map(
                                ([category, permissions]) => (
                                    <TabsContent
                                        key={category}
                                        value={category}
                                        className="space-y-3"
                                    >
                                        {permissions.map((permission) => {
                                            const isSelected =
                                                selectedPermissions.includes(
                                                    permission.id
                                                );
                                            const Icon = permission.icon;
                                            return (
                                                <div
                                                    key={permission.id}
                                                    className="flex items-center justify-between p-3 rounded-lg border"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Icon className="h-4 w-4 text-muted-foreground" />
                                                        <div>
                                                            <div className="font-medium text-sm">
                                                                {
                                                                    permission.name
                                                                }
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {
                                                                    permission.description
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Switch
                                                        checked={isSelected}
                                                        onCheckedChange={() =>
                                                            togglePermission(
                                                                permission.id
                                                            )
                                                        }
                                                    />
                                                </div>
                                            );
                                        })}
                                    </TabsContent>
                                )
                            )}
                        </Tabs>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsEditDialogOpen(false)}
                        >
                            {t("common.actions.cancel", {
                                defaultValue: "Annuler",
                            })}
                        </Button>
                        <Button
                            onClick={handleUpdateRole}
                            disabled={updateRoleMutation.isPending}
                        >
                            {updateRoleMutation.isPending
                                ? "Mise à jour..."
                                : "Mettre à jour"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
