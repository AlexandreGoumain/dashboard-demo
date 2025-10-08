import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Vue d'ensemble | Dashboard Demo",
};

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Tableau de bord
                </h1>
                <p className="text-base text-muted-foreground">
                    Aperçu global des performances de votre activité
                </p>
            </div>
            <DashboardOverview />
        </div>
    );
}
