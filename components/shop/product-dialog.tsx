"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";
import type { Category, Product, ProductStatus } from "@/lib/types/shop";
import { useEffect, useState } from "react";

interface ProductDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode: "create" | "edit";
    product?: Product | null;
    categories: Category[];
    onSubmit: (data: ProductFormData) => void;
    isLoading?: boolean;
}

export interface ProductFormData {
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    categoryId: string;
    stock: number;
    status: ProductStatus;
    featured: boolean;
}

export function ProductDialog({
    open,
    onOpenChange,
    mode,
    product,
    categories,
    onSubmit,
    isLoading = false,
}: ProductDialogProps) {
    const [formData, setFormData] = useState<ProductFormData>({
        name: "",
        description: "",
        price: 0,
        compareAtPrice: undefined,
        categoryId: "",
        stock: 0,
        status: "draft",
        featured: false,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (open && mode === "edit" && product) {
            setFormData({
                name: product.name,
                description: product.description,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                categoryId: product.categoryId,
                stock: product.stock,
                status: product.status,
                featured: product.featured,
            });
        } else if (open && mode === "create") {
            setFormData({
                name: "",
                description: "",
                price: 0,
                compareAtPrice: undefined,
                categoryId: categories[0]?.id || "",
                stock: 0,
                status: "draft",
                featured: false,
            });
        }
        setErrors({});
    }, [open, mode, product, categories]);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Le nom est requis";
        }

        if (!formData.description.trim()) {
            newErrors.description = "La description est requise";
        }

        if (formData.price <= 0) {
            newErrors.price = "Le prix doit être supérieur à 0";
        }

        if (
            formData.compareAtPrice &&
            formData.compareAtPrice <= formData.price
        ) {
            newErrors.compareAtPrice =
                "Le prix comparé doit être supérieur au prix";
        }

        if (!formData.categoryId) {
            newErrors.categoryId = "La catégorie est requise";
        }

        if (formData.stock < 0) {
            newErrors.stock = "Le stock ne peut pas être négatif";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;
        onSubmit(formData);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {mode === "create"
                            ? "Créer un nouveau produit"
                            : `Modifier : ${product?.name || ""}`}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Ajoutez un nouveau produit à votre catalogue"
                            : "Modifiez les informations du produit"}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Nom */}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Nom du produit{" "}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => {
                                setFormData({ ...formData, name: e.target.value });
                                if (errors.name) {
                                    setErrors({ ...errors, name: "" });
                                }
                            }}
                            placeholder="Ex: iPhone 15 Pro"
                            className={errors.name ? "border-destructive" : ""}
                        />
                        {errors.name && (
                            <p className="text-xs text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description">
                            Description{" "}
                            <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => {
                                setFormData({
                                    ...formData,
                                    description: e.target.value,
                                });
                                if (errors.description) {
                                    setErrors({ ...errors, description: "" });
                                }
                            }}
                            placeholder="Décrivez le produit..."
                            rows={4}
                            className={errors.description ? "border-destructive" : ""}
                        />
                        {errors.description && (
                            <p className="text-xs text-destructive">
                                {errors.description}
                            </p>
                        )}
                    </div>

                    {/* Prix */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="price">
                                Prix (€) <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.price}
                                onChange={(e) => {
                                    setFormData({
                                        ...formData,
                                        price: parseFloat(e.target.value) || 0,
                                    });
                                    if (errors.price) {
                                        setErrors({ ...errors, price: "" });
                                    }
                                }}
                                className={errors.price ? "border-destructive" : ""}
                            />
                            {errors.price && (
                                <p className="text-xs text-destructive">
                                    {errors.price}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="compareAtPrice">
                                Prix comparé (€){" "}
                                <span className="text-xs text-muted-foreground">
                                    (optionnel)
                                </span>
                            </Label>
                            <Input
                                id="compareAtPrice"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.compareAtPrice || ""}
                                onChange={(e) => {
                                    setFormData({
                                        ...formData,
                                        compareAtPrice:
                                            parseFloat(e.target.value) || undefined,
                                    });
                                    if (errors.compareAtPrice) {
                                        setErrors({ ...errors, compareAtPrice: "" });
                                    }
                                }}
                                placeholder="Prix avant promo"
                                className={
                                    errors.compareAtPrice ? "border-destructive" : ""
                                }
                            />
                            {errors.compareAtPrice && (
                                <p className="text-xs text-destructive">
                                    {errors.compareAtPrice}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Catégorie et Stock */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="categoryId">
                                Catégorie{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Select
                                value={formData.categoryId}
                                onValueChange={(value) => {
                                    setFormData({ ...formData, categoryId: value });
                                    if (errors.categoryId) {
                                        setErrors({ ...errors, categoryId: "" });
                                    }
                                }}
                            >
                                <SelectTrigger
                                    className={
                                        errors.categoryId ? "border-destructive" : ""
                                    }
                                >
                                    <SelectValue placeholder="Sélectionnez" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.categoryId && (
                                <p className="text-xs text-destructive">
                                    {errors.categoryId}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="stock">Stock</Label>
                            <Input
                                id="stock"
                                type="number"
                                min="0"
                                value={formData.stock}
                                onChange={(e) => {
                                    setFormData({
                                        ...formData,
                                        stock: parseInt(e.target.value) || 0,
                                    });
                                    if (errors.stock) {
                                        setErrors({ ...errors, stock: "" });
                                    }
                                }}
                                className={errors.stock ? "border-destructive" : ""}
                            />
                            {errors.stock && (
                                <p className="text-xs text-destructive">
                                    {errors.stock}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Statut */}
                    <div className="space-y-2">
                        <Label htmlFor="status">Statut</Label>
                        <Select
                            value={formData.status}
                            onValueChange={(value: ProductStatus) =>
                                setFormData({ ...formData, status: value })
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Actif</SelectItem>
                                <SelectItem value="draft">Brouillon</SelectItem>
                                <SelectItem value="archived">Archivé</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Mis en avant */}
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label htmlFor="featured">Mettre en avant</Label>
                            <p className="text-xs text-muted-foreground">
                                Afficher ce produit sur la page d&apos;accueil
                            </p>
                        </div>
                        <Switch
                            id="featured"
                            checked={formData.featured}
                            onCheckedChange={(checked) =>
                                setFormData({ ...formData, featured: checked })
                            }
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                    >
                        Annuler
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading
                            ? mode === "create"
                                ? "Création..."
                                : "Mise à jour..."
                            : mode === "create"
                              ? "Créer le produit"
                              : "Mettre à jour"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
