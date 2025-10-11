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
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const generalSettingsSchema = z.object({
    siteName: z
        .string()
        .min(2, "Le nom du site doit contenir au moins 2 caractères"),
    siteDescription: z.string().optional(),
    defaultCurrency: z.string().min(1, "Veuillez sélectionner une devise"),
    timezone: z.string().min(1, "Veuillez sélectionner un fuseau horaire"),
    maintenanceMode: z.boolean().default(false),
    allowRegistration: z.boolean().default(true),
    emailNotifications: z.boolean().default(true),
    maxFileSize: z
        .number()
        .min(1, "La taille maximale doit être supérieure à 0"),
});

type GeneralSettingsValues = z.infer<typeof generalSettingsSchema>;

export function GeneralSettingsCard() {
    const { t } = useI18n();
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<GeneralSettingsValues>({
        resolver: zodResolver(generalSettingsSchema),
        defaultValues: {
            siteName: "Dashboard Demo",
            siteDescription: "Plateforme de gestion et d'analyse",
            defaultCurrency: "EUR",
            timezone: "Europe/Paris",
            maintenanceMode: false,
            allowRegistration: true,
            emailNotifications: true,
            maxFileSize: 10,
        },
    });

    const onSubmit = async (values: GeneralSettingsValues) => {
        void values; // placeholder until API integration
        setIsSaving(true);

        // Simuler une sauvegarde
        setTimeout(() => {
            setIsSaving(false);
            toast.success(
                t("settings.general.saved_success", {
                    defaultValue: "Paramètres généraux sauvegardés avec succès",
                })
            );
        }, 1000);
    };

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
                noValidate
            >
                <div className="space-y-6">
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle>
                                {t("settings.general.site_config.title", {
                                    defaultValue: "Configuration du site",
                                })}
                            </CardTitle>
                            <CardDescription>
                                {t("settings.general.site_config.subtitle", {
                                    defaultValue:
                                        "Personnalisez les informations de base de votre site.",
                                })}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="siteName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.general.site_name",
                                                    {
                                                        defaultValue:
                                                            "Nom du site",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder={t(
                                                        "settings.general.site_name_placeholder",
                                                        {
                                                            defaultValue:
                                                                "Mon application",
                                                        }
                                                    )}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="defaultCurrency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.general.default_currency",
                                                    {
                                                        defaultValue:
                                                            "Devise par défaut",
                                                    }
                                                )}
                                            </FormLabel>
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionnez une devise" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="EUR">
                                                        EUR - Euro
                                                    </SelectItem>
                                                    <SelectItem value="USD">
                                                        USD - Dollar américain
                                                    </SelectItem>
                                                    <SelectItem value="GBP">
                                                        GBP - Livre sterling
                                                    </SelectItem>
                                                    <SelectItem value="CHF">
                                                        CHF - Franc suisse
                                                    </SelectItem>
                                                    <SelectItem value="CAD">
                                                        CAD - Dollar canadien
                                                    </SelectItem>
                                                    <SelectItem value="AUD">
                                                        AUD - Dollar australien
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="siteDescription"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t(
                                                "settings.general.site_description",
                                                {
                                                    defaultValue:
                                                        "Description du site",
                                                }
                                            )}
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder={t(
                                                    "settings.general.site_description_placeholder",
                                                    {
                                                        defaultValue:
                                                            "Décrivez votre application en quelques mots...",
                                                    }
                                                )}
                                                rows={3}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="timezone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.general.timezone",
                                                    {
                                                        defaultValue:
                                                            "Fuseau horaire",
                                                    }
                                                )}
                                            </FormLabel>
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionnez un fuseau horaire" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Europe/Paris">
                                                        Europe/Paris
                                                    </SelectItem>
                                                    <SelectItem value="Europe/London">
                                                        Europe/London
                                                    </SelectItem>
                                                    <SelectItem value="America/New_York">
                                                        America/New_York
                                                    </SelectItem>
                                                    <SelectItem value="America/Los_Angeles">
                                                        America/Los_Angeles
                                                    </SelectItem>
                                                    <SelectItem value="Asia/Tokyo">
                                                        Asia/Tokyo
                                                    </SelectItem>
                                                    <SelectItem value="Asia/Shanghai">
                                                        Asia/Shanghai
                                                    </SelectItem>
                                                    <SelectItem value="Australia/Sydney">
                                                        Australia/Sydney
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="maxFileSize"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.general.max_file_size",
                                                    {
                                                        defaultValue:
                                                            "Taille maximale des fichiers (MB)",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    max="100"
                                                    value={field.value}
                                                    onChange={(event) => {
                                                        const nextValue =
                                                            event.target
                                                                .valueAsNumber;
                                                        field.onChange(
                                                            Number.isFinite(
                                                                nextValue
                                                            )
                                                                ? nextValue
                                                                : field.value
                                                        );
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle>
                                {t("settings.general.system_settings.title", {
                                    defaultValue: "Paramètres système",
                                })}
                            </CardTitle>
                            <CardDescription>
                                {t(
                                    "settings.general.system_settings.subtitle",
                                    {
                                        defaultValue:
                                            "Configurez les options de fonctionnement du système.",
                                    }
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="maintenanceMode"
                                render={({ field }) => (
                                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-medium">
                                                {t(
                                                    "settings.general.maintenance_mode",
                                                    {
                                                        defaultValue:
                                                            "Mode maintenance",
                                                    }
                                                )}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "settings.general.maintenance_mode_desc",
                                                    {
                                                        defaultValue:
                                                            "Activez le mode maintenance pour effectuer des opérations de maintenance.",
                                                    }
                                                )}
                                            </p>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </div>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="allowRegistration"
                                render={({ field }) => (
                                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-medium">
                                                {t(
                                                    "settings.general.allow_registration",
                                                    {
                                                        defaultValue:
                                                            "Autoriser les inscriptions",
                                                    }
                                                )}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "settings.general.allow_registration_desc",
                                                    {
                                                        defaultValue:
                                                            "Permettez aux nouveaux utilisateurs de créer un compte.",
                                                    }
                                                )}
                                            </p>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </div>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="emailNotifications"
                                render={({ field }) => (
                                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-medium">
                                                {t(
                                                    "settings.general.email_notifications",
                                                    {
                                                        defaultValue:
                                                            "Notifications par email",
                                                    }
                                                )}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "settings.general.email_notifications_desc",
                                                    {
                                                        defaultValue:
                                                            "Activez l'envoi des notifications par email.",
                                                    }
                                                )}
                                            </p>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </div>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={isSaving}>
                            {isSaving
                                ? t("settings.general.saving", {
                                      defaultValue: "Sauvegarde...",
                                  })
                                : t("settings.general.save", {
                                      defaultValue:
                                          "Sauvegarder les modifications",
                                  })}
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    );
}
