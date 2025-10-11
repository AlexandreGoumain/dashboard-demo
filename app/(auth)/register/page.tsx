"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Mail, Shield, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useI18n } from "@/components/providers/i18n-provider";

type RegisterFormValues = {
    name: string;
    email: string;
    password: string;
    role: "SUPER" | "ADMIN" | "USER";
};

export default function RegisterPage() {
    const { t } = useI18n();
    const router = useRouter();
    const { register: registerUser, user, isLoading } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const schema = z
        .object({
            name: z
                .string()
                .min(2, t("common.auth.name_min", { defaultValue: "Le nom doit contenir au moins 2 caractères" })),
            email: z
                .string()
                .email(t("common.auth.email_invalid", { defaultValue: "Adresse e-mail invalide" })),
            password: z
                .string()
                .min(8, t("common.auth.password_min", { defaultValue: "Le mot de passe doit contenir au moins 8 caractères" }))
                .regex(/[A-Z]/, t("common.auth.password_upper", { defaultValue: "Le mot de passe doit contenir au moins une majuscule" }))
                .regex(/[0-9]/, t("common.auth.password_digit", { defaultValue: "Le mot de passe doit contenir au moins un chiffre" }))
                .regex(/[^A-Za-z0-9]/, t("common.auth.password_special", { defaultValue: "Le mot de passe doit contenir au moins un caractère spécial" })),
            role: z.enum(["SUPER", "ADMIN", "USER"]).default("USER"),
        })
        .refine(
            (data) =>
                data.role === "SUPER" ||
                data.role === "ADMIN" ||
                data.role === "USER",
            t("common.auth.role_invalid", { defaultValue: "Rôle invalide" })
        );

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            role: "USER",
        },
    });

    useEffect(() => {
        if (!isLoading && user) {
            if (user.role === "SUPER") {
                router.replace("/select-business");
            } else {
                router.replace("/dashboard");
            }
        }
    }, [isLoading, user, router]);

    const onSubmit = form.handleSubmit(async (values) => {
        try {
            setIsSubmitting(true);
            await registerUser(values);
            toast.success(t("common.auth.register_success", { defaultValue: "Compte créé avec succès" }));
            router.replace("/dashboard");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.auth.register_failed", { defaultValue: "Impossible de créer le compte." });
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    });

    return (
        <Card className="w-sm md:w-lg shadow-xl border-border/60 backdrop-blur">
            <CardHeader className="space-y-2 text-center">
                <CardTitle className="text-2xl font-semibold">
                    {t("common.auth.create_account", { defaultValue: "Créer un compte" })}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                    {t("common.auth.register_subtitle", { defaultValue: "Inscrivez-vous pour accéder au dashboard d'administration." })}
                </p>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form className="space-y-5" onSubmit={onSubmit}>
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("common.auth.full_name", { defaultValue: "Nom complet" })}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                placeholder={t("common.auth.full_name_placeholder", { defaultValue: "Jeanne Dupont" })}
                                                className="pl-9"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                type="email"
                                                placeholder="utilisateur@example.com"
                                                className="pl-9"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("common.auth.password", { defaultValue: "Mot de passe" })}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                type="password"
                                                placeholder="••••••••"
                                                className="pl-9"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("common.auth.role", { defaultValue: "Rôle" })}</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value} defaultValue="USER">
                                        <FormControl>
                                            <SelectTrigger>
                                                <Shield className="mr-2 h-4 w-4 text-muted-foreground" />
                                                <SelectValue placeholder={t("common.auth.role_placeholder", { defaultValue: "Sélectionnez un rôle" })} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="SUPER">{t("common.auth.role_super", { defaultValue: "Super administrateur" })}</SelectItem>
                                            <SelectItem value="ADMIN">{t("common.auth.role_admin", { defaultValue: "Administrateur" })}</SelectItem>
                                            <SelectItem value="USER">{t("common.auth.role_user", { defaultValue: "Utilisateur" })}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isSubmitting || isLoading}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {t("common.auth.creating_account", { defaultValue: "Création du compte..." })}
                                </>
                            ) : (
                                t("common.auth.create_account", { defaultValue: "Créer un compte" })
                            )}
                        </Button>
                    </form>
                </Form>
            </CardContent>
            <CardFooter className="flex flex-col gap-2 text-center text-sm text-muted-foreground">
                <p>
                    {t("common.auth.already_registered", { defaultValue: "Déjà inscrit ?" })}{" "}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                        {t("common.auth.login_title", { defaultValue: "Se connecter" })}
                    </Link>
                </p>
                <p>
                    {t("common.auth.post_register_note", { defaultValue: "Les nouveaux comptes ont par défaut un accès utilisateur. Les rôles peuvent être ajustés dans le dashboard par un administrateur." })}
                </p>
            </CardFooter>
        </Card>
    );
}
