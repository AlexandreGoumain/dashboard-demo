"use client";

import { CategoriesTable } from "@/components/shop/categories-table";
import {
    CategoryDialog,
    type CategoryFormData,
} from "@/components/shop/category-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ItemsPerPage } from "@/components/ui/items-per-page";
import { ViewToggle } from "@/components/ui/view-toggle";
import {
    createShopCategory,
    fetchShopCategories,
} from "@/lib/api/shop/categories";
import type { Category } from "@/lib/types/shop";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    Edit,
    Eye,
    FolderOpen,
    MoreVertical,
    Package,
    Plus,
    Search,
    Tags,
    Trash2,
    X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function CategoriesView() {
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [itemsPerPage, setItemsPerPage] = useState(9);
    const [currentPage, setCurrentPage] = useState(1);
    const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(
        null
    );

    const queryClient = useQueryClient();

    const { data: categories = [], isLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const { data } = await fetchShopCategories({ page: 1, limit: 500 });
            return data;
        },
        staleTime: 10 * 60_000,
    });

    const filteredCategories = useMemo(() => {
        if (!searchQuery) {
            return categories;
        }

        const query = searchQuery.toLowerCase();
        return categories.filter(
            (category) =>
                category.name.toLowerCase().includes(query) ||
                category.description.toLowerCase().includes(query)
        );
    }, [categories, searchQuery]);

    const paginatedCategories = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredCategories.slice(startIndex, endIndex);
    }, [filteredCategories, currentPage, itemsPerPage]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredCategories.length / itemsPerPage)
    );

    const totalProducts = useMemo(
        () =>
            categories.reduce(
                (acc, category) => acc + category.productCount,
                0
            ),
        [categories]
    );

    const stats = useMemo(() => {
        const average =
            categories.length > 0
                ? Math.round(totalProducts / categories.length)
                : 0;

        return {
            total: categories.length,
            totalProducts,
            avgProducts: average,
        };
    }, [categories, totalProducts]);

    const createCategoryMutation = useMutation({
        mutationFn: async (data: CategoryFormData) => {
            return await createShopCategory({
                name: data.name.trim(),
                description: data.description.trim(),
            });
        },
        onSuccess: (category) => {
            queryClient.setQueryData<Category[]>(["categories"], (old = []) => [
                ...old,
                category,
            ]);
            toast.success(`Catégorie "${category.name}" créée`);
            setDialogOpen(false);
            setDialogMode("create");
            setSelectedCategory(null);
            setCurrentPage(1);
        },
        onError: () => {
            toast.error("Impossible de créer la catégorie");
        },
    });

    const updateCategoryMutation = useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: CategoryFormData;
        }) => {
            return new Promise<Category>((resolve, reject) => {
                setTimeout(() => {
                    const snapshot =
                        queryClient.getQueryData<Category[]>(["categories"]) ??
                        categories;
                    const existing = snapshot.find(
                        (category) => category.id === id
                    );
                    if (!existing) {
                        reject(new Error("Catégorie introuvable"));
                        return;
                    }

                    resolve({
                        ...existing,
                        name: data.name.trim(),
                        description: data.description.trim(),
                        slug: data.name
                            .trim()
                            .toLowerCase()
                            .replace(/\s+/g, "-"),
                        updatedAt: new Date().toISOString(),
                    });
                }, 350);
            });
        },
        onSuccess: (category) => {
            queryClient.setQueryData<Category[]>(["categories"], (old = []) =>
                old.map((item) => (item.id === category.id ? category : item))
            );
            toast.success(`Catégorie "${category.name}" mise à jour`);
            setDialogOpen(false);
            setDialogMode("create");
            setSelectedCategory(null);
        },
        onError: (error) => {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Impossible de mettre à jour la catégorie"
            );
        },
    });

    const deleteCategoryMutation = useMutation({
        mutationFn: async (category: Category) =>
            new Promise<void>((resolve) => {
                setTimeout(() => resolve(), 300);
            }),
        onSuccess: (_, category) => {
            let nextLength = 0;
            queryClient.setQueryData<Category[]>(["categories"], (old = []) => {
                const next = old.filter((item) => item.id !== category.id);
                nextLength = next.length;
                return next;
            });
            const nextTotalPages = Math.max(
                1,
                Math.ceil(nextLength / itemsPerPage)
            );
            setCurrentPage((prev) => Math.min(prev, nextTotalPages));
            toast.success(`Catégorie "${category.name}" supprimée`);
            setSelectedCategory(null);
        },
        onError: () => {
            toast.error("Impossible de supprimer la catégorie");
        },
    });

    const handleDialogSubmit = (formData: CategoryFormData) => {
        if (dialogMode === "create") {
            createCategoryMutation.mutate(formData);
        } else if (selectedCategory) {
            updateCategoryMutation.mutate({
                id: selectedCategory.id,
                data: formData,
            });
        }
    };

    const handleCreateCategory = () => {
        setDialogMode("create");
        setSelectedCategory(null);
        setDialogOpen(true);
    };

    const handleEdit = (category: Category) => {
        setDialogMode("edit");
        setSelectedCategory(category);
        setDialogOpen(true);
    };

    const handleDelete = (category: Category) => {
        if (deleteCategoryMutation.isPending) {
            return;
        }
        if (confirm(`Supprimer la catégorie "${category.name}" ?`)) {
            deleteCategoryMutation.mutate(category);
        }
    };

    const handleViewProducts = (category: Category) => {
        toast.info(
            `Ouvrir la liste des produits filtrée pour "${category.name}" (fonctionnalité à intégrer).`
        );
    };

    const handleItemsPerPageChange = (value: number) => {
        setItemsPerPage(value);
        setCurrentPage(1);
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total catégories
                        </CardTitle>
                        <Tags className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Catégories actives
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total produits
                        </CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.totalProducts}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Dans toutes les catégories
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Moyenne
                        </CardTitle>
                        <FolderOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.avgProducts}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Produits par catégorie
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher une catégorie..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="pl-9 pr-9"
                    />
                    {searchQuery && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2"
                            onClick={() => setSearchQuery("")}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <ViewToggle view={viewMode} onViewChange={setViewMode} />
                    <ItemsPerPage
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        options={[6, 9, 12, 24]}
                    />
                    <Button onClick={handleCreateCategory}>
                        <Plus className="mr-2 h-4 w-4" />
                        Nouvelle catégorie
                    </Button>
                </div>
            </div>

            {/* Results summary */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>
                        {filteredCategories.length} catégorie
                        {filteredCategories.length > 1 ? "s" : ""}
                    </span>
                    {searchQuery &&
                        filteredCategories.length !== categories.length && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSearchQuery("")}
                            >
                                <X className="mr-1.5 h-3.5 w-3.5" />
                                Réinitialiser
                            </Button>
                        )}
                </div>

                {totalPages > 1 && (
                    <span className="text-sm text-muted-foreground">
                        Page {currentPage} sur {totalPages}
                    </span>
                )}
            </div>

            {/* Categories content */}
            {isLoading ? (
                viewMode === "grid" ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: itemsPerPage }).map(
                            (_, index) => (
                                <div
                                    key={index}
                                    className="h-48 rounded-lg border bg-card animate-pulse"
                                />
                            )
                        )}
                    </div>
                ) : (
                    <CategoriesTable
                        categories={[]}
                        isLoading
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onViewProducts={handleViewProducts}
                    />
                )
            ) : filteredCategories.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-12">
                        <Tags className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            Aucune catégorie trouvée
                        </h3>
                        <p className="text-sm text-muted-foreground mb-6">
                            {searchQuery
                                ? "Essayez avec d'autres termes de recherche"
                                : "Commencez par créer votre première catégorie"}
                        </p>
                        {!searchQuery && (
                            <Button onClick={handleCreateCategory}>
                                <Plus className="mr-2 h-4 w-4" />
                                Créer une catégorie
                            </Button>
                        )}
                    </CardContent>
                </Card>
            ) : viewMode === "grid" ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedCategories.map((category) => (
                        <Card
                            key={category.id}
                            className="group hover:shadow-lg transition-all"
                        >
                            <CardHeader>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="mt-0.5 rounded-lg p-2 bg-primary/10 text-primary">
                                            <Tags className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <CardTitle className="text-lg truncate">
                                                {category.name}
                                            </CardTitle>
                                            <CardDescription className="line-clamp-2 mt-1">
                                                {category.description}
                                            </CardDescription>
                                        </div>
                                    </div>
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
                                                    handleViewProducts(category)
                                                }
                                            >
                                                <Eye className="mr-2 h-4 w-4" />
                                                Voir les produits
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleEdit(category)
                                                }
                                            >
                                                <Edit className="mr-2 h-4 w-4" />
                                                Modifier
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleDelete(category)
                                                }
                                                className="text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Supprimer
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Package className="h-4 w-4" />
                                        <span>
                                            {category.productCount} produit
                                            {category.productCount > 1
                                                ? "s"
                                                : ""}
                                        </span>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        /{category.slug}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <CategoriesTable
                    categories={paginatedCategories}
                    isLoading={isLoading}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onViewProducts={handleViewProducts}
                />
            )}

            {totalPages > 1 && (
                <div className="flex justify-center">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setCurrentPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={currentPage === 1 || isLoading}
                        >
                            Précédent
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({
                                length: Math.min(5, totalPages),
                            }).map((_, index) => {
                                const pageNumber = index + 1;
                                const isCurrentPage =
                                    pageNumber === currentPage;

                                return (
                                    <Button
                                        key={pageNumber}
                                        variant={
                                            isCurrentPage
                                                ? "default"
                                                : "outline"
                                        }
                                        size="sm"
                                        className="w-8 h-8 p-0"
                                        onClick={() =>
                                            setCurrentPage(pageNumber)
                                        }
                                    >
                                        {pageNumber}
                                    </Button>
                                );
                            })}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setCurrentPage((prev) =>
                                    Math.min(totalPages, prev + 1)
                                )
                            }
                            disabled={currentPage === totalPages || isLoading}
                        >
                            Suivant
                        </Button>
                    </div>
                </div>
            )}

            <CategoryDialog
                open={isDialogOpen}
                onOpenChange={(open) => {
                    setDialogOpen(open);
                    if (!open) {
                        setSelectedCategory(null);
                        setDialogMode("create");
                    }
                }}
                mode={dialogMode}
                category={dialogMode === "edit" ? selectedCategory : null}
                onSubmit={handleDialogSubmit}
                isLoading={
                    dialogMode === "create"
                        ? createCategoryMutation.isPending
                        : updateCategoryMutation.isPending
                }
            />
        </div>
    );
}
