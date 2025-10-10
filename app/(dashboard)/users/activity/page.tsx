import { ActivityFeed } from "@/components/users/activity-feed";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Activité récente | Dashboard Demo",
};

export default async function ActivityPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.users.activity.title", {
                        defaultValue: "Activité récente",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.users.activity.subtitle", {
                        defaultValue:
                            "Suivez les dernières activités des utilisateurs sur la plateforme",
                    })}
                </p>
            </div>
            <ActivityFeed />
        </div>
    );
}
