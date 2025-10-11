"use client";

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
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/components/providers/i18n-provider";
import type { ProductCategory, ProductStatus } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export type ProductFormValues = {
    name: string;
    sku: string;
    description?: string;
    price: number;
    cost: number;
    stock: number;
    status: ProductStatus;
    categoryId: string;
};

interface ProductFormProps {
    mode: "create" | "edit";
    categories: ProductCategory[];
    defaultValues?: Partial<ProductFormValues>;
    onSubmit: (values: ProductFormValues) => Promise<void> | void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

export function ProductForm({
    mode,
    categories,
    defaultValues,
    onSubmit,
    isSubmitting = false,
    submitLabel,
}: ProductFormProps) {
    const { t } = useI18n();

    const productSchema = z.object({
        name: z
            .string()
            .min(2, t("common.products.form.name_min", { defaultValue: "Le nom doit contenir au moins 2 caracteres" })),
        sku: z
            .string()
            .min(3, t("common.products.form.sku_min", { defaultValue: "Le SKU doit contenir au moins 3 caracteres" })),
        description: z
            .string()
            .max(500, t("common.products.form.desc_too_long", { defaultValue: "La description est trop longue" }))
            .optional()
            .or(z.literal("")),
        price: z.coerce
            .number()
            .gt(0, t("common.products.form.price_positive", { defaultValue: "Le prix doit etre strictement positif" })),
        cost: z.coerce
            .number()
            .gt(0, t("common.products.form.cost_positive", { defaultValue: "Le cout doit etre strictement positif" })),
        stock: z.coerce
            .number()
            .int()
            .min(0, t("common.products.form.stock_positive", { defaultValue: "Le stock doit etre positif" })),
        status: z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"] as const),
        categoryId: z
            .string({ required_error: t("common.products.form.category_required", { defaultValue: "La categorie est requise" }) })
            .min(1, t("common.products.form.category_required", { defaultValue: "La categorie est requise" })),
    });

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: "",
            sku: "",
            description: "",
            price: 0,
            cost: 0,
            stock: 0,
            status: "ACTIVE",
            categoryId: defaultValues?.categoryId ?? "",
            ...defaultValues,
        },
    });

    const hasCategories = categories.length > 0;

    useEffect(() => {
        if (hasCategories && !form.getValues("categoryId")) {
            form.setValue("categoryId", categories[0]!.id);
        }
    }, [categories, form, hasCategories]);

    const watchPrice = form.watch("price");
    const watchCost = form.watch("cost");

    const margin = useMemo(() => {
        if (!watchCost) return 0;
        return watchPrice - watchCost;
    }, [watchCost, watchPrice]);

    const statusLabels: Record<ProductStatus, string> = {
        ACTIVE: t("common.products.status.active", { defaultValue: "Actif" }),
        INACTIVE: t("common.products.status.inactive", { defaultValue: "Inactif" }),
        OUT_OF_STOCK: t("common.products.status.oos", { defaultValue: "Rupture" }),
    };

    const defaultSubmitLabel = submitLabel ?? (mode === "create"
        ? t("common.products.form.submit_add", { defaultValue: "Ajouter" })
        : t("common.preferences.save", { defaultValue: "Sauvegarder" }));

    return (
        <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.name_label", { defaultValue: "Nom du produit" })}</FormLabel>
                                <FormControl>
                                    <Input placeholder={t("common.products.form.name_placeholder", { defaultValue: "Pack Premium" })} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="sku"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>SKU</FormLabel>
                                <FormControl>
                                    <Input placeholder="SKU-001" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem className="md:col-span-2">
                                <FormLabel>{t("common.products.form.desc_label", { defaultValue: "Description" })}</FormLabel>
                                <FormControl>
                                    <Textarea rows={3} placeholder={t("common.products.form.desc_placeholder", { defaultValue: "Caractéristiques, bénéfices..." })} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.price_label", { defaultValue: "Prix (EUR)" })}</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.01" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="cost"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.cost_label", { defaultValue: "Cout (EUR)" })}</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.01" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormItem>
                        <FormLabel>{t("common.products.form.margin_label", { defaultValue: "Marge estimée" })}</FormLabel>
                        <div className="flex h-10 items-center rounded-md border border-dashed border-border px-3 text-sm text-muted-foreground">
                            {margin.toFixed(2)} EUR
                        </div>
                    </FormItem>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <FormField
                        control={form.control}
                        name="stock"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.stock_label", { defaultValue: "Stock" })}</FormLabel>
                                <FormControl>
                                    <Input type="number" step="1" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.status_label", { defaultValue: "Statut" })}</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t("common.products.form.status_placeholder", { defaultValue: "Sélectionnez un statut" })} />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {(Object.keys(statusLabels) as ProductStatus[]).map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {statusLabels[status]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="categoryId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t("common.products.form.category_label", { defaultValue: "Categorie" })}</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!hasCategories}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t("common.products.form.category_placeholder", { defaultValue: "Sélectionnez une categorie" })} />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem key={category.id} value={category.id}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                        {!hasCategories ? (
                                            <SelectItem value="" disabled>
                                                {t("common.products.form.category_empty", { defaultValue: "Aucune categorie disponible" })}
                                            </SelectItem>
                                        ) : null}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting || !hasCategories}>
                    {isSubmitting
                        ? t("common.account.saving", { defaultValue: "Enregistrement..." })
                        : (defaultSubmitLabel)}
                </Button>
            </form>
        </Form>
    );
}
