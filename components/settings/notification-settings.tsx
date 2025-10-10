"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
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
import { useState } from "react";
import { toast } from "sonner";

interface NotificationSettings {
    // Email notifications
    securityAlerts: boolean;
    billingNotifications: boolean;
    productUpdates: boolean;
    weeklyReport: boolean;

    // In-app notifications
    desktopNotifications: boolean;
    soundAlerts: boolean;

    // Preferences
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
}

export function NotificationSettingsCard() {
    const { t } = useI18n();
    const [isSaving, setIsSaving] = useState(false);
    const [settings, setSettings] = useState<NotificationSettings>({
        // Email notifications
        securityAlerts: true,
        billingNotifications: true,
        productUpdates: false,
        weeklyReport: true,

        // In-app notifications
        desktopNotifications: true,
        soundAlerts: false,

        // Preferences
        quietHoursEnabled: false,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
    });

    const updateSetting = (
        key: keyof NotificationSettings,
        value: boolean | string
    ) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);

        // Simuler une sauvegarde
        setTimeout(() => {
            setIsSaving(false);
            toast.success(
                t("settings.notifications.saved", {
                    defaultValue: "Paramètres de notifications sauvegardés",
                })
            );
        }, 1000);
    };

    return (
        <div className="space-y-6">
            {/* Email Notifications */}
            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.notifications.email.title", {
                            defaultValue: "Notifications par email",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.notifications.email.subtitle", {
                            defaultValue:
                                "Configurez les notifications envoyées à votre adresse email.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t("settings.notifications.email.security", {
                                    defaultValue: "Alertes de sécurité",
                                })}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.email.security_desc",
                                    {
                                        defaultValue:
                                            "Connexions suspectes, changements de mot de passe",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.securityAlerts}
                            onCheckedChange={(checked) =>
                                updateSetting("securityAlerts", checked)
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t("settings.notifications.email.billing", {
                                    defaultValue: "Facturation",
                                })}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.email.billing_desc",
                                    {
                                        defaultValue:
                                            "Factures, paiements, rappels",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.billingNotifications}
                            onCheckedChange={(checked) =>
                                updateSetting("billingNotifications", checked)
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t(
                                    "settings.notifications.email.product_updates",
                                    {
                                        defaultValue: "Mises à jour produit",
                                    }
                                )}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.email.product_updates_desc",
                                    {
                                        defaultValue:
                                            "Nouvelles fonctionnalités et améliorations",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.productUpdates}
                            onCheckedChange={(checked) =>
                                updateSetting("productUpdates", checked)
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t(
                                    "settings.notifications.email.weekly_report",
                                    {
                                        defaultValue: "Rapport hebdomadaire",
                                    }
                                )}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.email.weekly_report_desc",
                                    {
                                        defaultValue:
                                            "Statistiques et activités importantes de la semaine",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.weeklyReport}
                            onCheckedChange={(checked) =>
                                updateSetting("weeklyReport", checked)
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Desktop Notifications */}
            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.notifications.desktop.title", {
                            defaultValue: "Notifications bureau",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.notifications.desktop.subtitle", {
                            defaultValue:
                                "Configurez les notifications affichées sur votre bureau.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t("settings.notifications.desktop.enable", {
                                    defaultValue:
                                        "Activer les notifications bureau",
                                })}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.desktop.enable_desc",
                                    {
                                        defaultValue:
                                            "Affichez les notifications directement sur votre bureau",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.desktopNotifications}
                            onCheckedChange={(checked) =>
                                updateSetting("desktopNotifications", checked)
                            }
                        />
                    </div>

                    {settings.desktopNotifications && (
                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">
                                    {t("settings.notifications.desktop.sound", {
                                        defaultValue: "Alertes sonores",
                                    })}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "settings.notifications.desktop.sound_desc",
                                        {
                                            defaultValue:
                                                "Jouez un son lors des notifications importantes",
                                        }
                                    )}
                                </p>
                            </div>
                            <Switch
                                checked={settings.soundAlerts}
                                onCheckedChange={(checked) =>
                                    updateSetting("soundAlerts", checked)
                                }
                            />
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Quiet Hours */}
            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.notifications.quiet_hours.title", {
                            defaultValue: "Heures de repos",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.notifications.quiet_hours.subtitle", {
                            defaultValue:
                                "Définissez les périodes pendant lesquelles vous ne souhaitez pas recevoir de notifications.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">
                                {t(
                                    "settings.notifications.quiet_hours.enable",
                                    {
                                        defaultValue:
                                            "Activer les heures de repos",
                                    }
                                )}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    "settings.notifications.quiet_hours.enable_desc",
                                    {
                                        defaultValue:
                                            "Suspendez les notifications pendant les heures définies",
                                    }
                                )}
                            </p>
                        </div>
                        <Switch
                            checked={settings.quietHoursEnabled}
                            onCheckedChange={(checked) =>
                                updateSetting("quietHoursEnabled", checked)
                            }
                        />
                    </div>

                    {settings.quietHoursEnabled && (
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>
                                    {t(
                                        "settings.notifications.quiet_hours.start",
                                        {
                                            defaultValue: "Début",
                                        }
                                    )}
                                </Label>
                                <Select
                                    value={settings.quietHoursStart}
                                    onValueChange={(value) =>
                                        updateSetting("quietHoursStart", value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="20:00">
                                            20:00
                                        </SelectItem>
                                        <SelectItem value="21:00">
                                            21:00
                                        </SelectItem>
                                        <SelectItem value="22:00">
                                            22:00
                                        </SelectItem>
                                        <SelectItem value="23:00">
                                            23:00
                                        </SelectItem>
                                        <SelectItem value="00:00">
                                            00:00
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>
                                    {t(
                                        "settings.notifications.quiet_hours.end",
                                        {
                                            defaultValue: "Fin",
                                        }
                                    )}
                                </Label>
                                <Select
                                    value={settings.quietHoursEnd}
                                    onValueChange={(value) =>
                                        updateSetting("quietHoursEnd", value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="06:00">
                                            06:00
                                        </SelectItem>
                                        <SelectItem value="07:00">
                                            07:00
                                        </SelectItem>
                                        <SelectItem value="08:00">
                                            08:00
                                        </SelectItem>
                                        <SelectItem value="09:00">
                                            09:00
                                        </SelectItem>
                                        <SelectItem value="10:00">
                                            10:00
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.notifications.recent.title", {
                            defaultValue: "Activité récente",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.notifications.recent.subtitle", {
                            defaultValue: "Vos notifications récentes.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                            <div className="flex h-2 w-2 rounded-full bg-blue-500" />
                            <div className="flex-1">
                                <p className="text-sm font-medium">
                                    Nouvelle mise à jour disponible
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Version 2.4.0 • Il y a 2 heures
                                </p>
                            </div>
                            <Badge variant="secondary">Produit</Badge>
                        </div>

                        <div className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                            <div className="flex h-2 w-2 rounded-full bg-green-500" />
                            <div className="flex-1">
                                <p className="text-sm font-medium">
                                    Facture payée
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Facture #INV-2024-0010 • Il y a 1 jour
                                </p>
                            </div>
                            <Badge variant="secondary">Facturation</Badge>
                        </div>

                        <div className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                            <div className="flex h-2 w-2 rounded-full bg-yellow-500" />
                            <div className="flex-1">
                                <p className="text-sm font-medium">
                                    Nouvelle connexion
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Windows PC - Chrome • Il y a 3 jours
                                </p>
                            </div>
                            <Badge variant="secondary">Sécurité</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving
                        ? t("settings.notifications.saving", {
                              defaultValue: "Sauvegarde...",
                          })
                        : t("settings.notifications.save", {
                              defaultValue: "Sauvegarder les modifications",
                          })}
                </Button>
            </div>
        </div>
    );
}
