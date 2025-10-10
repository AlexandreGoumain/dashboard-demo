import { UserList } from "@/components/users/user-list";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Liste des utilisateurs | Dashboard Demo",
};

export default async function UserListPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.users.list.title", {
                        defaultValue: "Liste des utilisateurs",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.users.list.subtitle", {
                        defaultValue:
                            "Consultez et gérez tous les utilisateurs de la plateforme",
                    })}
                </p>
            </div>
            <UserList />
        </div>
    );
}
