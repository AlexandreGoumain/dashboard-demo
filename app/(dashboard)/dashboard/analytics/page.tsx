import { AnalyticsView } from "@/components/dashboard/analytics-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Analytics | Dashboard Demo",
};

export default function AnalyticsPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Analytics
                </h1>
                <p className="text-muted-foreground">
                    Visualisez 24 mois d&apos;evolution des ventes, la
                    repartition des categories et les meilleures performances.
                </p>
            </div>
            <AnalyticsView />
        </div>
    );
}
