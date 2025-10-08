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
import type { ProductCategory, ProductStatus } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const productSchema = z.object({
    name: z.string().min(2, "Le nom doit contenir au moins 2 caracteres"),
    sku: z.string().min(3, "Le SKU doit contenir au moins 3 caracteres"),
    description: z
        .string()
        .max(500, "La description est trop longue")
        .optional()
        .or(z.literal("")),
    price: z.coerce.number().min(0, "Le prix doit etre positif"),
    cost: z.coerce.number().min(0, "Le cout doit etre positif"),
    stock: z.coerce.number().int().min(0, "Le stock doit etre positif"),
    status: z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"] as const),
    categoryId: z
        .string({ required_error: "La categorie est requise" })
        .min(1, "La categorie est requise"),
});

export type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
    mode: "create" | "edit";
    categories: ProductCategory[];
    defaultValues?: Partial<ProductFormValues>;
    onSubmit: (values: ProductFormValues) => Promise<void> | void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

const statusLabels: Record<ProductStatus, string> = {
    ACTIVE: "Actif",
    INACTIVE: "Inactif",
    OUT_OF_STOCK: "Rupture",
};

export function ProductForm({
    mode,
    categories,
    defaultValues,
    onSubmit,
    isSubmitting = false,
    submitLabel = mode === "create" ? "Ajouter" : "Sauvegarder",
}: ProductFormProps) {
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

    return (
        <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nom du produit</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Pack Premium"
                                        {...field}
                                    />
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
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Description du produit"
                                    rows={3}
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid gap-4 md:grid-cols-3">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Prix de vente (EUR)</FormLabel>
                                <FormControl>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        {...field}
                                    />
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
                                <FormLabel>Cout (EUR)</FormLabel>
                                <FormControl>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormItem>
                        <FormLabel>Marge estimee</FormLabel>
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
                                <FormLabel>Stock</FormLabel>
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
                                <FormLabel>Statut</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selectionnez un statut" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {(
                                            Object.keys(
                                                statusLabels
                                            ) as ProductStatus[]
                                        ).map((status) => (
                                            <SelectItem
                                                key={status}
                                                value={status}
                                            >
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
                                <FormLabel>Categorie</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={!hasCategories}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selectionnez une categorie" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                        {!hasCategories ? (
                                            <SelectItem value="" disabled>
                                                Aucune categorie disponible
                                            </SelectItem>
                                        ) : null}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || !hasCategories}
                >
                    {isSubmitting ? "Enregistrement..." : submitLabel}
                </Button>
            </form>
        </Form>
    );
}
