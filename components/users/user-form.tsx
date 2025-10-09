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

function buildSchema(t: (k: string) => string, mode: "create" | "edit") {
    const schema = z.object({
        name: z.string().min(2, t("users_ui.form.errors.name_min")),
        email: z.string().email(t("users_ui.form.errors.email_invalid")),
        role: z.enum(["ADMIN", "USER"] as const),
        password: z
            .string()
            .min(8, t("users_ui.form.errors.password_min"))
            .optional(),
    });
    return schema.superRefine((data, ctx) => {
        if (mode === "create" && !data.password) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t("users_ui.form.errors.password_required"),
                path: ["password"],
            });
        }
    });
}

export type UserFormValues = {
    name: string;
    email: string;
    role: "ADMIN" | "USER";
    password?: string;
};

function getSchema(t: (k: string) => string, mode: "create" | "edit") {
    return buildSchema(t, mode);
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
    const schema = useMemo(() => getSchema(t, mode), [t, mode]);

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
                                    <SelectItem value="ADMIN">
                                        {t("users_ui.form.role_admin")}
                                    </SelectItem>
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
                                {mode === "edit" ? (
                                    <span className="text-xs text-muted-foreground">
                                        {t("users_ui.form.password_hint_edit")}
                                    </span>
                                ) : null}
                            </FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    placeholder={t(
                                        "users_ui.form.password_placeholder"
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
