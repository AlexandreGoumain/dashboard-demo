import { GeneralSettingsCard } from "@/components/settings/general-settings";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Paramètres généraux | Dashboard Demo",
};

export default async function GeneralSettingsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "settings.general.title", {
                        defaultValue: "Paramètres généraux",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "settings.general.subtitle", {
                        defaultValue:
                            "Configurez les paramètres généraux de votre application.",
                    })}
                </p>
            </div>
            <div className="grid gap-6">
                <GeneralSettingsCard />
            </div>
        </div>
    );
}
