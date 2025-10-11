"use client";

import { useI18n } from "@/components/providers/i18n-provider";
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
import { useAuth } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

type LoginFormValues = {
    email: string;
    password: string;
};

export default function LoginPage() {
    const { t } = useI18n();
    const router = useRouter();
    const { login, user, isLoading } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const schema = z.object({
        email: z
            .string()
            .email(
                t("common.auth.email_invalid", {
                    defaultValue: "Adresse e-mail invalide",
                })
            ),
        password: z
            .string()
            .min(
                8,
                t("common.auth.password_min", {
                    defaultValue:
                        "Le mot de passe doit contenir au moins 8 caractères",
                })
            ),
    });

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            email: "",
            password: "",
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
            await login(values);
            toast.success(
                t("common.auth.login_success", {
                    defaultValue: "Connexion réussie",
                })
            );
            router.replace("/dashboard");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.auth.login_failed", {
                          defaultValue: "Impossible de se connecter.",
                      });
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    });

    return (
        <Card className="w-sm md:w-lg shadow-xl">
            <CardHeader className="space-y-3 text-center">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Lock className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold tracking-tight">
                    {t("common.auth.login_title", {
                        defaultValue: "Connexion",
                    })}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                    {t("common.auth.login_subtitle", {
                        defaultValue: "Accédez à votre espace d'administration",
                    })}
                </p>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form className="space-y-5" onSubmit={onSubmit}>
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
                                                placeholder="admin@example.com"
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
                                    <FormLabel>
                                        {t("common.auth.password", {
                                            defaultValue: "Mot de passe",
                                        })}
                                    </FormLabel>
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

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isSubmitting || isLoading}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {t("common.auth.logging_in", {
                                        defaultValue: "Connexion en cours...",
                                    })}
                                </>
                            ) : (
                                t("common.auth.login_cta", {
                                    defaultValue: "Se connecter",
                                })
                            )}
                        </Button>
                    </form>
                </Form>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 border-t pt-6 text-center text-sm">
                <p className="text-muted-foreground">
                    {t("common.auth.no_account", {
                        defaultValue: "Pas encore de compte ?",
                    })}{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-foreground underline-offset-4 hover:underline"
                    >
                        {t("common.auth.create_account", {
                            defaultValue: "Créer un compte",
                        })}
                    </Link>
                </p>
            </CardFooter>
        </Card>
    );
}
