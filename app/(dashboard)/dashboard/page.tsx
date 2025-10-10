import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Vue d'ensemble | Dashboard Demo",
};

export default async function DashboardPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.dashboard.title", {
                        defaultValue: "Tableau de bord",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.dashboard.subtitle", {
                        defaultValue:
                            "Aperçu global des performances de votre activité",
                    })}
                </p>
            </div>
            <DashboardOverview />
        </div>
    );
}
