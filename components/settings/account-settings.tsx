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
import { useAuth } from "@/hooks/use-auth";
import { updateUser } from "@/lib/api/users";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

type AccountFormValues = {
    name: string;
    email: string;
};

export function AccountSettingsCard() {
    const { t } = useI18n();
    const { user, refetchUser } = useAuth();
    const queryClient = useQueryClient();

    const schema = z.object({
        name: z
            .string()
            .min(
                2,
                t("common.auth.name_min", {
                    defaultValue: "Le nom doit contenir au moins 2 caracteres",
                })
            ),
        email: z
            .string()
            .email(
                t("common.auth.email_invalid", {
                    defaultValue: "Adresse e-mail invalide",
                })
            ),
    });

    const form = useForm<AccountFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: user?.name ?? "",
            email: user?.email ?? "",
        },
        values: {
            name: user?.name ?? "",
            email: user?.email ?? "",
        },
    });

    const mutation = useMutation({
        mutationFn: (values: AccountFormValues) =>
            updateUser(user!.id, {
                name: values.name,
                email: values.email,
                role: user!.role,
            }),
        onSuccess: () => {
            toast.success(
                t("common.account.updated_success", {
                    defaultValue: "Profil mis à jour",
                })
            );
            queryClient.invalidateQueries({ queryKey: ["users"] });
            refetchUser();
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.account.update_failed", {
                          defaultValue: "Impossible de mettre à jour le profil",
                      });
            toast.error(message);
        },
    });

    return (
        <Card className="border-border/60">
            <CardHeader>
                <CardTitle>
                    {t("common.account.title", { defaultValue: "Profil" })}
                </CardTitle>
                <CardDescription>
                    {t("common.account.subtitle", {
                        defaultValue:
                            "Mettez à jour votre nom et votre adresse e-mail. Les modifications sont immédiates.",
                    })}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={form.handleSubmit((values) =>
                            mutation.mutate(values)
                        )}
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("common.auth.full_name", {
                                            defaultValue: "Nom complet",
                                        })}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t(
                                                "common.auth.full_name_placeholder",
                                                {
                                                    defaultValue:
                                                        "Jeanne Dupont",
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
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="email"
                                            placeholder="vous@example.com"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="md:col-span-2">
                            <Button type="submit" disabled={mutation.isPending}>
                                {mutation.isPending
                                    ? t("common.account.saving", {
                                          defaultValue: "Enregistrement...",
                                      })
                                    : t("common.preferences.save", {
                                          defaultValue: "Sauvegarder",
                                      })}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
