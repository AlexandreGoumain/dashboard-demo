import { BillingSettingsCard } from "@/components/settings/billing-settings";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Paramètres de facturation | Dashboard Demo",
};

export default async function BillingSettingsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "settings.billing.title", {
                        defaultValue: "Paramètres de facturation",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "settings.billing.subtitle", {
                        defaultValue:
                            "Gérez votre abonnement, vos méthodes de paiement et vos factures.",
                    })}
                </p>
            </div>
            <div className="grid gap-6">
                <BillingSettingsCard />
            </div>
        </div>
    );
}
