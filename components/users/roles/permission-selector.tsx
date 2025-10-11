"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Permission } from "./types";
import {
    CheckCircle2,
    Circle,
    Filter,
    Search,
    X,
    CheckSquare,
    Square,
} from "lucide-react";
import { useMemo, useState } from "react";

interface PermissionSelectorProps {
    permissions: Permission[];
    selectedPermissions: string[];
    onPermissionToggle: (permissionId: string) => void;
    onSelectAll?: () => void;
    onDeselectAll?: () => void;
    showSearch?: boolean;
    showCategorySelection?: boolean;
}

export function PermissionSelector({
    permissions,
    selectedPermissions,
    onPermissionToggle,
    onSelectAll,
    onDeselectAll,
    showSearch = true,
    showCategorySelection = true,
}: PermissionSelectorProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");

    // Grouper les permissions par catégorie
    const groupedPermissions = useMemo(() => {
        return permissions.reduce(
            (acc, permission) => {
                if (!acc[permission.category]) {
                    acc[permission.category] = [];
                }
                acc[permission.category].push(permission);
                return acc;
            },
            {} as Record<string, Permission[]>
        );
    }, [permissions]);

    // Filtrer les permissions par recherche
    const filteredPermissions = useMemo(() => {
        if (!searchQuery) return permissions;

        const query = searchQuery.toLowerCase();
        return permissions.filter(
            (p) =>
                p.name.toLowerCase().includes(query) ||
                p.description.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query)
        );
    }, [permissions, searchQuery]);

    // Obtenir les permissions pour la catégorie sélectionnée
    const displayedPermissions = useMemo(() => {
        if (selectedCategory === "all") {
            return filteredPermissions;
        }
        return filteredPermissions.filter(
            (p) => p.category === selectedCategory
        );
    }, [filteredPermissions, selectedCategory]);

    // Grouper les permissions affichées
    const displayedGrouped = useMemo(() => {
        return displayedPermissions.reduce(
            (acc, permission) => {
                if (!acc[permission.category]) {
                    acc[permission.category] = [];
                }
                acc[permission.category].push(permission);
                return acc;
            },
            {} as Record<string, Permission[]>
        );
    }, [displayedPermissions]);

    const categories = Object.keys(groupedPermissions);
    const allCount = permissions.length;
    const selectedCount = selectedPermissions.length;

    // Calculer les stats par catégorie
    const categoryStats = useMemo(() => {
        return Object.entries(groupedPermissions).reduce(
            (acc, [category, perms]) => {
                const total = perms.length;
                const selected = perms.filter((p) =>
                    selectedPermissions.includes(p.id)
                ).length;
                acc[category] = { total, selected };
                return acc;
            },
            {} as Record<string, { total: number; selected: number }>
        );
    }, [groupedPermissions, selectedPermissions]);

    const handleCategorySelectAll = (category: string) => {
        const categoryPerms = groupedPermissions[category];
        const allSelected = categoryPerms.every((p) =>
            selectedPermissions.includes(p.id)
        );

        if (allSelected) {
            // Déselectionner tous
            categoryPerms.forEach((p) => {
                if (selectedPermissions.includes(p.id)) {
                    onPermissionToggle(p.id);
                }
            });
        } else {
            // Sélectionner tous
            categoryPerms.forEach((p) => {
                if (!selectedPermissions.includes(p.id)) {
                    onPermissionToggle(p.id);
                }
            });
        }
    };

    return (
        <div className="space-y-4">
            {/* Header avec recherche et actions */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <p className="text-sm font-medium">
                            Sélection des permissions
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {selectedCount} / {allCount} permissions sélectionnées
                        </p>
                    </div>
                    {(onSelectAll || onDeselectAll) && (
                        <div className="flex gap-2">
                            {onSelectAll && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={onSelectAll}
                                >
                                    <CheckSquare className="mr-1.5 h-3.5 w-3.5" />
                                    Tout sélectionner
                                </Button>
                            )}
                            {onDeselectAll && selectedCount > 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={onDeselectAll}
                                >
                                    <Square className="mr-1.5 h-3.5 w-3.5" />
                                    Tout désélectionner
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                {showSearch && (
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher une permission..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-9"
                        />
                        {searchQuery && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="absolute right-1 top-1/2 -translate-y-1/2"
                                onClick={() => setSearchQuery("")}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {/* Tabs par catégorie */}
            {showCategorySelection && categories.length > 0 && (
                <Tabs
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                    className="w-full"
                >
                    <TabsList className="w-full justify-start h-auto flex-wrap">
                        <TabsTrigger value="all" className="text-xs gap-1.5">
                            <Filter className="h-3 w-3" />
                            Toutes
                            <Badge variant="secondary" className="ml-1">
                                {allCount}
                            </Badge>
                        </TabsTrigger>
                        {categories.map((category) => {
                            const stats = categoryStats[category];
                            return (
                                <TabsTrigger
                                    key={category}
                                    value={category}
                                    className="text-xs gap-1.5"
                                >
                                    {category}
                                    <Badge variant="secondary" className="ml-1">
                                        {stats.selected}/{stats.total}
                                    </Badge>
                                </TabsTrigger>
                            );
                        })}
                    </TabsList>

                    <TabsContent value={selectedCategory} className="mt-4">
                        <ScrollArea className="h-[400px] pr-4">
                            <div className="space-y-6">
                                {Object.entries(displayedGrouped).map(
                                    ([category, categoryPermissions]) => {
                                        const stats = categoryStats[category];
                                        const allSelected =
                                            categoryPermissions.every((p) =>
                                                selectedPermissions.includes(p.id)
                                            );

                                        return (
                                            <div
                                                key={category}
                                                className="space-y-3"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="space-y-0.5">
                                                        <h4 className="text-sm font-medium">
                                                            {category}
                                                        </h4>
                                                        <p className="text-xs text-muted-foreground">
                                                            {stats.selected} /{" "}
                                                            {stats.total}{" "}
                                                            sélectionnée
                                                            {stats.total > 1
                                                                ? "s"
                                                                : ""}
                                                        </p>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleCategorySelectAll(
                                                                category
                                                            )
                                                        }
                                                    >
                                                        {allSelected ? (
                                                            <>
                                                                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                                                Désélectionner
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Circle className="mr-1.5 h-3.5 w-3.5" />
                                                                Sélectionner tout
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>

                                                <div className="space-y-2">
                                                    {categoryPermissions.map(
                                                        (permission) => {
                                                            const isSelected =
                                                                selectedPermissions.includes(
                                                                    permission.id
                                                                );
                                                            const Icon =
                                                                permission.icon;

                                                            return (
                                                                <div
                                                                    key={
                                                                        permission.id
                                                                    }
                                                                    className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                                                                        isSelected
                                                                            ? "border-primary bg-primary/5"
                                                                            : "border-border hover:border-primary/50"
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                        <div
                                                                            className={`rounded-md p-1.5 ${
                                                                                isSelected
                                                                                    ? "bg-primary/10 text-primary"
                                                                                    : "bg-muted text-muted-foreground"
                                                                            }`}
                                                                        >
                                                                            <Icon className="h-3.5 w-3.5" />
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <div className="font-medium text-sm truncate">
                                                                                {
                                                                                    permission.name
                                                                                }
                                                                            </div>
                                                                            <div className="text-xs text-muted-foreground line-clamp-1">
                                                                                {
                                                                                    permission.description
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <Switch
                                                                        checked={
                                                                            isSelected
                                                                        }
                                                                        onCheckedChange={() =>
                                                                            onPermissionToggle(
                                                                                permission.id
                                                                            )
                                                                        }
                                                                    />
                                                                </div>
                                                            );
                                                        }
                                                    )}
                                                </div>

                                                <Separator />
                                            </div>
                                        );
                                    }
                                )}

                                {displayedPermissions.length === 0 && (
                                    <div className="text-center py-12">
                                        <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                                            <Search className="h-6 w-6 text-muted-foreground" />
                                        </div>
                                        <p className="text-sm font-medium">
                                            Aucune permission trouvée
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Essayez avec d&apos;autres termes de
                                            recherche
                                        </p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </TabsContent>
                </Tabs>
            )}
        </div>
    );
}
