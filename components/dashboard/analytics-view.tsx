"use client";

//TODO: i18n

import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentActivityWidget } from "@/components/dashboard/recent-activity";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { TopProducts } from "@/components/dashboard/top-products";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    fetchCategoryData,
    fetchRecentActivity,
    fetchSalesData,
    fetchTopProducts,
} from "@/lib/api/analytics";
import { useQuery } from "@tanstack/react-query";

export function AnalyticsView() {
    const { data: salesData = [], isLoading: salesLoading } = useQuery({
        queryKey: ["analytics", "sales", { months: 24 }],
        queryFn: () => fetchSalesData(24),
        staleTime: 1000 * 60 * 10,
    });

    const { data: categoryData = [], isLoading: categoryLoading } = useQuery({
        queryKey: ["analytics", "categories", { scope: "detailed" }],
        queryFn: fetchCategoryData,
        staleTime: 1000 * 60 * 10,
    });

    const { data: topProducts = [], isLoading: topProductsLoading } = useQuery({
        queryKey: ["analytics", "top-products", { limit: 10 }],
        queryFn: () => fetchTopProducts(10),
        staleTime: 1000 * 60 * 10,
    });

    const { data: recentActivity, isLoading: activityLoading } = useQuery({
        queryKey: ["analytics", "activity", { limit: 10 }],
        queryFn: () => fetchRecentActivity(10),
        staleTime: 1000 * 60 * 5,
    });

    return (
        <div className="space-y-6">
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

            <TopProducts data={topProducts} isLoading={topProductsLoading} />

            <RecentActivityWidget
                data={recentActivity ?? null}
                isLoading={activityLoading}
            />

            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>Rapports avancés</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                    Exportez vos données ou connectez un outil BI (Metabase,
                    PowerBI, Looker) pour approfondir vos analyses. Les
                    intégrations seront listées ici lorsqu&apos;elles seront
                    activées côté backend.
                </CardContent>
            </Card>
        </div>
    );
}
