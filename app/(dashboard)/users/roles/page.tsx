import { RolesManager } from "@/components/users/roles-manager";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Rôles et permissions | Dashboard Demo",
};

export default async function RolesPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.users.roles.title", {
                        defaultValue: "Rôles et permissions",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.users.roles.subtitle", {
                        defaultValue:
                            "Gérez les rôles des utilisateurs et leurs permissions sur la plateforme",
                    })}
                </p>
            </div>
            <RolesManager />
        </div>
    );
}
