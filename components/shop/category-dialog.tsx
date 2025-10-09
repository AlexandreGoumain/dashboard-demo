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
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/lib/types/shop";
import { useEffect, useState } from "react";

interface CategoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode: "create" | "edit";
    category?: Category | null;
    onSubmit: (data: CategoryFormData) => void;
    isLoading?: boolean;
}

export interface CategoryFormData {
    name: string;
    description: string;
}

export function CategoryDialog({
    open,
    onOpenChange,
    mode,
    category,
    onSubmit,
    isLoading = false,
}: CategoryDialogProps) {
    const [formData, setFormData] = useState<CategoryFormData>({
        name: "",
        description: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (open && mode === "edit" && category) {
            setFormData({
                name: category.name,
                description: category.description,
            });
        } else if (open && mode === "create") {
            setFormData({
                name: "",
                description: "",
            });
        }
        setErrors({});
    }, [open, mode, category]);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Le nom est requis";
        }

        if (!formData.description.trim()) {
            newErrors.description = "La description est requise";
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
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {mode === "create"
                            ? "Créer une nouvelle catégorie"
                            : `Modifier : ${category?.name || ""}`}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Ajoutez une nouvelle catégorie pour organiser vos produits"
                            : "Modifiez les informations de la catégorie"}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Nom de la catégorie{" "}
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
                            placeholder="Ex: Électronique, Vêtements..."
                            className={errors.name ? "border-destructive" : ""}
                        />
                        {errors.name && (
                            <p className="text-xs text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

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
                            placeholder="Décrivez la catégorie..."
                            rows={4}
                            className={errors.description ? "border-destructive" : ""}
                        />
                        {errors.description && (
                            <p className="text-xs text-destructive">
                                {errors.description}
                            </p>
                        )}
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
                              ? "Créer la catégorie"
                              : "Mettre à jour"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
