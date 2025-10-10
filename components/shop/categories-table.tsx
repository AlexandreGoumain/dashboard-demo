"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { Category } from "@/lib/types/shop";
import { Edit, Eye, MoreVertical, Package, Trash2 } from "lucide-react";

interface CategoriesTableProps {
    categories: Category[];
    isLoading?: boolean;
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
    onViewProducts: (category: Category) => void;
}

export function CategoriesTable({
    categories,
    isLoading = false,
    onEdit,
    onDelete,
    onViewProducts,
}: CategoriesTableProps) {
    if (isLoading) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div
                        key={index}
                        className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse"
                    >
                        <div className="w-12 h-12 bg-muted rounded-lg" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-1/3" />
                            <div className="h-3 bg-muted rounded w-2/3" />
                        </div>
                        <div className="w-16 h-6 bg-muted rounded" />
                        <div className="w-8 h-8 bg-muted rounded" />
                    </div>
                ))}
            </div>
        );
    }

    if (categories.length === 0) {
        return (
            <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">
                    Aucune catégorie trouvée
                </h3>
                <p className="text-muted-foreground">
                    Essayez avec d&apos;autres termes de recherche ou créez une
                    nouvelle catégorie.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Catégorie</TableHead>
                        <TableHead className="hidden md:table-cell">
                            Description
                        </TableHead>
                        <TableHead className="text-center">Produits</TableHead>
                        <TableHead className="hidden sm:table-cell">
                            Slug
                        </TableHead>
                        <TableHead className="w-[70px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.map((category) => (
                        <TableRow key={category.id} className="group">
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg p-2 bg-primary/10 text-primary">
                                        <Package className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {category.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground md:hidden">
                                            {category.description.length > 50
                                                ? `${category.description.substring(
                                                      0,
                                                      50
                                                  )}...`
                                                : category.description}
                                        </p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                    {category.description}
                                </p>
                            </TableCell>
                            <TableCell className="text-center">
                                <Badge variant="secondary">
                                    {category.productCount}
                                </Badge>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                                <Badge variant="outline" className="text-xs">
                                    /{category.slug}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onViewProducts(category)
                                            }
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            Voir les produits
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => onEdit(category)}
                                        >
                                            <Edit className="mr-2 h-4 w-4" />
                                            Modifier
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => onDelete(category)}
                                            className="text-destructive focus:text-destructive"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Supprimer
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
