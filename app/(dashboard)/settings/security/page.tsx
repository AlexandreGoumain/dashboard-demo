import { SecuritySettingsCard } from "@/components/settings/security-settings";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Paramètres de sécurité | Dashboard Demo",
};

export default async function SecuritySettingsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "settings.security.title", {
                        defaultValue: "Paramètres de sécurité",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "settings.security.subtitle", {
                        defaultValue:
                            "Gérez les paramètres de sécurité de votre compte et de l'application.",
                    })}
                </p>
            </div>
            <div className="grid gap-6">
                <SecuritySettingsCard />
            </div>
        </div>
    );
}
