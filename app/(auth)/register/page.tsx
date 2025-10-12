"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function RegisterPage() {
    const { t } = useI18n();
    return (
        <Card className="w-sm md:w-lg shadow-xl border-border/60 backdrop-blur">
            <CardHeader className="space-y-2 text-center">
                <CardTitle className="text-2xl font-semibold">
                    {t("common.auth.registration_disabled_title", {
                        defaultValue: "Création de compte désactivée",
                    })}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-center text-sm text-muted-foreground">
                <p>
                    {t("common.auth.registration_disabled_desc", {
                        defaultValue:
                            "La création de comptes est réservée aux administrateurs et super administrateurs. Veuillez contacter votre administrateur.",
                    })}
                </p>
                <div className="flex justify-center">
                    <Link href="/login">
                        <Button variant="default">
                            {t("common.auth.back_to_login", {
                                defaultValue: "Retour à la connexion",
                            })}
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}

