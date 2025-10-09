"use client";

import { AnalyticsSection } from "@/components/dashboard/analytics-section";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent } from "@/components/ui/card";
import { fetchDashboardStats } from "@/lib/api/analytics";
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

    const isRefreshing = statsFetching;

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

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2 col-span-3">
                    <AnalyticsSection />
                </div>
                <Card className="border-border/60 lg:col-span-1">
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
