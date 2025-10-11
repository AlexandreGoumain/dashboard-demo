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
import { Spinner } from "@/components/ui/spinner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/components/providers/i18n-provider";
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
import { useAuth } from "@/hooks/use-auth";
import { useInstance } from "@/hooks/use-instance";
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

export function ProductsView() {
    const { t, locale } = useI18n();
    const router = useRouter();
    const { activeInstance, isSuper: isSuperRole, ready: instancesReady } =
        useInstance();
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    const statusConfig = useMemo<
        Record<
            ProductStatus,
            {
                label: string;
                variant: "default" | "secondary" | "destructive" | "outline";
            }
        >
    >(
        () => ({
            active: {
                label: t("products_ui.shop.status.active", {
                    defaultValue: "Actif",
                }),
                variant: "default",
            },
            draft: {
                label: t("products_ui.shop.status.draft", {
                    defaultValue: "Brouillon",
                }),
                variant: "secondary",
            },
            archived: {
                label: t("products_ui.shop.status.archived", {
                    defaultValue: "Archive",
                }),
                variant: "outline",
            },
        }),
        [t]
    );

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

    const { user } = useAuth();
    const canManageProducts =
        user?.role === "ADMIN" || user?.role === "SUPER";

    const queryClient = useQueryClient();
    const instanceId = activeInstance?.id;
    const instanceKey = instanceId ?? "default";
    const queriesReady =
        !isSuperRole || (instancesReady && Boolean(instanceId));

    const {
        data: products = [],
        isLoading: isProductsLoading,
        error: productsError,
        refetch: refetchProducts,
    } = useQuery({
        queryKey: ["shop-products", instanceKey],
        queryFn: async () => {
            const { data } = await fetchShopProducts({
                page: 1,
                limit: 500,
                instanceId,
            });
            return data;
        },
        enabled: queriesReady,
        staleTime: 60_000,
    });

    const { data: categories = [] } = useQuery({
        queryKey: ["shop-categories", instanceKey],
        queryFn: async () => {
            const { data } = await fetchShopCategories({
                page: 1,
                limit: 500,
                instanceId,
            });
            return data;
        },
        enabled: queriesReady,
        staleTime: 10 * 60_000,
    });

    const productsErrorMessage =
        productsError instanceof Error
            ? productsError.message
            : t("products_ui.shop.errors.unexpected", {
                  defaultValue:
                      "Une erreur inattendue est survenue lors du chargement des produits.",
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

    const currencyFormatter = useMemo(
        () =>
            new Intl.NumberFormat(
                locale === "en" ? "en-US" : "fr-FR",
                {
                    style: "currency",
                    currency: "EUR",
                }
            ),
        [locale]
    );

    const formatPrice = (price: number) => currencyFormatter.format(price);

    const getStockStatus = (stock: number) => {
        if (stock === 0)
            return {
                label: t("products_ui.shop.stock.out", {
                    defaultValue: "Rupture",
                }),
                color: "text-destructive",
                icon: AlertCircle,
            };
        if (stock < 20)
            return {
                label: t("products_ui.shop.stock.low", {
                    defaultValue: "Stock faible",
                }),
                color: "text-orange-600",
                icon: AlertCircle,
            };
        return {
            label: t("products_ui.shop.stock.in", {
                defaultValue: "En stock",
            }),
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
                instanceId,
            });
            return created;
        },
        onSuccess: (product) => {
            queryClient.setQueryData<Product[]>(
                ["shop-products", instanceKey],
                (old = []) => [...old, product]
            );
            queryClient.setQueryData<Category[]>(
                ["shop-categories", instanceKey],
                (old = []) => {
                    if (!old.length) return old;
                    return old.map((cat) =>
                        cat.id === product.categoryId
                            ? { ...cat, productCount: cat.productCount + 1 }
                            : cat
                    );
                }
            );
            toast.success(
                t("common.products.toasts.created", {
                    defaultValue: "Produit ajoute",
                })
            );
            setIsCreateDialogOpen(false);
        },
        onError: () =>
            toast.error(
                t("common.products.toasts.create_failed", {
                    defaultValue: "Impossible de creer le produit",
                })
            ),
    });

    const updateProductMutation = useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: ProductFormData;
        }) => {
            const updated = await updateShopProduct(
                id,
                {
                    name: data.name,
                    description: data.description,
                    price: data.price,
                    compareAtPrice: data.compareAtPrice,
                    categoryId: data.categoryId,
                    stock: data.stock,
                    status: data.status,
                    featured: data.featured,
                },
                { instanceId }
            );
            return updated;
        },
        onSuccess: (product) => {
            const previousProducts =
                queryClient.getQueryData<Product[]>([
                    "shop-products",
                    instanceKey,
                ]) ?? products;
            const previousProduct = previousProducts.find(
                (i) => i.id === product.id
            );

            queryClient.setQueryData<Product[]>(
                ["shop-products", instanceKey],
                (old = []) =>
                    old.map((i) => (i.id === product.id ? { ...product } : i))
            );

            if (
                previousProduct &&
                previousProduct.categoryId !== product.categoryId
            ) {
                queryClient.setQueryData<Category[]>(
                    ["shop-categories", instanceKey],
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

            toast.success(
                t("common.products.toasts.updated", {
                    defaultValue: "Produit mis a jour",
                })
            );
            setIsEditDialogOpen(false);
            setSelectedProduct(null);
        },
        onError: (err) =>
            toast.error(
                err instanceof Error
                    ? err.message
                    : t("common.products.toasts.update_failed", {
                          defaultValue: "Impossible de mettre a jour le produit",
                      })
            ),
    });

    const deleteProductMutation = useMutation({
        mutationFn: async (product: Product) => {
            await deleteShopProduct(product.id, { instanceId });
        },
        onSuccess: (_, product) => {
            queryClient.setQueryData<Product[]>(
                ["shop-products", instanceKey],
                (old = []) => old.filter((i) => i.id !== product.id)
            );
            queryClient.setQueryData<Category[]>(
                ["shop-categories", instanceKey],
                (old = []) => {
                    if (!old.length) return old;
                    return old.map((cat) =>
                        cat.id === product.categoryId
                            ? {
                                  ...cat,
                                  productCount: Math.max(
                                      0,
                                      cat.productCount - 1
                                  ),
                              }
                            : cat
                    );
                }
            );
            if (selectedProduct?.id === product.id) setSelectedProduct(null);
            toast.success(
                t("products_ui.shop.toasts.delete_success", {
                    defaultValue: 'Produit "{name}" supprime',
                }).replace("{name}", product.name)
            );
        },
        onError: () =>
            toast.error(
                t("common.products.toasts.delete_failed", {
                    defaultValue: "Impossible de supprimer le produit",
                })
            ),
    });

    // Action handlers
    const handleCreateProduct = (data: ProductFormData) => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        createProductMutation.mutate(data);
    };

    const handleEditProduct = (data: ProductFormData) => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        if (!selectedProduct) return;
        updateProductMutation.mutate({ id: selectedProduct.id, data });
    };

    const handleEditClick = (product: Product) => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        setSelectedProduct(product);
        setIsEditDialogOpen(true);
    };

    const handleViewProduct = (product: Product) => {
        router.push(`/shop/products/${product.id}`);
    };

    const handleArchiveProduct = (product: Product) => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        if (product.status === "archived") {
            toast.info(
                t("products_ui.shop.toasts.already_archived", {
                    defaultValue: "Ce produit est deja archive",
                })
            );
            return;
        }
        queryClient.setQueryData<Product[]>(
            ["shop-products", instanceKey],
            (old = []) =>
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
        toast.success(
            t("products_ui.shop.toasts.archive_success", {
                defaultValue: 'Produit "{name}" archive',
            }).replace("{name}", product.name)
        );
    };

    const requestDeleteProduct = (product: Product) => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        setProductToDelete(product);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (!canManageProducts) {
            toast.error(
                t("products_ui.shop.errors.admin_only", {
                    defaultValue: "Action reservee aux administrateurs et super administrateurs.",
                })
            );
            return;
        }
        if (!productToDelete) return;
        setIsDeleteDialogOpen(false);
        deleteProductMutation.mutate(productToDelete);
    };

        if (isSuperRole && !queriesReady) {
        return (
            <div className="flex min-h-[200px] items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

if (productsError) {
        return (
            <div className="space-y-4 rounded-xl border border-destructive/20 bg-destructive/5 p-6">
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <div>
                        <h2 className="text-base font-semibold text-destructive">
                            {t("products_ui.shop.errors.load_failed_title", {
                                defaultValue: "Impossible de charger les produits",
                            })}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {productsErrorMessage}
                        </p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    className="self-start"
                    onClick={() => refetchProducts()}
                    disabled={isProductsLoading}
                >
                    {isProductsLoading
                        ? t("common.actions.loading", {
                              defaultValue: "Chargement...",
                          })
                        : t("common.actions.retry", {
                              defaultValue: "Reessayer",
                          })}
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {!canManageProducts && (
                <div className="flex items-center gap-3 rounded-lg border border-muted bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    <span>
                        {t("products_ui.shop.read_only_notice", {
                            defaultValue:
                                "Vous disposez d'un acces en lecture seule sur cette boutique.",
                        })}
                    </span>
                </div>
            )}
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {t("products_ui.shop.stats.total_products", {
                                defaultValue: "Total produits",
                            })}
                        </CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {t("products_ui.shop.stats.active_count", {
                                defaultValue: "{count} actifs",
                            }).replace("{count}", stats.active.toString())}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {t("products_ui.shop.stats.low_stock_title", {
                                defaultValue: "Stock faible",
                            })}
                        </CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.lowStock}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {t("products_ui.shop.stats.low_stock_hint", {
                                defaultValue: "Moins de 20 unites",
                            })}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {t("products_ui.shop.stats.out_of_stock_title", {
                                defaultValue: "Rupture de stock",
                            })}
                        </CardTitle>
                        <AlertCircle className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.outOfStock}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {t("products_ui.shop.stats.out_of_stock_hint", {
                                defaultValue: "A reapprovisionner",
                            })}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {t("products_ui.shop.stats.average_rating_title", {
                                defaultValue: "Note moyenne",
                            })}
                        </CardTitle>
                        <Star className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {(products.length
                                ? products.reduce(
                                      (acc, item) => acc + item.rating,
                                      0
                                  ) / products.length
                                : 0
                            ).toFixed(1)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {t("products_ui.shop.stats.average_rating_hint", {
                                defaultValue: "Sur {count} produits",
                            }).replace("{count}", products.length.toString())}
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
                            placeholder={t(
                                "products_ui.shop.filters.search_placeholder",
                                {
                                    defaultValue:
                                        "Rechercher un produit par nom ou SKU...",
                                }
                            )}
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
                            <SelectValue
                                placeholder={t(
                                    "products_ui.shop.filters.category_placeholder",
                                    {
                                        defaultValue: "Categorie",
                                    }
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t("products_ui.shop.filters.category_all", {
                                    defaultValue: "Toutes les categories",
                                })}
                            </SelectItem>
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
                            <SelectValue
                                placeholder={t(
                                    "products_ui.shop.filters.status_placeholder",
                                    {
                                        defaultValue: "Statut",
                                    }
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t("products_ui.shop.filters.status_all", {
                                    defaultValue: "Tous les statuts",
                                })}
                            </SelectItem>
                            <SelectItem value="active">
                                {t("products_ui.shop.filters.status_active", {
                                    defaultValue: "Actifs",
                                })}
                            </SelectItem>
                            <SelectItem value="draft">
                                {t("products_ui.shop.filters.status_draft", {
                                    defaultValue: "Brouillons",
                                })}
                            </SelectItem>
                            <SelectItem value="archived">
                                {t(
                                    "products_ui.shop.filters.status_archived",
                                    {
                                        defaultValue: "Archives",
                                    }
                                )}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {canManageProducts ? (
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        {t("products_ui.filters.new_product", {
                            defaultValue: "Nouveau produit",
                        })}
                    </Button>
                ) : (
                    <Badge
                        variant="outline"
                        className="uppercase tracking-wide text-xs"
                    >
                        {t("products_ui.shop.read_only_badge", {
                            defaultValue: "Lecture seule",
                        })}
                    </Badge>
                )}
            </div>

            {/* Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        {t("products_ui.shop.table.title", {
                            defaultValue: "Liste des produits",
                        })}
                    </CardTitle>
                    <CardDescription>
                        {canManageProducts
                            ? t("products_ui.shop.table.description_manage", {
                                  defaultValue:
                                      "Gerez vos produits, stocks et prix",
                              })
                            : t(
                                  "products_ui.shop.table.description_read_only",
                                  {
                                      defaultValue:
                                          "Consultation en lecture seule du catalogue",
                                  }
                              )}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isProductsLoading ? (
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
                                {t("products_ui.shop.empty.title", {
                                    defaultValue: "Aucun produit trouve",
                                })}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {searchQuery ||
                                categoryFilter !== "all" ||
                                statusFilter !== "all"
                                    ? t(
                                          "products_ui.shop.empty.filtered_description",
                                          {
                                              defaultValue:
                                                  "Essayez de modifier vos criteres de recherche",
                                          }
                                      )
                                    : t(
                                          "products_ui.shop.empty.description",
                                          {
                                              defaultValue:
                                                  "Commencez par ajouter votre premier produit",
                                          }
                                      )}
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>
                                        {t("products_ui.table.columns.product", {
                                            defaultValue: "Produit",
                                        })}
                                    </TableHead>
                                    <TableHead>
                                        {t("products_ui.table.columns.category", {
                                            defaultValue: "Categorie",
                                        })}
                                    </TableHead>
                                    <TableHead>
                                        {t("products_ui.table.columns.price", {
                                            defaultValue: "Prix",
                                        })}
                                    </TableHead>
                                    <TableHead>
                                        {t("products_ui.table.columns.stock", {
                                            defaultValue: "Stock",
                                        })}
                                    </TableHead>
                                    <TableHead>
                                        {t("products_ui.table.columns.status", {
                                            defaultValue: "Statut",
                                        })}
                                    </TableHead>
                                    <TableHead>
                                        {t("products_ui.shop.table.columns.rating", {
                                            defaultValue: "Note",
                                        })}
                                    </TableHead>
                                    <TableHead className="text-right">
                                        {t("products_ui.table.columns.actions", {
                                            defaultValue: "Actions",
                                        })}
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
                                                                {t("products_ui.shop.badges.featured", {
                                                                    defaultValue: "Mis en avant",
                                                                })}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {category?.name ||
                                                        t("common.generic.na", {
                                                            defaultValue: "N/A",
                                                        })}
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
                                                            {t("products_ui.table.view", {
                                                                defaultValue: "Voir",
                                                            })}
                                                        </DropdownMenuItem>
                                                        {canManageProducts ? (
                                                            <>
                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        handleEditClick(
                                                                            product
                                                                        )
                                                                    }
                                                                >
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    {t("products_ui.table.edit", {
                                                                        defaultValue: "Modifier",
                                                                    })}
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        handleArchiveProduct(
                                                                            product
                                                                        )
                                                                    }
                                                                >
                                                                    <Archive className="mr-2 h-4 w-4" />
                                                                    {t("products_ui.shop.actions.archive", {
                                                                        defaultValue: "Archiver",
                                                                    })}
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
                                                                    {t("products_ui.table.delete", {
                                                                        defaultValue: "Supprimer",
                                                                    })}
                                                                </DropdownMenuItem>
                                                            </>
                                                        ) : null}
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
            {canManageProducts && (
                <>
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
                                    {t("common.products.dialogs.delete_title", {
                                        defaultValue: "Supprimer ce produit ?",
                                    })}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    {t("common.products.dialogs.delete_desc", {
                                        defaultValue:
                                            "Cette action est definitive et supprimera aussi les statistiques associees.",
                                    })}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>
                                    {t("common.actions.cancel", {
                                        defaultValue: "Annuler",
                                    })}
                                </AlertDialogCancel>
                                <AlertDialogAction asChild>
                                    <Button
                                        variant="destructive"
                                        onClick={confirmDelete}
                                        disabled={
                                            deleteProductMutation.isPending
                                        }
                                    >
                                        {deleteProductMutation.isPending
                                            ? t("common.products.deleting", {
                                                  defaultValue: "Suppression...",
                                              })
                                            : t("products_ui.table.delete", {
                                                  defaultValue: "Supprimer",
                                              })}
                                    </Button>
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </>
            )}
        </div>
    );
}


