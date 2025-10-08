"use client";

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

const schema = z.object({
    name: z.string().min(2, "Le nom doit contenir au moins 2 caracteres"),
    email: z.string().email("Adresse e-mail invalide"),
});

type AccountFormValues = z.infer<typeof schema>;

export function AccountSettingsCard() {
    const { user, refetchUser } = useAuth();
    const queryClient = useQueryClient();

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
            toast.success("Profil mis a jour");
            queryClient.invalidateQueries({ queryKey: ["users"] });
            refetchUser();
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : "Impossible de mettre a jour le profil";
            toast.error(message);
        },
    });

    return (
        <Card className="border-border/60">
            <CardHeader>
                <CardTitle>Profil</CardTitle>
                <CardDescription>
                    Mettez a jour votre nom et votre adresse e-mail. Les
                    modifications sont immediates.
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
                                    <FormLabel>Nom complet</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Jeanne Dupont"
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
                                    ? "Enregistrement..."
                                    : "Sauvegarder"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
