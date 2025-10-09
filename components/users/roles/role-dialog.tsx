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
import type { Permission, Role } from "./types";
import { PermissionSelector } from "./permission-selector";
import { useEffect, useState } from "react";

interface RoleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode: "create" | "edit";
    role?: Role | null;
    allPermissions: Permission[];
    onSubmit: (data: {
        name: string;
        description: string;
        permissions: string[];
    }) => void;
    isLoading?: boolean;
}

export function RoleDialog({
    open,
    onOpenChange,
    mode,
    role,
    allPermissions,
    onSubmit,
    isLoading = false,
}: RoleDialogProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
        []
    );
    const [errors, setErrors] = useState<{
        name?: string;
        description?: string;
    }>({});

    // Réinitialiser le formulaire quand le dialogue s'ouvre/ferme ou quand le rôle change
    useEffect(() => {
        if (open && mode === "edit" && role) {
            setName(role.name);
            setDescription(role.description);
            setSelectedPermissions(role.permissions.map((p) => p.id));
        } else if (open && mode === "create") {
            setName("");
            setDescription("");
            setSelectedPermissions([]);
        }
        setErrors({});
    }, [open, mode, role]);

    const validate = () => {
        const newErrors: { name?: string; description?: string } = {};

        if (!name.trim()) {
            newErrors.name = "Le nom du rôle est requis";
        } else if (name.length < 3) {
            newErrors.name = "Le nom doit contenir au moins 3 caractères";
        }

        if (description && description.length > 500) {
            newErrors.description =
                "La description ne peut pas dépasser 500 caractères";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validate()) return;

        onSubmit({
            name: name.trim(),
            description: description.trim(),
            permissions: selectedPermissions,
        });
    };

    const handlePermissionToggle = (permissionId: string) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleSelectAll = () => {
        setSelectedPermissions(allPermissions.map((p) => p.id));
    };

    const handleDeselectAll = () => {
        setSelectedPermissions([]);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>
                        {mode === "create"
                            ? "Créer un nouveau rôle"
                            : `Modifier le rôle : ${role?.name || ""}`}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Définissez le nom, la description et les permissions du nouveau rôle."
                            : "Modifiez les informations et les permissions du rôle."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto space-y-6 py-4">
                    {/* Informations de base */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Nom du rôle{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (errors.name) {
                                        setErrors({ ...errors, name: undefined });
                                    }
                                }}
                                placeholder="Ex: Manager, Modérateur, Support..."
                                disabled={
                                    mode === "edit" &&
                                    role &&
                                    ["Admin", "Manager", "Utilisateur"].includes(
                                        role.name
                                    )
                                }
                                className={errors.name ? "border-destructive" : ""}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                            {mode === "edit" &&
                                role &&
                                ["Admin", "Manager", "Utilisateur"].includes(
                                    role.name
                                ) && (
                                    <p className="text-xs text-muted-foreground">
                                        Le nom des rôles système ne peut pas être
                                        modifié
                                    </p>
                                )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Description
                                <span className="text-xs text-muted-foreground ml-2">
                                    (optionnel)
                                </span>
                            </Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => {
                                    setDescription(e.target.value);
                                    if (errors.description) {
                                        setErrors({
                                            ...errors,
                                            description: undefined,
                                        });
                                    }
                                }}
                                placeholder="Décrivez le rôle et ses responsabilités..."
                                rows={3}
                                className={
                                    errors.description ? "border-destructive" : ""
                                }
                            />
                            {errors.description && (
                                <p className="text-xs text-destructive">
                                    {errors.description}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {description.length} / 500 caractères
                            </p>
                        </div>
                    </div>

                    {/* Sélecteur de permissions */}
                    <div className="border rounded-lg p-4">
                        <PermissionSelector
                            permissions={allPermissions}
                            selectedPermissions={selectedPermissions}
                            onPermissionToggle={handlePermissionToggle}
                            onSelectAll={handleSelectAll}
                            onDeselectAll={handleDeselectAll}
                            showSearch={true}
                            showCategorySelection={true}
                        />
                    </div>
                </div>

                <DialogFooter className="border-t pt-4">
                    <div className="flex items-center justify-between w-full">
                        <p className="text-xs text-muted-foreground">
                            {selectedPermissions.length} permission
                            {selectedPermissions.length > 1 ? "s" : ""}{" "}
                            sélectionnée
                            {selectedPermissions.length > 1 ? "s" : ""}
                        </p>
                        <div className="flex gap-2">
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
                                disabled={isLoading || !name.trim()}
                            >
                                {isLoading
                                    ? mode === "create"
                                        ? "Création..."
                                        : "Mise à jour..."
                                    : mode === "create"
                                      ? "Créer le rôle"
                                      : "Mettre à jour"}
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
