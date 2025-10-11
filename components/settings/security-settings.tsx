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
import { useAuth } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const passwordSettingsSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, "Veuillez entrer votre mot de passe actuel"),
        newPassword: z
            .string()
            .min(
                8,
                "Le nouveau mot de passe doit contenir au moins 8 caractères"
            ),
        confirmPassword: z
            .string()
            .min(1, "Veuillez confirmer votre nouveau mot de passe"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Les mots de passe ne correspondent pas",
        path: ["confirmPassword"],
    });

const securitySettingsSchema = z.object({
    twoFactorAuth: z.boolean().default(false),
    sessionTimeout: z
        .number()
        .min(5, "Le délai d'expiration doit être d'au moins 5 minutes"),
    emailAlerts: z.boolean().default(true),
    passwordStrength: z
        .string()
        .min(1, "Veuillez sélectionner une exigence de mot de passe"),
    maxLoginAttempts: z
        .number()
        .min(3, "Le nombre maximum de tentatives doit être d'au moins 3"),
});

type PasswordSettingsValues = z.infer<typeof passwordSettingsSchema>;
type SecuritySettingsValues = z.infer<typeof securitySettingsSchema>;

export function SecuritySettingsCard() {
    const { t } = useI18n();
    const { user } = useAuth();
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [isSavingSecurity, setIsSavingSecurity] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);

    const passwordForm = useForm<PasswordSettingsValues>({
        resolver: zodResolver(passwordSettingsSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    const securityForm = useForm<SecuritySettingsValues>({
        resolver: zodResolver(securitySettingsSchema),
        defaultValues: {
            twoFactorAuth: false,
            sessionTimeout: 60,
            emailAlerts: true,
            passwordStrength: "medium",
            maxLoginAttempts: 5,
        },
    });

    const onChangePassword = async (values: PasswordSettingsValues) => {
        void values; // placeholder until API integration
        setIsChangingPassword(true);

        // Simuler un changement de mot de passe
        setTimeout(() => {
            setIsChangingPassword(false);
            passwordForm.reset();
            setShowChangePassword(false);
            toast.success(
                t("settings.security.password_changed", {
                    defaultValue: "Mot de passe changé avec succès",
                })
            );
        }, 1000);
    };

    const onSaveSecuritySettings = async (values: SecuritySettingsValues) => {
        void values; // placeholder until API integration
        setIsSavingSecurity(true);

        // Simuler une sauvegarde
        setTimeout(() => {
            setIsSavingSecurity(false);
            toast.success(
                t("settings.security.settings_saved", {
                    defaultValue: "Paramètres de sécurité sauvegardés",
                })
            );
        }, 1000);
    };

    return (
        <div className="space-y-6">
            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.security.change_password.title", {
                            defaultValue: "Changer le mot de passe",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.security.change_password.subtitle", {
                            defaultValue:
                                "Mettez à jour votre mot de passe pour sécuriser votre compte.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!showChangePassword ? (
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">
                                    Dernière modification
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {user?.email
                                        ? `Utilisateur: ${user.email}`
                                        : "Non spécifié"}
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => setShowChangePassword(true)}
                            >
                                {t("settings.security.change_password.button", {
                                    defaultValue: "Changer le mot de passe",
                                })}
                            </Button>
                        </div>
                    ) : (
                        <Form {...passwordForm}>
                            <form
                                className="space-y-4"
                                onSubmit={passwordForm.handleSubmit(
                                    onChangePassword
                                )}
                            >
                                <FormField
                                    control={passwordForm.control}
                                    name="currentPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.security.current_password",
                                                    {
                                                        defaultValue:
                                                            "Mot de passe actuel",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={passwordForm.control}
                                    name="newPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.security.new_password",
                                                    {
                                                        defaultValue:
                                                            "Nouveau mot de passe",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={passwordForm.control}
                                    name="confirmPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.security.confirm_password",
                                                    {
                                                        defaultValue:
                                                            "Confirmer le mot de passe",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex gap-2">
                                    <Button
                                        type="submit"
                                        disabled={isChangingPassword}
                                    >
                                        {isChangingPassword
                                            ? t("settings.security.changing", {
                                                  defaultValue: "Changement...",
                                              })
                                            : t(
                                                  "settings.security.change_button",
                                                  {
                                                      defaultValue: "Changer",
                                                  }
                                              )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowChangePassword(false);
                                            passwordForm.reset();
                                        }}
                                    >
                                        {t("common.cancel", {
                                            defaultValue: "Annuler",
                                        })}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    )}
                </CardContent>
            </Card>

            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.security.session_security.title", {
                            defaultValue: "Sécurité de session",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.security.session_security.subtitle", {
                            defaultValue:
                                "Configurez la gestion des sessions et les alertes de sécurité.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...securityForm}>
                        <form
                            className="space-y-6"
                            onSubmit={securityForm.handleSubmit(
                                onSaveSecuritySettings
                            )}
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={securityForm.control}
                                    name="sessionTimeout"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.security.session_timeout",
                                                    {
                                                        defaultValue:
                                                            "Délai d'expiration de session (minutes)",
                                                    }
                                                )}
                                            </FormLabel>
                                            <Select
                                                value={field.value.toString()}
                                                onValueChange={(value) =>
                                                    field.onChange(
                                                        parseInt(value)
                                                    )
                                                }
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionnez un délai" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="5">
                                                        5 minutes
                                                    </SelectItem>
                                                    <SelectItem value="15">
                                                        15 minutes
                                                    </SelectItem>
                                                    <SelectItem value="30">
                                                        30 minutes
                                                    </SelectItem>
                                                    <SelectItem value="60">
                                                        1 heure
                                                    </SelectItem>
                                                    <SelectItem value="120">
                                                        2 heures
                                                    </SelectItem>
                                                    <SelectItem value="240">
                                                        4 heures
                                                    </SelectItem>
                                                    <SelectItem value="480">
                                                        8 heures
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={securityForm.control}
                                    name="maxLoginAttempts"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.security.max_login_attempts",
                                                    {
                                                        defaultValue:
                                                            "Tentatives de connexion maximales",
                                                    }
                                                )}
                                            </FormLabel>
                                            <Select
                                                value={field.value.toString()}
                                                onValueChange={(value) =>
                                                    field.onChange(
                                                        parseInt(value)
                                                    )
                                                }
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Sélectionnez un nombre" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="3">
                                                        3 tentatives
                                                    </SelectItem>
                                                    <SelectItem value="5">
                                                        5 tentatives
                                                    </SelectItem>
                                                    <SelectItem value="10">
                                                        10 tentatives
                                                    </SelectItem>
                                                    <SelectItem value="15">
                                                        15 tentatives
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={securityForm.control}
                                name="passwordStrength"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t(
                                                "settings.security.password_strength",
                                                {
                                                    defaultValue:
                                                        "Exigence de force de mot de passe",
                                                }
                                            )}
                                        </FormLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionnez une exigence" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="low">
                                                    Faible (6+ caractères)
                                                </SelectItem>
                                                <SelectItem value="medium">
                                                    Moyen (8+ caractères,
                                                    chiffres et lettres)
                                                </SelectItem>
                                                <SelectItem value="high">
                                                    Élevée (10+ caractères,
                                                    chiffres, lettres et
                                                    symboles)
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={securityForm.control}
                                name="twoFactorAuth"
                                render={({ field }) => (
                                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-medium">
                                                {t(
                                                    "settings.security.two_factor_auth",
                                                    {
                                                        defaultValue:
                                                            "Authentification à deux facteurs",
                                                    }
                                                )}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "settings.security.two_factor_auth_desc",
                                                    {
                                                        defaultValue:
                                                            "Ajoutez une couche de sécurité supplémentaire à votre compte.",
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
                                control={securityForm.control}
                                name="emailAlerts"
                                render={({ field }) => (
                                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-medium">
                                                {t(
                                                    "settings.security.email_alerts",
                                                    {
                                                        defaultValue:
                                                            "Alertes par email",
                                                    }
                                                )}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "settings.security.email_alerts_desc",
                                                    {
                                                        defaultValue:
                                                            "Recevez des notifications en cas d'activités suspectes.",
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

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={isSavingSecurity}
                                >
                                    {isSavingSecurity
                                        ? t("settings.security.saving", {
                                              defaultValue: "Sauvegarde...",
                                          })
                                        : t("settings.security.save_security", {
                                              defaultValue:
                                                  "Sauvegarder la sécurité",
                                          })}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <Card className="border-border/60">
                <CardHeader>
                    <CardTitle>
                        {t("settings.security.active_sessions.title", {
                            defaultValue: "Sessions actives",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {t("settings.security.active_sessions.subtitle", {
                            defaultValue:
                                "Gérez les appareils connectés à votre compte.",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                    💻
                                </div>
                                <div>
                                    <p className="text-sm font-medium">
                                        Windows PC - Chrome
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Paris, France • Session actuelle
                                    </p>
                                </div>
                            </div>
                            <span className="text-xs text-green-600">
                                Actif
                            </span>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                    📱
                                </div>
                                <div>
                                    <p className="text-sm font-medium">
                                        iPhone - Safari
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Lyon, France • Il y a 2 heures
                                    </p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm">
                                {t("settings.security.disconnect", {
                                    defaultValue: "Déconnecter",
                                })}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
