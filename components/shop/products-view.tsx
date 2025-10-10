"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { fetchShopCategories } from "@/lib/api/shop/categories";
import {
    createShopProduct,
    deleteShopProduct,
    fetchShopProducts,
    updateShopProduct,
} from "@/lib/api/shop/products";
import type { Category, Product, ProductStatus } from "@/lib/types/shop";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle,
    Archive,
    CheckCircle2,
    Edit,
    Eye,
    Filter,
    MoreVertical,
    Package,
    Plus,
    Search,
    Star,
    Trash2,
    X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ProductFormData } from "./product-dialog";
import { ProductDialog } from "./product-dialog";

const statusConfig: Record<
    ProductStatus,
    {
        label: string;
        variant: "default" | "secondary" | "destructive" | "outline";
    }
> = {
    active: { label: "Actif", variant: "default" },
    draft: { label: "Brouillon", variant: "secondary" },
    archived: { label: "Archive", variant: "outline" },
};

export function ProductsView() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    // Dialog states
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(
        null
    );
    const [productToDelete, setProductToDelete] = useState<Product | null>(
        null
    );

    const queryClient = useQueryClient();

    const { data: products = [], isLoading } = useQuery({
        queryKey: ["products"],
        queryFn: async () => {
            const { data } = await fetchShopProducts({ page: 1, limit: 500 });
            return data;
        },
        staleTime: 60_000,
    });

    const { data: categories = [] } = useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const { data } = await fetchShopCategories({ page: 1, limit: 500 });
            return data;
        },
        staleTime: 10 * 60_000,
    });

    const filteredProducts = useMemo(() => {
        let filtered = products;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (p) =>
                    p.name.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query)
            );
        }
        if (categoryFilter !== "all") {
            filtered = filtered.filter((p) => p.categoryId === categoryFilter);
        }
        if (statusFilter !== "all") {
            filtered = filtered.filter((p) => p.status === statusFilter);
        }
        return filtered;
    }, [products, searchQuery, categoryFilter, statusFilter]);

    const stats = useMemo(() => {
        return {
            total: products.length,
            active: products.filter((p) => p.status === "active").length,
            lowStock: products.filter((p) => p.stock < 20 && p.stock > 0)
                .length,
            outOfStock: products.filter((p) => p.stock === 0).length,
        };
    }, [products]);

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR",
        }).format(price);

    const getStockStatus = (stock: number) => {
        if (stock === 0)
            return {
                label: "Rupture",
                color: "text-destructive",
                icon: AlertCircle,
            };
        if (stock < 20)
            return {
                label: "Stock faible",
                color: "text-orange-600",
                icon: AlertCircle,
            };
        return {
            label: "En stock",
            color: "text-green-600",
            icon: CheckCircle2,
        };
    };

    // Mutations: create / update / delete
    const createProductMutation = useMutation({
        mutationFn: async (data: ProductFormData) => {
            const created = await createShopProduct({
                name: data.name,
                description: data.description,
                price: data.price,
                compareAtPrice: data.compareAtPrice,
                categoryId: data.categoryId,
                stock: data.stock,
                status: data.status,
                featured: data.featured,
            });
            return created;
        },
        onSuccess: (product) => {
            queryClient.setQueryData<Product[]>(["products"], (old = []) => [
                ...old,
                product,
            ]);
            queryClient.setQueryData<Category[]>(["categories"], (old = []) => {
                if (!old.length) return old;
                return old.map((cat) =>
                    cat.id === product.categoryId
                        ? { ...cat, productCount: cat.productCount + 1 }
                        : cat
                );
            });
            toast.success("Produit cree avec succes");
            setIsCreateDialogOpen(false);
        },
        onError: () => toast.error("Impossible de creer le produit"),
    });

    const updateProductMutation = useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: ProductFormData;
        }) => {
            const updated = await updateShopProduct(id, {
                name: data.name,
                description: data.description,
                price: data.price,
                compareAtPrice: data.compareAtPrice,
                categoryId: data.categoryId,
                stock: data.stock,
                status: data.status,
                featured: data.featured,
            });
            return updated;
        },
        onSuccess: (product) => {
            const previousProducts =
                queryClient.getQueryData<Product[]>(["products"]) ?? products;
            const previousProduct = previousProducts.find(
                (i) => i.id === product.id
            );

            queryClient.setQueryData<Product[]>(["products"], (old = []) =>
                old.map((i) => (i.id === product.id ? { ...product } : i))
            );

            if (
                previousProduct &&
                previousProduct.categoryId !== product.categoryId
            ) {
                queryClient.setQueryData<Category[]>(
                    ["categories"],
                    (old = []) => {
                        if (!old.length) return old;
                        return old.map((cat) => {
                            if (cat.id === previousProduct.categoryId) {
                                return {
                                    ...cat,
                                    productCount: Math.max(
                                        0,
                                        cat.productCount - 1
                                    ),
                                };
                            }
                            if (cat.id === product.categoryId) {
                                return {
                                    ...cat,
                                    productCount: cat.productCount + 1,
                                };
                            }
                            return cat;
                        });
                    }
                );
            }

            toast.success("Produit mis a jour avec succes");
            setIsEditDialogOpen(false);
            setSelectedProduct(null);
        },
        onError: (err) =>
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Impossible de mettre a jour"
            ),
    });

    const deleteProductMutation = useMutation({
        mutationFn: async (product: Product) => {
            await deleteShopProduct(product.id);
        },
        onSuccess: (_, product) => {
            queryClient.setQueryData<Product[]>(["products"], (old = []) =>
                old.filter((i) => i.id !== product.id)
            );
            queryClient.setQueryData<Category[]>(["categories"], (old = []) => {
                if (!old.length) return old;
                return old.map((cat) =>
                    cat.id === product.categoryId
                        ? {
                              ...cat,
                              productCount: Math.max(0, cat.productCount - 1),
                          }
                        : cat
                );
            });
            if (selectedProduct?.id === product.id) setSelectedProduct(null);
            toast.success(`Produit "${product.name}" supprime`);
        },
        onError: () => toast.error("Impossible de supprimer le produit"),
    });

    // Action handlers
    const handleCreateProduct = (data: ProductFormData) => {
        createProductMutation.mutate(data);
    };

    const handleEditProduct = (data: ProductFormData) => {
        if (!selectedProduct) return;
        updateProductMutation.mutate({ id: selectedProduct.id, data });
    };

    const handleEditClick = (product: Product) => {
        setSelectedProduct(product);
        setIsEditDialogOpen(true);
    };

    const handleViewProduct = (product: Product) => {
        router.push(`/shop/products/${product.id}`);
    };

    const handleArchiveProduct = (product: Product) => {
        if (product.status === "archived") {
            toast.info("Ce produit est deja archive");
            return;
        }
        queryClient.setQueryData<Product[]>(["products"], (old = []) =>
            old.map((p) =>
                p.id === product.id
                    ? {
                          ...p,
                          status: "archived",
                          updatedAt: new Date().toISOString(),
                      }
                    : p
            )
        );
        toast.success(`Produit "${product.name}" archive`);
    };

    const requestDeleteProduct = (product: Product) => {
        setProductToDelete(product);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (!productToDelete) return;
        setIsDeleteDialogOpen(false);
        deleteProductMutation.mutate(productToDelete);
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Produits
                        </CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {stats.active} actifs
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Stock Faible
                        </CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.lowStock}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Moins de 20 unites
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Rupture de Stock
                        </CardTitle>
                        <AlertCircle className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.outOfStock}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            A reapprovisionner
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Note Moyenne
                        </CardTitle>
                        <Star className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {(
                                products.reduce((acc, p) => acc + p.rating, 0) /
                                products.length
                            ).toFixed(1)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Sur {products.length} produits
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 w-full sm:w-auto space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un produit..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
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

                    <Select
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                    >
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <Filter className="mr-2 h-4 w-4" />
                            <SelectValue placeholder="Categorie" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes</SelectItem>
                            {categories.map((cat) => (
                                <SelectItem value={cat.id} key={cat.id}>
                                    {cat.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={statusFilter}
                        onValueChange={setStatusFilter}
                    >
                        <SelectTrigger className="w-full sm:w-[150px]">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous</SelectItem>
                            <SelectItem value="active">Actifs</SelectItem>
                            <SelectItem value="draft">Brouillons</SelectItem>
                            <SelectItem value="archived">Archives</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau produit
                </Button>
            </div>

            {/* Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Liste des produits</CardTitle>
                    <CardDescription>
                        Gerez vos produits, stocks et prix
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div
                                    key={i}
                                    className="h-16 rounded-lg bg-muted animate-pulse"
                                />
                            ))}
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">
                                Aucun produit trouvé
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {searchQuery ||
                                categoryFilter !== "all" ||
                                statusFilter !== "all"
                                    ? "Essayez de modifier vos criteres de recherche"
                                    : "Commencez par ajouter votre premier produit"}
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produit</TableHead>
                                    <TableHead>Categorie</TableHead>
                                    <TableHead>Prix</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead>Statut</TableHead>
                                    <TableHead>Note</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.map((product) => {
                                    const category = categories.find(
                                        (c) => c.id === product.categoryId
                                    );
                                    const stockInfo = getStockStatus(
                                        product.stock
                                    );
                                    const StatusIcon = stockInfo.icon;
                                    return (
                                        <TableRow key={product.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="grid gap-1">
                                                        <div className="font-medium">
                                                            {product.name}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground truncate max-w-[36ch]">
                                                            {
                                                                product.description
                                                            }
                                                        </div>
                                                        {product.featured && (
                                                            <Badge className="text-xs mt-1">
                                                                <Star className="h-3 w-3 mr-1 fill-current" />
                                                                Mis en avant
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {category?.name || "N/A"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {formatPrice(
                                                            product.price
                                                        )}
                                                    </div>
                                                    {product.compareAtPrice && (
                                                        <div className="text-xs text-muted-foreground line-through">
                                                            {formatPrice(
                                                                product.compareAtPrice
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div
                                                    className={`flex items-center gap-1.5 ${stockInfo.color}`}
                                                >
                                                    <StatusIcon className="h-3.5 w-3.5" />
                                                    <span className="text-sm font-medium">
                                                        {product.stock}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        statusConfig[
                                                            product.status
                                                        ].variant
                                                    }
                                                >
                                                    {
                                                        statusConfig[
                                                            product.status
                                                        ].label
                                                    }
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5">
                                                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                                                    <span className="text-sm font-medium">
                                                        {product.rating.toFixed(
                                                            1
                                                        )}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        ({product.reviewCount})
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon-sm"
                                                        >
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleViewProduct(
                                                                    product
                                                                )
                                                            }
                                                        >
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            Voir
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleEditClick(
                                                                    product
                                                                )
                                                            }
                                                        >
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Modifier
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleArchiveProduct(
                                                                    product
                                                                )
                                                            }
                                                        >
                                                            <Archive className="mr-2 h-4 w-4" />
                                                            Archiver
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-destructive focus:text-destructive"
                                                            onClick={() =>
                                                                requestDeleteProduct(
                                                                    product
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Supprimer
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Dialogs */}
            <ProductDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                mode="create"
                categories={categories}
                onSubmit={handleCreateProduct}
                isLoading={createProductMutation.isPending}
            />

            <ProductDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                mode="edit"
                product={selectedProduct}
                categories={categories}
                onSubmit={handleEditProduct}
                isLoading={updateProductMutation.isPending}
            />

            <AlertDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Supprimer ce produit ?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est definitive et supprimera aussi les
                            statistiques associees.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction asChild>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                disabled={deleteProductMutation.isPending}
                            >
                                {deleteProductMutation.isPending
                                    ? "Suppression..."
                                    : "Supprimer"}
                            </Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
