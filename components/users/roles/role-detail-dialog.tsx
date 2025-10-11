"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Role } from "./types";
import {
    Calendar,
    CheckCircle2,
    Edit,
    Shield,
    Users,
    XCircle,
} from "lucide-react";
import { useMemo } from "react";

interface RoleDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    role: Role | null;
    onEdit?: (role: Role) => void;
}

export function RoleDetailDialog({
    open,
    onOpenChange,
    role,
    onEdit,
}: RoleDetailDialogProps) {
    // Grouper les permissions par catégorie
    const groupedPermissions = useMemo(() => {
        if (!role) return {};

        return role.permissions.reduce(
            (acc, permission) => {
                if (!acc[permission.category]) {
                    acc[permission.category] = [];
                }
                acc[permission.category].push(permission);
                return acc;
            },
            {} as Record<string, typeof role.permissions>
        );
    }, [role]);

    if (!role) return null;

    const isSystemRole = ["Admin", "Manager", "Utilisateur"].includes(
        role.name
    );

    const formattedDate = new Date(role.createdAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div
                                className={`mt-0.5 rounded-lg p-2.5 ${
                                    role.name === "Admin"
                                        ? "bg-destructive/10 text-destructive"
                                        : role.name === "Manager"
                                          ? "bg-primary/10 text-primary"
                                          : "bg-muted text-muted-foreground"
                                }`}
                            >
                                <Shield className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <DialogTitle className="text-2xl flex items-center gap-2 flex-wrap">
                                    {role.name}
                                    {isSystemRole && (
                                        <Badge variant="secondary">
                                            Rôle système
                                        </Badge>
                                    )}
                                </DialogTitle>
                                <DialogDescription className="mt-1.5">
                                    {role.description || "Aucune description"}
                                </DialogDescription>
                            </div>
                        </div>
                        {onEdit && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    onEdit(role);
                                    onOpenChange(false);
                                }}
                            >
                                <Edit className="mr-1.5 h-3.5 w-3.5" />
                                Modifier
                            </Button>
                        )}
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto space-y-6 py-4">
                    {/* Statistiques */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="border rounded-lg p-4 space-y-2">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Users className="h-4 w-4" />
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    Utilisateurs
                                </span>
                            </div>
                            <p className="text-2xl font-bold">{role.userCount}</p>
                            <p className="text-xs text-muted-foreground">
                                {role.userCount === 0
                                    ? "Aucun utilisateur"
                                    : role.userCount === 1
                                      ? "utilisateur assigné"
                                      : "utilisateurs assignés"}
                            </p>
                        </div>

                        <div className="border rounded-lg p-4 space-y-2">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Shield className="h-4 w-4" />
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    Permissions
                                </span>
                            </div>
                            <p className="text-2xl font-bold">
                                {role.permissions.length}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                sur {Object.keys(groupedPermissions).length}{" "}
                                catégorie
                                {Object.keys(groupedPermissions).length > 1
                                    ? "s"
                                    : ""}
                            </p>
                        </div>

                        <div className="border rounded-lg p-4 space-y-2">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    Création
                                </span>
                            </div>
                            <p className="text-xs font-semibold leading-relaxed mt-2">
                                {formattedDate}
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Liste des permissions par catégorie */}
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold mb-1">
                                Permissions détaillées
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Liste complète des permissions assignées à ce rôle
                            </p>
                        </div>

                        {role.permissions.length === 0 ? (
                            <div className="border rounded-lg p-8 text-center">
                                <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                                    <XCircle className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <p className="text-sm font-medium">
                                    Aucune permission
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Ce rôle n&apos;a aucune permission assignée
                                </p>
                            </div>
                        ) : (
                            <ScrollArea className="h-[400px] pr-4">
                                <div className="space-y-6">
                                    {Object.entries(groupedPermissions).map(
                                        ([category, permissions]) => (
                                            <div
                                                key={category}
                                                className="space-y-3"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="space-y-0.5">
                                                        <h4 className="text-sm font-medium flex items-center gap-2">
                                                            {category}
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-xs"
                                                            >
                                                                {permissions.length}
                                                            </Badge>
                                                        </h4>
                                                    </div>
                                                </div>

                                                <div className="grid gap-2">
                                                    {permissions.map(
                                                        (permission) => {
                                                            const Icon =
                                                                permission.icon;
                                                            return (
                                                                <div
                                                                    key={
                                                                        permission.id
                                                                    }
                                                                    className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                                                                >
                                                                    <div className="rounded-md p-1.5 bg-primary/10 text-primary">
                                                                        <Icon className="h-3.5 w-3.5" />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-medium text-sm">
                                                                                {
                                                                                    permission.name
                                                                                }
                                                                            </span>
                                                                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                                                                        </div>
                                                                        <p className="text-xs text-muted-foreground mt-0.5">
                                                                            {
                                                                                permission.description
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                    )}
                                                </div>

                                                <Separator />
                                            </div>
                                        )
                                    )}
                                </div>
                            </ScrollArea>
                        )}
                    </div>

                    {/* Catégories d&apos;accès */}
                    <div className="border rounded-lg p-4 bg-muted/50">
                        <h4 className="text-sm font-medium mb-3">
                            Catégories d&apos;accès
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {Object.keys(groupedPermissions).length === 0 ? (
                                <p className="text-xs text-muted-foreground">
                                    Aucune catégorie
                                </p>
                            ) : (
                                Object.entries(groupedPermissions).map(
                                    ([category, permissions]) => (
                                        <Badge
                                            key={category}
                                            variant="outline"
                                            className="gap-1.5"
                                        >
                                            {category}
                                            <span className="text-xs text-muted-foreground">
                                                ({permissions.length})
                                            </span>
                                        </Badge>
                                    )
                                )
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
