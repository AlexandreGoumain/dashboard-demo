import { UserList } from "@/components/users/user-list";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Liste des utilisateurs | Dashboard Demo",
};

export default function UserListPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Liste des utilisateurs
                </h1>
                <p className="text-base text-muted-foreground">
                    Consultez et gérez tous les utilisateurs de la plateforme
                </p>
            </div>
            <UserList />
        </div>
    );
}
