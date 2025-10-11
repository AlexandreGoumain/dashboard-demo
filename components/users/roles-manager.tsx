"use client";

import { AccessDenied } from "@/components/state/access-denied";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/components/providers/i18n-provider";
import { RolesManager as RolesManagerInteractive } from "@/components/users/roles/roles-manager-new";

export function RolesManager() {
    const { t } = useI18n();
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex min-h-[200px] items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    if (user?.role !== "ADMIN" && user?.role !== "SUPER") {
        return (
            <AccessDenied
                description={t("users_ui.roles.access_denied", {
                    defaultValue:
                        "Seuls les administrateurs et super administrateurs peuvent consulter la gestion des rôles.",
                })}
            />
        );
    }

    return <RolesManagerInteractive />;
}
