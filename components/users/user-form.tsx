import { useI18n } from "@/components/providers/i18n-provider";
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
import { useAuth } from "@/hooks/use-auth";

function buildSchema(
    t: (k: string, opts?: Record<string, unknown>) => string,
    mode: "create" | "edit",
    allowedRoles: ReadonlyArray<"ADMIN" | "USER">
) {
    const passwordSchema = z
        .string()
        .min(
            8,
            t("users_ui.form.errors.password_min", {
                defaultValue: "Le mot de passe doit contenir au moins 8 caract\u00e8res",
            })
        )
        .regex(
            /[A-Z]/,
            t("users_ui.form.errors.password_upper", {
                defaultValue: "Au moins une lettre majuscule est requise",
            })
        )
        .regex(
            /[a-z]/,
            t("users_ui.form.errors.password_lower", {
                defaultValue: "Au moins une lettre minuscule est requise",
            })
        )
        .regex(
            /[0-9]/,
            t("users_ui.form.errors.password_digit", {
                defaultValue: "Au moins un chiffre est requis",
            })
        );

    const schema = z.object({
        name: z.string().min(2, t("users_ui.form.errors.name_min")),
        email: z.string().email(t("users_ui.form.errors.email_invalid")),
        role: z
            .enum(["SUPER", "ADMIN", "USER"] as const)
            .refine((val) => (val === "SUPER" ? false : allowedRoles.includes(val)), {
                message: t("users_ui.form.errors.role_forbidden", {
                    defaultValue: "Rôle non autorisé",
                }),
            }),
        password:
            mode === "create"
                ? passwordSchema
                : z.union([passwordSchema, z.literal("")]).optional(),
    });
    return schema;
}

export type UserFormValues = {
    name: string;
    email: string;
    role: "SUPER" | "ADMIN" | "USER";
    password: string;
};

function getSchema(
    t: (k: string) => string,
    mode: "create" | "edit",
    allowedRoles: ReadonlyArray<"ADMIN" | "USER">
) {
    return buildSchema(t, mode, allowedRoles);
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
    const { t } = useI18n();
    const { user } = useAuth();
    const allowedRoles = useMemo<ReadonlyArray<"ADMIN" | "USER">>(() => {
        if (user?.role === "SUPER") return ["ADMIN", "USER"] as const;
        return ["USER"] as const;
    }, [user?.role]);
    const schema = useMemo(() => getSchema(t, mode, allowedRoles), [t, mode, allowedRoles]);

    const form = useForm<UserFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            email: "",
            role: "USER",
            password: "",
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
                            <FormLabel>
                                {t("users_ui.form.name_label")}
                            </FormLabel>
                            <FormControl>
                                <Input
                                    placeholder={t(
                                        "users_ui.form.name_placeholder"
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
                            <FormLabel>
                                {t("users_ui.form.email_label")}
                            </FormLabel>
                            <FormControl>
                                <Input
                                    type="email"
                                    placeholder={t(
                                        "users_ui.form.email_placeholder"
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
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                {t("users_ui.form.role_label")}
                            </FormLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                defaultValue="USER"
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue
                                            placeholder={t(
                                                "users_ui.form.role_placeholder"
                                            )}
                                        />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {allowedRoles.includes("ADMIN") ? (
                                        <SelectItem value="ADMIN">
                                            {t("users_ui.form.role_admin")}
                                        </SelectItem>
                                    ) : null}
                                    <SelectItem value="USER">
                                        {t("users_ui.form.role_user")}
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
                                {t("users_ui.form.password_label")}{" "}
                                <span className="text-xs text-muted-foreground">
                                    {mode === "edit"
                                        ? t("users_ui.form.password_hint_edit", {
                                              defaultValue:
                                                  "Laissez vide pour conserver le mot de passe actuel.",
                                          })
                                        : t(
                                              "users_ui.form.password_hint_create",
                                              {
                                                  defaultValue:
                                                      "Doit contenir 8 caract\u00e8res, dont majuscule, minuscule et chiffre.",
                                              }
                                          )}
                                </span>
                            </FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    autoComplete={
                                        mode === "create"
                                            ? "new-password"
                                            : "off"
                                    }
                                    placeholder={t(
                                        "users_ui.form.password_placeholder",
                                        {
                                            defaultValue:
                                                "Mot de passe s\u00e9curis\u00e9",
                                        }
                                    )}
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
                    {isSubmitting
                        ? t("users_ui.form.saving")
                        : submitLabel ??
                          (mode === "create"
                              ? t("users_ui.form.submit_create")
                              : t("users_ui.form.submit_save"))}
                </Button>
            </form>
        </Form>
    );
}
