"use client";

import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentActivityWidget } from "@/components/dashboard/recent-activity";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TopProducts } from "@/components/dashboard/top-products";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent } from "@/components/ui/card";
import {
    fetchCategoryData,
    fetchDashboardStats,
    fetchRecentActivity,
    fetchSalesData,
    fetchTopProducts,
} from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

export function DashboardOverview() {
    const { t } = useI18n();
    const {
        data: stats,
        isLoading: statsLoading,
        isFetching: statsFetching,
    } = useQuery({
        queryKey: ["analytics", "stats"],
        queryFn: fetchDashboardStats,
        staleTime: 1000 * 60 * 5,
    });

    const {
        data: salesData = [],
        isLoading: salesLoading,
        isFetching: salesFetching,
    } = useQuery({
        queryKey: ["analytics", "sales"],
        queryFn: () => fetchSalesData(12),
        staleTime: 1000 * 60 * 10,
    });

    const {
        data: categoryData = [],
        isLoading: categoryLoading,
        isFetching: categoryFetching,
    } = useQuery({
        queryKey: ["analytics", "categories"],
        queryFn: fetchCategoryData,
        staleTime: 1000 * 60 * 10,
    });

    const {
        data: topProducts = [],
        isLoading: topProductsLoading,
        isFetching: topProductsFetching,
    } = useQuery({
        queryKey: ["analytics", "top-products"],
        queryFn: () => fetchTopProducts(6),
        staleTime: 1000 * 60 * 10,
    });

    const {
        data: recentActivity,
        isLoading: activityLoading,
        isFetching: activityFetching,
    } = useQuery({
        queryKey: ["analytics", "activity"],
        queryFn: () => fetchRecentActivity(5),
        staleTime: 1000 * 60 * 2,
    });

    const isRefreshing =
        statsFetching ||
        salesFetching ||
        categoryFetching ||
        topProductsFetching ||
        activityFetching;

    const loaderOverlay = useMemo(
        () =>
            isRefreshing ? (
                <div className="fixed right-6 top-20 z-30 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow-lg">
                    {t("common.dashboard.refreshing", {
                        defaultValue: "Mise à jour en temps réel...",
                    })}
                </div>
            ) : null,
        [isRefreshing, t]
    );

    return (
        <div className="space-y-6">
            {loaderOverlay}

            <StatsCards stats={stats ?? null} isLoading={statsLoading} />

            <div className="grid gap-4 lg:grid-cols-7">
                <div className="lg:col-span-4">
                    <SalesChart data={salesData} isLoading={salesLoading} />
                </div>
                <div className="lg:col-span-3">
                    <CategoryChart
                        data={categoryData}
                        isLoading={categoryLoading}
                    />
                </div>
            </div>

            <RecentActivityWidget
                data={recentActivity ?? null}
                isLoading={activityLoading}
            />

            <div className="grid gap-4 lg:grid-cols-3">
                <TopProducts
                    data={topProducts}
                    isLoading={topProductsLoading}
                />
                <Card className="border-border/60 lg:col-span-2">
                    <CardContent className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
                        <p>
                            {t("common.dashboard.integrations_hint1", {
                                defaultValue:
                                    "Les intégrations personnalisées (Zapier, Slack, webhook) seront affichées ici.",
                            })}
                        </p>
                        <p className="mt-2">
                            {t("common.dashboard.integrations_hint2", {
                                defaultValue:
                                    "Ajoutez vos propres modules pour enrichir le dashboard.",
                            })}
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
