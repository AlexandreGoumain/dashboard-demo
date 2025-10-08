"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

interface PreferencesState {
    language: string;
    weeklyDigest: boolean;
    marketingEmails: boolean;
}

export function PreferencesSettingsCard() {
    const { t, locale, setLocale } = useI18n();
    const [state, setState] = useState<PreferencesState>({
        language: locale ?? "fr",
        weeklyDigest: true,
        marketingEmails: false,
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setState((prev) => ({ ...prev, language: locale }));
    }, [locale]);

    const hasChanges = useMemo(
        () => state.language !== locale,
        [state.language, locale]
    );

    const handleSave = () => {
        setIsSaving(true);
        setLocale(state.language);
        setTimeout(() => {
            setIsSaving(false);
            toast.success(
                t("common.preferences.saved", {
                    defaultValue: "Préférences sauvegardées",
                })
            );
        }, 300);
    };

    return (
        <Card className="border-border/60">
            <CardHeader>
                <CardTitle>
                    {t("common.preferences.title", {
                        defaultValue: "Préférences",
                    })}
                </CardTitle>
                <CardDescription>
                    {t("common.preferences.subtitle", {
                        defaultValue:
                            "Choisissez la langue par défaut et les notifications que vous souhaitez recevoir.",
                    })}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>
                        {t("common.preferences.interface_language", {
                            defaultValue: "Langue de l'interface",
                        })}
                    </Label>
                    <Select
                        value={state.language}
                        onValueChange={(value) =>
                            setState((prev) => ({ ...prev, language: value }))
                        }
                    >
                        <SelectTrigger className="w-56">
                            <SelectValue
                                placeholder={t(
                                    "common.preferences.select_language",
                                    { defaultValue: "Sélectionnez une langue" }
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="fr">
                                {t("common.preferences.lang.fr", {
                                    defaultValue: "Français",
                                })}
                            </SelectItem>
                            <SelectItem value="en">
                                {t("common.preferences.lang.en", {
                                    defaultValue: "English",
                                })}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                    <div>
                        <p className="text-sm font-medium">
                            {t("common.preferences.weekly_digest", {
                                defaultValue: "Digest hebdomadaire",
                            })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {t("common.preferences.weekly_digest_desc", {
                                defaultValue:
                                    "Recevez un résumé des performances chaque lundi matin.",
                            })}
                        </p>
                    </div>
                    <Switch
                        checked={state.weeklyDigest}
                        onCheckedChange={(checked) =>
                            setState((prev) => ({
                                ...prev,
                                weeklyDigest: checked,
                            }))
                        }
                    />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                    <div>
                        <p className="text-sm font-medium">
                            {t("common.preferences.marketing_emails", {
                                defaultValue: "Emails marketing",
                            })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {t("common.preferences.marketing_emails_desc", {
                                defaultValue:
                                    "Restez informé des nouveautés produit et des webinars.",
                            })}
                        </p>
                    </div>
                    <Switch
                        checked={state.marketingEmails}
                        onCheckedChange={(checked) =>
                            setState((prev) => ({
                                ...prev,
                                marketingEmails: checked,
                            }))
                        }
                    />
                </div>

                <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
                    {isSaving
                        ? t("common.preferences.saving", {
                              defaultValue: "Sauvegarde...",
                          })
                        : t("common.preferences.save", {
                              defaultValue: "Sauvegarder",
                          })}
                </Button>
            </CardContent>
        </Card>
    );
}
