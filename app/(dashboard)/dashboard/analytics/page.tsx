import { AnalyticsView } from "@/components/dashboard/analytics-view";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Analytics | Dashboard Demo",
};

export default async function AnalyticsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "common.analytics.title", {
                        defaultValue: "Analytics",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "common.analytics.subtitle", {
                        defaultValue:
                            "Visualisez 24 mois d'évolution des ventes, la répartition des catégories et les meilleures performances.",
                    })}
                </p>
            </div>
            <AnalyticsView />
        </div>
    );
}
