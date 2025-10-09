import {
    BarChart3,
    Settings,
    ShoppingBag,
    Users,
} from "lucide-react";
import type { Permission, Role } from "./types";

// Toutes les permissions disponibles
export const allPermissions: Permission[] = [
    // Utilisateurs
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
    // Produits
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
    // Analytics
    {
        id: "7",
        name: "analytics.read",
        description: "Voir les analytics",
        category: "Analytics",
        icon: BarChart3,
    },
    // Paramètres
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

// Rôles mockés pour la démo
export const mockRoles: Role[] = [
    {
        id: "1",
        name: "Admin",
        description: "Accès complet à toutes les fonctionnalités de la plateforme",
        permissions: allPermissions,
        userCount: 2,
        createdAt: "2024-01-01T00:00:00Z",
    },
    {
        id: "2",
        name: "Manager",
        description: "Gestion des produits, utilisateurs et accès aux analytics",
        permissions: allPermissions.filter((p) =>
            [
                "users.read",
                "products.read",
                "products.write",
                "analytics.read",
            ].includes(p.name)
        ),
        userCount: 5,
        createdAt: "2024-01-15T00:00:00Z",
    },
    {
        id: "3",
        name: "Utilisateur",
        description: "Accès limité en lecture seule aux fonctionnalités de base",
        permissions: allPermissions.filter((p) =>
            ["users.read", "products.read"].includes(p.name)
        ),
        userCount: 23,
        createdAt: "2024-01-20T00:00:00Z",
    },
];

// Utilitaire pour obtenir une catégorie à partir d'un nom de permission
export function getCategoryKeyFromName(name: string): string {
    if (name.startsWith("users.")) return "users";
    if (name.startsWith("products.")) return "products";
    if (name.startsWith("analytics.")) return "analytics";
    if (name.startsWith("settings.")) return "settings";
    return "other";
}

// Utilitaire pour grouper les permissions par catégorie
export function groupPermissionsByCategory(
    permissions: Permission[]
): Record<string, Permission[]> {
    return permissions.reduce(
        (acc, permission) => {
            if (!acc[permission.category]) {
                acc[permission.category] = [];
            }
            acc[permission.category].push(permission);
            return acc;
        },
        {} as Record<string, Permission[]>
    );
}
