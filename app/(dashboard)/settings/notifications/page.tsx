import { NotificationSettingsCard } from "@/components/settings/notification-settings";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Paramètres de notifications | Dashboard Demo",
};

export default async function NotificationSettingsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "settings.notifications.title", {
                        defaultValue: "Paramètres de notifications",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "settings.notifications.subtitle", {
                        defaultValue:
                            "Configurez comment et quand vous souhaitez recevoir des notifications.",
                    })}
                </p>
            </div>
            <div className="grid gap-6">
                <NotificationSettingsCard />
            </div>
        </div>
    );
}
