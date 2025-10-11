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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const userBillingSchema = z.object({
    planId: z.string().min(1, "Veuillez sélectionner un plan"),
    autoRenew: z.boolean().default(true),
    billingCurrency: z.string().min(1, "Veuillez sélectionner une devise"),
    paymentMethod: z
        .string()
        .min(1, "Veuillez sélectionner une méthode de paiement"),
    firstName: z
        .string()
        .min(2, "Le prénom doit contenir au moins 2 caractères"),
    lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    email: z.string().email("Adresse e-mail invalide"),
    phone: z.string().optional(),
    address: z.string().min(5, "L'adresse doit contenir au moins 5 caractères"),
    city: z.string().min(2, "La ville doit contenir au moins 2 caractères"),
    postalCode: z
        .string()
        .min(3, "Le code postal doit contenir au moins 3 caractères"),
    country: z.string().min(1, "Veuillez sélectionner un pays"),
    companyName: z.string().optional(),
    taxId: z.string().optional(),
});

const businessBillingSchema = z.object({
    invoicePrefix: z.string().min(1, "Veuillez entrer un préfixe"),
    invoiceNumbering: z.string().min(1, "Veuillez sélectiontrer un format"),
    dueDays: z
        .number()
        .min(1, "Le délai de paiement doit être d'au moins 1 jour"),
    taxRate: z
        .number()
        .min(0, "Le taux de TVA doit être positif")
        .max(100, "Le taux de TVA ne peut dépasser 100%"),
    currency: z.string().min(1, "Veuillez sélectionner une devise"),
    emailInvoices: z.boolean().default(true),
    automaticReminders: z.boolean().default(true),
    bankTransfer: z.boolean().default(true),
    creditCard: z.boolean().default(false),
    paypal: z.boolean().default(false),
    stripe: z.boolean().default(true),
});

type UserBillingValues = z.infer<typeof userBillingSchema>;
type BusinessBillingValues = z.infer<typeof businessBillingSchema>;

export function BillingSettingsCard() {
    const { t } = useI18n();
    const [isSavingUser, setIsSavingUser] = useState(false);
    const [isSavingBusiness, setIsSavingBusiness] = useState(false);

    const userForm = useForm<UserBillingValues>({
        resolver: zodResolver(userBillingSchema),
        defaultValues: {
            planId: "pro",
            autoRenew: true,
            billingCurrency: "EUR",
            paymentMethod: "card",
            firstName: "Jean",
            lastName: "Dupont",
            email: "jean.dupont@example.com",
            phone: "+33 6 12 34 56 78",
            address: "123 Rue de la République",
            city: "Paris",
            postalCode: "75001",
            country: "FR",
            companyName: "",
            taxId: "",
        },
    });

    const businessForm = useForm<BusinessBillingValues>({
        resolver: zodResolver(businessBillingSchema),
        defaultValues: {
            invoicePrefix: "INV-",
            invoiceNumbering: "auto",
            dueDays: 30,
            taxRate: 20.0,
            currency: "EUR",
            emailInvoices: true,
            automaticReminders: true,
            bankTransfer: true,
            creditCard: false,
            paypal: false,
            stripe: true,
        },
    });

    const onSaveUserBilling = async (values: UserBillingValues) => {
        void values; // placeholder until API integration
        setIsSavingUser(true);

        // Simuler une sauvegarde
        setTimeout(() => {
            setIsSavingUser(false);
            toast.success(
                t("settings.billing.user.saved", {
                    defaultValue:
                        "Vos informations de facturation ont été sauvegardées",
                })
            );
        }, 1000);
    };

    const onSaveBusinessBilling = async (values: BusinessBillingValues) => {
        void values; // placeholder until API integration
        setIsSavingBusiness(true);

        // Simuler une sauvegarde
        setTimeout(() => {
            setIsSavingBusiness(false);
            toast.success(
                t("settings.billing.business.saved", {
                    defaultValue:
                        "Paramètres de facturation client sauvegardés",
                })
            );
        }, 1000);
    };

    return (
        <Tabs defaultValue="user" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 h-12">
                <TabsTrigger value="user" className="h-11">
                    {t("settings.billing.tabs.user", {
                        defaultValue: "Mon abonnement",
                    })}
                </TabsTrigger>
                <TabsTrigger value="business" className="h-11">
                    {t("settings.billing.tabs.business", {
                        defaultValue: "Facturation clients",
                    })}
                </TabsTrigger>
            </TabsList>

            {/* User Billing Tab */}
            <TabsContent value="user" className="space-y-6">
                {/* Current Plan */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("settings.billing.user.current_plan.title", {
                                defaultValue: "Mon plan actuel",
                            })}
                        </CardTitle>
                        <CardDescription>
                            {t("settings.billing.user.current_plan.subtitle", {
                                defaultValue:
                                    "Votre abonnement personnel au dashboard.",
                            })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                    ⭐
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-medium">
                                            Plan Professionnel
                                        </p>
                                        <Badge variant="secondary">Actif</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        29,99 €/mois • Renouvellement le 15
                                        novembre 2024
                                    </p>
                                </div>
                            </div>
                            <Button variant="outline">
                                {t("settings.billing.user.change_plan", {
                                    defaultValue: "Changer de plan",
                                })}
                            </Button>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            <div className="rounded-lg border border-border/60 p-4">
                                <p className="text-sm text-muted-foreground">
                                    {t("settings.billing.user.users", {
                                        defaultValue: "Utilisateurs",
                                    })}
                                </p>
                                <p className="text-2xl font-bold">8 / 10</p>
                                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                                    <div className="h-full w-4/5 bg-primary" />
                                </div>
                            </div>
                            <div className="rounded-lg border border-border/60 p-4">
                                <p className="text-sm text-muted-foreground">
                                    {t("settings.billing.user.storage", {
                                        defaultValue: "Stockage",
                                    })}
                                </p>
                                <p className="text-2xl font-bold">
                                    45 GB / 100 GB
                                </p>
                                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                                    <div className="h-full w-[45%] bg-primary" />
                                </div>
                            </div>
                            <div className="rounded-lg border border-border/60 p-4">
                                <p className="text-sm text-muted-foreground">
                                    {t("settings.billing.user.api_calls", {
                                        defaultValue: "Appels API",
                                    })}
                                </p>
                                <p className="text-2xl font-bold">
                                    42.5K / 50K
                                </p>
                                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                                    <div className="h-full w-[85%] bg-primary" />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Payment Methods */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("settings.billing.user.payment_methods.title", {
                                defaultValue: "Mes méthodes de paiement",
                            })}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.user.payment_methods.subtitle",
                                {
                                    defaultValue:
                                        "Gérez vos méthodes de paiement personnelles.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                        💳
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-medium">
                                                Visa terminant par 4242
                                            </p>
                                            <Badge variant="secondary">
                                                Défaut
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Expire 12/2025
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm">
                                        {t("common.edit", {
                                            defaultValue: "Modifier",
                                        })}
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        {t("common.delete", {
                                            defaultValue: "Supprimer",
                                        })}
                                    </Button>
                                </div>
                            </div>

                            <Button variant="outline" className="w-full">
                                {t("settings.billing.user.add_payment_method", {
                                    defaultValue:
                                        "+ Ajouter une méthode de paiement",
                                })}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Billing Address */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("settings.billing.user.address.title", {
                                defaultValue:
                                    "Adresse de facturation personnelle",
                            })}
                        </CardTitle>
                        <CardDescription>
                            {t("settings.billing.user.address.subtitle", {
                                defaultValue:
                                    "L'adresse qui apparaîtra sur vos factures personnelles.",
                            })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...userForm}>
                            <form
                                className="space-y-4"
                                onSubmit={userForm.handleSubmit(
                                    onSaveUserBilling
                                )}
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        control={userForm.control}
                                        name="companyName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.company_name",
                                                        {
                                                            defaultValue:
                                                                "Nom de l'entreprise (optionnel)",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="ACME Corporation"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="taxId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.tax_id",
                                                        {
                                                            defaultValue:
                                                                "ID fiscal (optionnel)",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="FR12345678901"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        control={userForm.control}
                                        name="firstName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.first_name",
                                                        {
                                                            defaultValue:
                                                                "Prénom",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Jean"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="lastName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.last_name",
                                                        {
                                                            defaultValue: "Nom",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Dupont"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        control={userForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.email",
                                                        {
                                                            defaultValue:
                                                                "Email de facturation",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="email"
                                                        placeholder="facturation@example.com"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.phone",
                                                        {
                                                            defaultValue:
                                                                "Téléphone (optionnel)",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="+33 6 12 34 56 78"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={userForm.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    "settings.billing.user.address",
                                                    {
                                                        defaultValue: "Adresse",
                                                    }
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="123 Rue de la République"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid gap-4 md:grid-cols-3">
                                    <FormField
                                        control={userForm.control}
                                        name="city"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.city",
                                                        {
                                                            defaultValue:
                                                                "Ville",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Paris"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="postalCode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.postal_code",
                                                        {
                                                            defaultValue:
                                                                "Code postal",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="75001"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="country"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.country",
                                                        {
                                                            defaultValue:
                                                                "Pays",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un pays" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="FR">
                                                            France
                                                        </SelectItem>
                                                        <SelectItem value="BE">
                                                            Belgique
                                                        </SelectItem>
                                                        <SelectItem value="CH">
                                                            Suisse
                                                        </SelectItem>
                                                        <SelectItem value="LU">
                                                            Luxembourg
                                                        </SelectItem>
                                                        <SelectItem value="CA">
                                                            Canada
                                                        </SelectItem>
                                                        <SelectItem value="US">
                                                            États-Unis
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        control={userForm.control}
                                        name="billingCurrency"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.billing_currency",
                                                        {
                                                            defaultValue:
                                                                "Devise de facturation",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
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
                                                            USD - Dollar
                                                            américain
                                                        </SelectItem>
                                                        <SelectItem value="GBP">
                                                            GBP - Livre sterling
                                                        </SelectItem>
                                                        <SelectItem value="CHF">
                                                            CHF - Franc suisse
                                                        </SelectItem>
                                                        <SelectItem value="CAD">
                                                            CAD - Dollar
                                                            canadien
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={userForm.control}
                                        name="paymentMethod"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.user.payment_method",
                                                        {
                                                            defaultValue:
                                                                "Méthode de paiement par défaut",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez une méthode" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="card">
                                                            Carte bancaire
                                                        </SelectItem>
                                                        <SelectItem value="sepa">
                                                            Virement SEPA
                                                        </SelectItem>
                                                        <SelectItem value="paypal">
                                                            PayPal
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={userForm.control}
                                    name="autoRenew"
                                    render={({ field }) => (
                                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                            <div className="space-y-0.5">
                                                <Label className="text-sm font-medium">
                                                    {t(
                                                        "settings.billing.user.auto_renew",
                                                        {
                                                            defaultValue:
                                                                "Renouvellement automatique",
                                                        }
                                                    )}
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    {t(
                                                        "settings.billing.user.auto_renew_desc",
                                                        {
                                                            defaultValue:
                                                                "Renouvelez automatiquement votre abonnement avant expiration.",
                                                        }
                                                    )}
                                                </p>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={
                                                        field.onChange
                                                    }
                                                />
                                            </FormControl>
                                        </div>
                                    )}
                                />

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        disabled={isSavingUser}
                                    >
                                        {isSavingUser
                                            ? t(
                                                  "settings.billing.user.saving",
                                                  {
                                                      defaultValue:
                                                          "Sauvegarde...",
                                                  }
                                              )
                                            : t("settings.billing.user.save", {
                                                  defaultValue:
                                                      "Sauvegarder mes informations",
                                              })}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                {/* Recent Invoices */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("settings.billing.user.recent_invoices.title", {
                                defaultValue: "Mes factures récentes",
                            })}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.user.recent_invoices.subtitle",
                                {
                                    defaultValue:
                                        "Consultez et téléchargez vos factures personnelles.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div>
                                    <p className="text-sm font-medium">
                                        Facture #DASH-2024-0010
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        15 octobre 2024 • 29,99 €
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="default">Payée</Badge>
                                    <Button variant="outline" size="sm">
                                        {t("settings.billing.user.download", {
                                            defaultValue: "Télécharger",
                                        })}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div>
                                    <p className="text-sm font-medium">
                                        Facture #DASH-2024-0009
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        15 septembre 2024 • 29,99 €
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="default">Payée</Badge>
                                    <Button variant="outline" size="sm">
                                        {t("settings.billing.user.download", {
                                            defaultValue: "Télécharger",
                                        })}
                                    </Button>
                                </div>
                            </div>

                            <Button variant="outline" className="w-full">
                                {t("settings.billing.user.view_all_invoices", {
                                    defaultValue: "Voir toutes mes factures",
                                })}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            {/* Business Billing Tab */}
            <TabsContent value="business" className="space-y-6">
                {/* Quick Actions */}
                <Card className="border-border/60 bg-primary/5">
                    <CardHeader>
                        <CardTitle>
                            {t(
                                "settings.billing.business.quick_actions.title",
                                {
                                    defaultValue: "Actions rapides",
                                }
                            )}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.business.quick_actions.subtitle",
                                {
                                    defaultValue:
                                        "Accédez rapidement aux fonctionnalités de facturation les plus utilisées.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-3">
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {t("settings.billing.business.create_invoice", {
                                    defaultValue: "Créer une facture",
                                })}
                            </Button>
                            <Button variant="outline">
                                {t(
                                    "settings.billing.business.view_all_invoices",
                                    {
                                        defaultValue:
                                            "Voir toutes les factures",
                                    }
                                )}
                            </Button>
                            <Button variant="outline">
                                {t(
                                    "settings.billing.business.generate_report",
                                    {
                                        defaultValue: "Générer un rapport",
                                    }
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Invoice Settings */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t(
                                "settings.billing.business.invoice_settings.title",
                                {
                                    defaultValue:
                                        "Paramètres de facturation client",
                                }
                            )}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.business.invoice_settings.subtitle",
                                {
                                    defaultValue:
                                        "Configurez comment vos clients sont facturés.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...businessForm}>
                            <form
                                className="space-y-6"
                                onSubmit={businessForm.handleSubmit(
                                    onSaveBusinessBilling
                                )}
                            >
                                <div className="grid gap-4 md:grid-cols-3">
                                    <FormField
                                        control={businessForm.control}
                                        name="invoicePrefix"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.business.invoice_prefix",
                                                        {
                                                            defaultValue:
                                                                "Préfixe des factures",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="INV-"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={businessForm.control}
                                        name="invoiceNumbering"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.business.numbering",
                                                        {
                                                            defaultValue:
                                                                "Numérotation",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Sélectionnez un format" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="auto">
                                                            Automatique
                                                        </SelectItem>
                                                        <SelectItem value="manual">
                                                            Manuel
                                                        </SelectItem>
                                                        <SelectItem value="year">
                                                            Par année
                                                        </SelectItem>
                                                        <SelectItem value="month">
                                                            Par mois
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={businessForm.control}
                                        name="dueDays"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.business.due_days",
                                                        {
                                                            defaultValue:
                                                                "Délai de paiement (jours)",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        max="365"
                                                        {...field}
                                                        onChange={(e) =>
                                                            field.onChange(
                                                                parseInt(
                                                                    e.target
                                                                        .value
                                                                ) || 0
                                                            )
                                                        }
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        control={businessForm.control}
                                        name="taxRate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.business.tax_rate",
                                                        {
                                                            defaultValue:
                                                                "Taux de TVA (%)",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        step="0.1"
                                                        min="0"
                                                        max="100"
                                                        {...field}
                                                        onChange={(e) =>
                                                            field.onChange(
                                                                parseFloat(
                                                                    e.target
                                                                        .value
                                                                ) || 0
                                                            )
                                                        }
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={businessForm.control}
                                        name="currency"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    {t(
                                                        "settings.billing.business.currency",
                                                        {
                                                            defaultValue:
                                                                "Devise des factures",
                                                        }
                                                    )}
                                                </FormLabel>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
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
                                                            USD - Dollar
                                                            américain
                                                        </SelectItem>
                                                        <SelectItem value="GBP">
                                                            GBP - Livre sterling
                                                        </SelectItem>
                                                        <SelectItem value="CHF">
                                                            CHF - Franc suisse
                                                        </SelectItem>
                                                        <SelectItem value="CAD">
                                                            CAD - Dollar
                                                            canadien
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="space-y-4">
                                    <FormField
                                        control={businessForm.control}
                                        name="emailInvoices"
                                        render={({ field }) => (
                                            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                                <div className="space-y-0.5">
                                                    <Label className="text-sm font-medium">
                                                        {t(
                                                            "settings.billing.business.email_invoices",
                                                            {
                                                                defaultValue:
                                                                    "Envoyer les factures par email",
                                                            }
                                                        )}
                                                    </Label>
                                                    <p className="text-xs text-muted-foreground">
                                                        {t(
                                                            "settings.billing.business.email_invoices_desc",
                                                            {
                                                                defaultValue:
                                                                    "Envoyez automatiquement les factures aux clients par email.",
                                                            }
                                                        )}
                                                    </p>
                                                </div>
                                                <FormControl>
                                                    <Switch
                                                        checked={field.value}
                                                        onCheckedChange={
                                                            field.onChange
                                                        }
                                                    />
                                                </FormControl>
                                            </div>
                                        )}
                                    />

                                    <FormField
                                        control={businessForm.control}
                                        name="automaticReminders"
                                        render={({ field }) => (
                                            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                                                <div className="space-y-0.5">
                                                    <Label className="text-sm font-medium">
                                                        {t(
                                                            "settings.billing.business.automatic_reminders",
                                                            {
                                                                defaultValue:
                                                                    "Rappels automatiques",
                                                            }
                                                        )}
                                                    </Label>
                                                    <p className="text-xs text-muted-foreground">
                                                        {t(
                                                            "settings.billing.business.automatic_reminders_desc",
                                                            {
                                                                defaultValue:
                                                                    "Envoyez des rappels automatiques pour les factures impayées.",
                                                            }
                                                        )}
                                                    </p>
                                                </div>
                                                <FormControl>
                                                    <Switch
                                                        checked={field.value}
                                                        onCheckedChange={
                                                            field.onChange
                                                        }
                                                    />
                                                </FormControl>
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        disabled={isSavingBusiness}
                                    >
                                        {isSavingBusiness
                                            ? t(
                                                  "settings.billing.business.saving",
                                                  {
                                                      defaultValue:
                                                          "Sauvegarde...",
                                                  }
                                              )
                                            : t(
                                                  "settings.billing.business.save",
                                                  {
                                                      defaultValue:
                                                          "Sauvegarder les paramètres",
                                                  }
                                              )}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                {/* Client Payment Methods */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t(
                                "settings.billing.business.payment_methods.title",
                                {
                                    defaultValue: "Méthodes de paiement client",
                                }
                            )}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.business.payment_methods.subtitle",
                                {
                                    defaultValue:
                                        "Configurez les méthodes de paiement acceptées pour vos clients.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">
                                    {t(
                                        "settings.billing.business.bank_transfer",
                                        {
                                            defaultValue: "Virement bancaire",
                                        }
                                    )}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "settings.billing.business.bank_transfer_desc",
                                        {
                                            defaultValue:
                                                "Acceptez les paiements par virement bancaire traditionnel",
                                        }
                                    )}
                                </p>
                            </div>
                            <Switch
                                checked={businessForm.watch("bankTransfer")}
                                onCheckedChange={(checked) =>
                                    businessForm.setValue(
                                        "bankTransfer",
                                        checked
                                    )
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">
                                    {t(
                                        "settings.billing.business.credit_card",
                                        {
                                            defaultValue: "Carte de crédit",
                                        }
                                    )}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "settings.billing.business.credit_card_desc",
                                        {
                                            defaultValue:
                                                "Acceptez les paiements par carte de crédit via Stripe",
                                        }
                                    )}
                                </p>
                            </div>
                            <Switch
                                checked={businessForm.watch("creditCard")}
                                onCheckedChange={(checked) =>
                                    businessForm.setValue("creditCard", checked)
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">
                                    {t("settings.billing.business.paypal", {
                                        defaultValue: "PayPal",
                                    })}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "settings.billing.business.paypal_desc",
                                        {
                                            defaultValue:
                                                "Acceptez les paiements via PayPal",
                                        }
                                    )}
                                </p>
                            </div>
                            <Switch
                                checked={businessForm.watch("paypal")}
                                onCheckedChange={(checked) =>
                                    businessForm.setValue("paypal", checked)
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-4">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">
                                    {t("settings.billing.business.stripe", {
                                        defaultValue: "Stripe (direct)",
                                    })}
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    {t(
                                        "settings.billing.business.stripe_desc",
                                        {
                                            defaultValue:
                                                "Intégration Stripe complète pour les paiements en ligne",
                                        }
                                    )}
                                </p>
                            </div>
                            <Switch
                                checked={businessForm.watch("stripe")}
                                onCheckedChange={(checked) =>
                                    businessForm.setValue("stripe", checked)
                                }
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Client Invoices */}
                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t(
                                "settings.billing.business.recent_invoices.title",
                                {
                                    defaultValue: "Factures clients récentes",
                                }
                            )}
                        </CardTitle>
                        <CardDescription>
                            {t(
                                "settings.billing.business.recent_invoices.subtitle",
                                {
                                    defaultValue:
                                        "Gérez et consultez les factures envoyées à vos clients.",
                                }
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-2 w-2 rounded-full bg-green-500" />
                                    <div>
                                        <p className="text-sm font-medium">
                                            Client A - Facture #CLT-0012
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            1 250,00 € • Émise le 12 octobre
                                            2024
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="default">Payée</Badge>
                                    <Button variant="outline" size="sm">
                                        {t("settings.billing.business.view", {
                                            defaultValue: "Voir",
                                        })}
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        {t(
                                            "settings.billing.business.preview",
                                            {
                                                defaultValue: "Aperçu",
                                            }
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-2 w-2 rounded-full bg-yellow-500" />
                                    <div>
                                        <p className="text-sm font-medium">
                                            Client B - Facture #CLT-0011
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            850,00 € • Émise le 5 octobre 2024
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="outline">En attente</Badge>
                                    <Button variant="outline" size="sm">
                                        {t("settings.billing.business.view", {
                                            defaultValue: "Voir",
                                        })}
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        {t(
                                            "settings.billing.business.preview",
                                            {
                                                defaultValue: "Aperçu",
                                            }
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-border/60 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-2 w-2 rounded-full bg-red-500" />
                                    <div>
                                        <p className="text-sm font-medium">
                                            Client C - Facture #CLT-0010
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            2 100,00 € • Émise le 28 septembre
                                            2024
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="destructive">
                                        En retard
                                    </Badge>
                                    <Button variant="outline" size="sm">
                                        {t("settings.billing.business.view", {
                                            defaultValue: "Voir",
                                        })}
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        {t(
                                            "settings.billing.business.preview",
                                            {
                                                defaultValue: "Aperçu",
                                            }
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}
