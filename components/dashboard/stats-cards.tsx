import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    formatCurrency,
    formatNumber,
    formatPercent,
    trendClass,
} from "@/lib/format";
import type { DashboardStats } from "@/types";
import {
    Euro,
    Package,
    ShoppingBag,
    TrendingDown,
    TrendingUp,
    Users,
} from "lucide-react";

//TODO: i18n

interface StatsCardsProps {
    stats: DashboardStats | null;
    isLoading?: boolean;
}

const metrics = [
    {
        key: "totalUsers" as const,
        label: "Utilisateurs",
        icon: Users,
        growthKey: "userGrowth" as const,
    },
    {
        key: "totalProducts" as const,
        label: "Produits",
        icon: Package,
        growthKey: "productGrowth" as const,
    },
    {
        key: "totalRevenue" as const,
        label: "Revenus",
        icon: Euro,
        growthKey: "revenueGrowth" as const,
        formatter: formatCurrency,
    },
    {
        key: "totalSales" as const,
        label: "Ventes",
        icon: ShoppingBag,
        growthKey: "salesGrowth" as const,
    },
];

export function StatsCards({ stats, isLoading = false }: StatsCardsProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ key, label, icon: Icon, growthKey, formatter }) => {
                const value = stats ? stats[key] : 0;
                const growth = stats ? stats[growthKey] : 0;
                const isPositive = growth >= 0;
                return (
                    <Card
                        key={key}
                        className="group relative overflow-hidden border-border/50 shadow-sm transition-all duration-300 hover:shadow-md"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-3">
                            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                                {label}
                            </CardTitle>
                            <div className="rounded-lg bg-primary/10 p-2 transition-all duration-300 group-hover:bg-primary/20">
                                <Icon className="h-4 w-4 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="relative">
                            <div className="text-3xl font-bold tracking-tight">
                                {isLoading
                                    ? "-"
                                    : formatter
                                    ? formatter(value as number)
                                    : formatNumber(value as number)}
                            </div>
                            <p
                                className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${trendClass(
                                    growth
                                )}`}
                            >
                                {isPositive ? (
                                    <TrendingUp className="h-3.5 w-3.5" />
                                ) : (
                                    <TrendingDown className="h-3.5 w-3.5" />
                                )}
                                <span>
                                    {isLoading
                                        ? "Calcul en cours"
                                        : `${formatPercent(
                                              growth
                                          )} vs. mois dernier`}
                                </span>
                            </p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
