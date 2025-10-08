import { RolesManager } from "@/components/users/roles-manager";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Rôles et permissions | Dashboard Demo",
};

export default function RolesPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Rôles et permissions
                </h1>
                <p className="text-base text-muted-foreground">
                    Gérez les rôles des utilisateurs et leurs permissions sur la
                    plateforme
                </p>
            </div>
            <RolesManager />
        </div>
    );
}
