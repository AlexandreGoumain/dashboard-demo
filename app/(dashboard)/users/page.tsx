import { UsersView } from "@/components/users/users-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Utilisateurs | Dashboard Demo",
};

export default function UsersPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Utilisateurs
                </h1>
                <p className="text-base text-muted-foreground">
                    Gérez vos utilisateurs, leurs rôles et leurs performances
                </p>
            </div>
            <UsersView />
        </div>
    );
}
