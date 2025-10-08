import { ActivityFeed } from "@/components/users/activity-feed";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Activité récente | Dashboard Demo",
};

export default function ActivityPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Activité récente
                </h1>
                <p className="text-base text-muted-foreground">
                    Suivez les dernières activités des utilisateurs sur la
                    plateforme
                </p>
            </div>
            <ActivityFeed />
        </div>
    );
}
