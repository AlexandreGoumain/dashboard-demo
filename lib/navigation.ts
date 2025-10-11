import type { UserRole } from "@/types";
import type { LucideIcon } from "lucide-react";
import {
    BarChart3,
    Book,
    Gauge,
    LifeBuoy,
    Package,
    Settings,
    ShoppingCart,
    Star,
    Tags,
    Users,
} from "lucide-react";

export interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    badge?: string;
    children?: NavItem[];
    roles?: UserRole[];
}

// TODO: i18n

export const mainNav: NavItem[] = [
    {
        title: "Vue d'ensemble",
        href: "/dashboard",
        icon: Gauge,
    },
    {
        title: "Utilisateurs",
        href: "/users",
        icon: Users,
        roles: ["ADMIN"],
        children: [
            {
                title: "Liste des utilisateurs",
                href: "/users/list",
                icon: Users,
                roles: ["ADMIN"],
            },
            {
                title: "Roles et permissions",
                href: "/users/roles",
                icon: Settings,
                roles: ["ADMIN"],
            },
            {
                title: "Activite recente",
                href: "/users/activity",
                icon: BarChart3,
                roles: ["ADMIN"],
            },
        ],
    },
    {
        title: "Boutique",
        href: "/shop",
        icon: ShoppingCart,
        children: [
            {
                title: "Produits",
                href: "/shop/products",
                icon: Package,
            },
            {
                title: "Categories",
                href: "/shop/categories",
                icon: Tags,
            },
            {
                title: "Commandes",
                href: "/shop/orders",
                icon: ShoppingCart,
            },
            {
                title: "Avis clients",
                href: "/shop/reviews",
                icon: Star,
            },
        ],
    },
    {
        title: "Analytics",
        href: "/dashboard/analytics",
        icon: BarChart3,
    },
    {
        title: "Parametres",
        href: "/settings",
        icon: Settings,
        children: [
            {
                title: "General",
                href: "/settings/general",
                icon: Settings,
            },
            {
                title: "Securite",
                href: "/settings/security",
                icon: Users,
            },
            {
                title: "Facturation",
                href: "/settings/billing",
                icon: ShoppingCart,
            },
            {
                title: "Notifications",
                href: "/settings/notifications",
                icon: BarChart3,
            },
        ],
    },
];

export const secondaryNav: NavItem[] = [
    {
        title: "Support",
        href: "/support",
        icon: LifeBuoy,
    },
    {
        title: "Documentation",
        href: "/docs",
        icon: Book,
    },
];

export function filterNavigationByRole(
    items: NavItem[],
    role?: UserRole | null
): NavItem[] {
    const result: NavItem[] = [];
    const isSuper = role === "SUPER";

    for (const item of items) {
        const filteredChildren = item.children
            ? filterNavigationByRole(item.children, role)
            : undefined;

        const hasAccess =
            isSuper ||
            !item.roles ||
            (role !== undefined && role !== null && item.roles.includes(role));

        if (!hasAccess && (!filteredChildren || filteredChildren.length === 0)) {
            continue;
        }

        result.push({
            ...item,
            children: filteredChildren,
        });
    }

    return result;
}
