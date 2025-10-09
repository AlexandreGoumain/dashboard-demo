"use client";

import { AnalyticsSection } from "@/components/dashboard/analytics-section";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AnalyticsView() {
    const { t } = useI18n();

    return (
        <div className="space-y-6">
            <AnalyticsSection />

            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>{t("common.analytics.reports.title")}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                    {t("common.analytics.reports.desc")}
                </CardContent>
            </Card>
        </div>
    );
}
