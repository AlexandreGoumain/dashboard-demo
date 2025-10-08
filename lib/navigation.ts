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
}

//TODO: i18n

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
        children: [
            {
                title: "Liste des utilisateurs",
                href: "/users/list",
                icon: Users,
            },
            {
                title: "Rôles et permissions",
                href: "/users/roles",
                icon: Settings,
            },
            {
                title: "Activité récente",
                href: "/users/activity",
                icon: BarChart3,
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
                title: "Catégories",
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
        title: "Paramètres",
        href: "/settings",
        icon: Settings,
        children: [
            {
                title: "Général",
                href: "/settings/general",
                icon: Settings,
            },
            {
                title: "Sécurité",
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
