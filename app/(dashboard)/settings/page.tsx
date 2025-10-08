import { AccountSettingsCard } from "@/components/settings/account-settings";
import { PreferencesSettingsCard } from "@/components/settings/preferences-settings";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Parametres | Dashboard Demo",
};

export default function SettingsPage() {
    const locale = cookies().get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "common.settings.title", {
                        defaultValue: "Paramètres",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "common.settings.subtitle", {
                        defaultValue:
                            "Personnalisez votre profil et vos préférences de communication.",
                    })}
                </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
                <AccountSettingsCard />
                <PreferencesSettingsCard />
            </div>
        </div>
    );
}
