import { Button } from "@/components/ui/button";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

//TODO: i18n

const baseSchema = z.object({
    name: z.string().min(2, "Le nom doit contenir au moins 2 caracteres"),
    email: z.string().email("Adresse e-mail invalide"),
    role: z.enum(["ADMIN", "USER"] as const),
    password: z
        .string()
        .min(8, "Le mot de passe doit contenir au moins 8 caracteres")
        .optional(),
});

export type UserFormValues = z.infer<typeof baseSchema>;

function getSchema(mode: "create" | "edit") {
    return baseSchema.superRefine((data, ctx) => {
        if (mode === "create" && !data.password) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Le mot de passe est requis",
                path: ["password"],
            });
        }
    });
}

interface UserFormProps {
    mode: "create" | "edit";
    defaultValues?: Partial<UserFormValues>;
    onSubmit: (values: UserFormValues) => Promise<void> | void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

export function UserForm({
    mode,
    defaultValues,
    onSubmit,
    isSubmitting = false,
    submitLabel = mode === "create" ? "Ajouter" : "Sauvegarder",
}: UserFormProps) {
    const schema = useMemo(() => getSchema(mode), [mode]);

    const form = useForm<UserFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            email: "",
            role: "USER",
            password: mode === "create" ? "" : undefined,
            ...defaultValues,
        },
    });

    return (
        <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nom complet</FormLabel>
                            <FormControl>
                                <Input placeholder="Jeanne Dupont" {...field} />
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
                                    placeholder="utilisateur@example.com"
                                    {...field}
                                />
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
                            <FormLabel>Role</FormLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                defaultValue="USER"
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selectionnez un role" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="ADMIN">
                                        Administrateur
                                    </SelectItem>
                                    <SelectItem value="USER">
                                        Utilisateur
                                    </SelectItem>
                                </SelectContent>
                            </Select>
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
                                Mot de passe{" "}
                                {mode === "edit" ? (
                                    <span className="text-xs text-muted-foreground">
                                        (laisser vide pour ne pas changer)
                                    </span>
                                ) : null}
                            </FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    placeholder="********"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Enregistrement..." : submitLabel}
                </Button>
            </form>
        </Form>
    );
}
