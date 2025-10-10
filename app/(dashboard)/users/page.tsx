import { UsersView } from "@/components/users/users-view";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Utilisateurs | Dashboard Demo",
};

export default async function UsersPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.users.title", {
                        defaultValue: "Utilisateurs",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.users.subtitle", {
                        defaultValue:
                            "Gérez vos utilisateurs, leurs rôles et leurs performances",
                    })}
                </p>
            </div>
            <UsersView />
        </div>
    );
}
