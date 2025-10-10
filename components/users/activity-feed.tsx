"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonGroupItem, ButtonGroupRoot } from "@/components/ui/button-group";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchRecentActivity } from "@/lib/api/analytics";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
    FileText,
    Filter,
    LogIn,
    Search,
    Settings,
    ShoppingCart,
    Users,
} from "lucide-react";
import { useState } from "react";

interface ActivityItem {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    userAvatar?: string;
    action: string;
    entity: string;
    entityName: string;
    description: string;
    timestamp: string;
    ipAddress: string;
    userAgent?: string;
    category: "user" | "product" | "order" | "setting" | "auth";
}

const getCategoryIcon = (category: ActivityItem["category"]) => {
    switch (category) {
        case "user":
            return Users;
        case "product":
            return ShoppingCart;
        case "order":
            return FileText;
        case "setting":
            return Settings;
        case "auth":
            return LogIn;
        default:
            return FileText;
    }
};

const getCategoryColor = (category: ActivityItem["category"]) => {
    switch (category) {
        case "user":
            return "bg-blue-100 text-blue-800 border-blue-200";
        case "product":
            return "bg-green-100 text-green-800 border-green-200";
        case "order":
            return "bg-purple-100 text-purple-800 border-purple-200";
        case "setting":
            return "bg-orange-100 text-orange-800 border-orange-200";
        case "auth":
            return "bg-gray-100 text-gray-800 border-gray-200";
        default:
            return "bg-gray-100 text-gray-800 border-gray-200";
    }
};

const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor(
        (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) {
        const diffInMinutes = Math.floor(
            (now.getTime() - date.getTime()) / (1000 * 60)
        );
        return `Il y a ${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""}`;
    } else if (diffInHours < 24) {
        return `Il y a ${diffInHours} heure${diffInHours > 1 ? "s" : ""}`;
    } else {
        const diffInDays = Math.floor(diffInHours / 24);
        return `Il y a ${diffInDays} jour${diffInDays > 1 ? "s" : ""}`;
    }
};

const formatFullDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
};

export function ActivityFeed() {
    const { t } = useI18n();
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState<string>("all");
    const [timeRange, setTimeRange] = useState<string>("24h");

    const { data: activities = [], isLoading } = useQuery({
        queryKey: ["activities", { search, category, timeRange }],
        queryFn: async () => {
            const data = await fetchRecentActivity(50);
            const items: ActivityItem[] = [];

            for (const u of data.recentUsers ?? []) {
                items.push({
                    id: `user-${u.id}`,
                    userId: u.id,
                    userName: u.name ?? "Utilisateur",
                    userEmail: u.email,
                    userAvatar: undefined,
                    action: "a créé un compte",
                    entity: "utilisateur",
                    entityName: u.name ?? "",
                    description: "Nouvel utilisateur enregistré",
                    timestamp: u.createdAt,
                    ipAddress: "",
                    category: "user",
                });
            }

            for (const p of data.recentProducts ?? []) {
                items.push({
                    id: `product-${p.id}`,
                    userId: "",
                    userName: p.createdBy?.name ?? "Système",
                    userEmail: "",
                    userAvatar: undefined,
                    action: "a créé un produit",
                    entity: "produit",
                    entityName: p.name,
                    description: "Produit ajouté au catalogue",
                    timestamp: p.createdAt,
                    ipAddress: "",
                    category: "product",
                });
            }

            for (const s of data.recentSales ?? []) {
                items.push({
                    id: `sale-${s.id}`,
                    userId: "",
                    userName: "Système",
                    userEmail: "",
                    userAvatar: undefined,
                    action: "vente enregistrée",
                    entity: "commande",
                    entityName: s.product?.name ?? s.id,
                    description: `Quantité: ${s.quantity}, Total: ${s.totalPrice}`,
                    timestamp: s.saleDate,
                    ipAddress: "",
                    category: "order",
                });
            }

            // Filters
            let filtered = items;
            if (search) {
                const q = search.toLowerCase();
                filtered = filtered.filter(
                    (a) =>
                        (a.userName || "").toLowerCase().includes(q) ||
                        (a.userEmail || "").toLowerCase().includes(q) ||
                        (a.description || "").toLowerCase().includes(q) ||
                        (a.entityName || "").toLowerCase().includes(q)
                );
            }
            if (category !== "all") {
                filtered = filtered.filter((a) => a.category === category);
            }
            const now = new Date();
            filtered = filtered.filter((a) => {
                const d = new Date(a.timestamp);
                const diffInHours =
                    (now.getTime() - d.getTime()) / (1000 * 60 * 60);
                switch (timeRange) {
                    case "1h":
                        return diffInHours <= 1;
                    case "24h":
                        return diffInHours <= 24;
                    case "7d":
                        return diffInHours <= 168;
                    case "30d":
                        return diffInHours <= 720;
                    default:
                        return true;
                }
            });

            return filtered.sort(
                (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime()
            );
        },
        staleTime: 60_000,
    });

    const getActivityStats = () => {
        const stats = activities.reduce((acc, activity) => {
            acc[activity.category] = (acc[activity.category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            total: activities.length,
            user: stats.user || 0,
            product: stats.product || 0,
            order: stats.order || 0,
            setting: stats.setting || 0,
            auth: stats.auth || 0,
        };
    };

    const stats = getActivityStats();

    return (
        <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground">
                            Activités enregistrées
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Utilisateurs
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.user}</div>
                        <p className="text-xs text-muted-foreground">
                            Actions utilisateurs
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Produits
                        </CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.product}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Modifications produits
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Commandes
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.order}</div>
                        <p className="text-xs text-muted-foreground">
                            Actions commandes
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Auth
                        </CardTitle>
                        <LogIn className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.auth}</div>
                        <p className="text-xs text-muted-foreground">
                            Connexions/Déconnexions
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filtres */}
            <Card>
                <CardHeader>
                    <CardTitle>Filtres</CardTitle>
                    <CardDescription>
                        Affinez l&apos;affichage des activités
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Rechercher..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <ButtonGroupRoot>
                            <ButtonGroupItem
                                active={category === "all"}
                                onClick={() => setCategory("all")}
                            >
                                <Filter className="mr-2 h-4 w-4" />
                                Tout
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={category === "user"}
                                onClick={() => setCategory("user")}
                            >
                                <Users className="mr-2 h-4 w-4" />
                                Users
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={category === "product"}
                                onClick={() => setCategory("product")}
                            >
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Produits
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={category === "order"}
                                onClick={() => setCategory("order")}
                            >
                                <FileText className="mr-2 h-4 w-4" />
                                Commandes
                            </ButtonGroupItem>
                        </ButtonGroupRoot>
                        <ButtonGroupRoot>
                            <ButtonGroupItem
                                active={timeRange === "1h"}
                                onClick={() => setTimeRange("1h")}
                            >
                                1h
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={timeRange === "24h"}
                                onClick={() => setTimeRange("24h")}
                            >
                                24h
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={timeRange === "7d"}
                                onClick={() => setTimeRange("7d")}
                            >
                                7j
                            </ButtonGroupItem>
                            <ButtonGroupItem
                                active={timeRange === "30d"}
                                onClick={() => setTimeRange("30d")}
                            >
                                30j
                            </ButtonGroupItem>
                        </ButtonGroupRoot>
                    </div>
                </CardContent>
            </Card>

            {/* Fil d'activité */}
            <Card>
                <CardHeader>
                    <CardTitle>Activité récente</CardTitle>
                    <CardDescription>
                        {activities.length} activité
                        {activities.length > 1 ? "s" : ""} trouvée
                        {activities.length > 1 ? "s" : ""}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="text-sm text-muted-foreground">
                                Chargement...
                            </div>
                        </div>
                    ) : activities.length === 0 ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="text-sm text-muted-foreground">
                                Aucune activité trouvée
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {activities.map((activity) => {
                                const Icon = getCategoryIcon(activity.category);
                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex-shrink-0">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage
                                                    src={activity.userAvatar}
                                                />
                                                <AvatarFallback>
                                                    {activity.userName
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")
                                                        .toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <p className="font-medium text-sm">
                                                    {activity.userName}
                                                </p>
                                                <span className="text-sm text-muted-foreground">
                                                    {activity.action}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        "text-xs",
                                                        getCategoryColor(
                                                            activity.category
                                                        )
                                                    )}
                                                >
                                                    <Icon className="mr-1 h-3 w-3" />
                                                    {activity.entity}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                {activity.description}
                                            </p>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span
                                                    title={formatFullDate(
                                                        activity.timestamp
                                                    )}
                                                >
                                                    {formatDate(
                                                        activity.timestamp
                                                    )}
                                                </span>
                                                <span>
                                                    IP: {activity.ipAddress}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
