"use client";

import { ProductFilters } from "@/components/products/product-filters";
import {
    ProductForm,
    type ProductFormValues,
} from "@/components/products/product-form";
import { ProductsGrid } from "@/components/products/products-grid";
import { useInstance } from "@/hooks/use-instance";
import { ProductsTable } from "@/components/products/products-table";
import { useI18n } from "@/components/providers/i18n-provider";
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
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ItemsPerPage } from "@/components/ui/items-per-page";
import { Spinner } from "@/components/ui/spinner";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useDebounce } from "@/hooks/use-debounce";
import {
    createProduct,
    deleteProduct,
    fetchCategories,
    fetchProducts,
    updateProduct,
} from "@/lib/api/products";
import type { ProductCategory, ProductStatus, ProductSummary } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export function ProductsView() {
    const { t } = useI18n();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<"ALL" | ProductStatus>("ALL");
    const [categoryId, setCategoryId] = useState<"ALL" | string>("ALL");
    const [priceRange, setPriceRange] = useState<{
        min?: number;
        max?: number;
    }>({});
    const [viewMode, setViewMode] = useState<"list" | "grid">("list");
    const debouncedSearch = useDebounce(search, 400);

    const [isCreateOpen, setCreateOpen] = useState(false);
    const [isEditOpen, setEditOpen] = useState(false);
    const [isDeleteOpen, setDeleteOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<ProductSummary | null>(null);

    const queryClient = useQueryClient();

    const { activeInstance, isSuper: isSuperRole, ready: instancesReady } =
        useInstance();
    const instanceId = activeInstance?.id;
    const instanceKey = instanceId ?? "default";
    const queriesReady =
        !isSuperRole || (instancesReady && Boolean(instanceId));

    const { data: categories = [], isLoading: isLoadingCategories } = useQuery({
        queryKey: ["products", "categories", instanceKey],
        queryFn: () => fetchCategories({ instanceId }),
        enabled: queriesReady,
        staleTime: 1000 * 60 * 10,
    });

    const productQueryKey = useMemo(
        () => [
            "products",
            instanceKey,
            {
                page,
                limit,
                search: debouncedSearch,
                status,
                categoryId,
                minPrice: priceRange.min,
                maxPrice: priceRange.max,
                instanceId,
            },
        ],
        [instanceKey, instanceId, page, limit, debouncedSearch, status, categoryId, priceRange]
    );

    const isInstanceLoading = isSuperRole && !queriesReady;
    const { data, isLoading, isFetching } = useQuery({
        queryKey: productQueryKey,
        queryFn: () =>
            fetchProducts({
                page,
                limit,
                search: debouncedSearch,
                status: status === "ALL" ? undefined : status,
                categoryId: categoryId === "ALL" ? undefined : categoryId,
                minPrice: priceRange.min,
                maxPrice: priceRange.max,
                instanceId,
            }),
        enabled: queriesReady,
        placeholderData: (previousData) => previousData,
    });

    const products = data?.data ?? [];
    const pagination = data?.pagination ?? {
        page,
        limit,
        total: products.length,
        totalPages: Math.max(1, Math.ceil(products.length / limit)),
    };

    const pageInfoText = t("common.pagination.page_info", {
        defaultValue: "Page {page} sur {totalPages}",
    })
        .replace("{page}", String(page))
        .replace("{totalPages}", String(pagination.totalPages));

    const createMutation = useMutation({
        mutationFn: (values: ProductFormValues) =>
            createProduct(
                {
                    ...values,
                    description: values.description || undefined,
                },
                { instanceId }
            ),
        onSuccess: () => {
            toast.success(
                t("common.products.toasts.created", {
                    defaultValue: "Produit ajoutA",
                })
            );
            queryClient.invalidateQueries({
                queryKey: ["products", instanceKey],
            });
            queryClient.invalidateQueries({
                queryKey: ["products", "categories", instanceKey],
            });
            setCreateOpen(false);
            setPage(1);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.products.toasts.create_failed", {
                          defaultValue: "Impossible de crAer le produit",
                      });
            toast.error(message);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, ...values }: ProductFormValues & { id: string }) =>
            updateProduct(
                id,
                {
                    ...values,
                    description: values.description || undefined,
                },
                { instanceId }
            ),
        onSuccess: () => {
            toast.success(
                t("common.products.toasts.updated", {
                    defaultValue: "Produit mis A  jour",
                })
            );
            queryClient.invalidateQueries({
                queryKey: ["products", instanceKey],
            });
            setEditOpen(false);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.products.toasts.update_failed", {
                          defaultValue:
                              "Impossible de mettre A  jour le produit",
                      });
            toast.error(message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteProduct(id, { instanceId }),
        onSuccess: () => {
            toast.success(
                t("common.products.toasts.deleted", {
                    defaultValue: "Produit supprimA",
                })
            );
            queryClient.invalidateQueries({
                queryKey: ["products", instanceKey],
            });
            queryClient.invalidateQueries({
                queryKey: ["products", "categories", instanceKey],
            });
            setDeleteOpen(false);
            if (pagination.page > 1 && products.length === 1) {
                setPage((previous) => Math.max(1, previous - 1));
            }
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : t("common.products.toasts.delete_failed", {
                          defaultValue: "Impossible de supprimer le produit",
                      });
            toast.error(message);
        },
    });

    const handleCreate = (values: ProductFormValues) => {
        createMutation.mutate(values);
    };

    const handleEdit = (values: ProductFormValues) => {
        if (!selectedProduct) return;
        updateMutation.mutate({ ...values, id: selectedProduct.id });
    };

    const handleDelete = () => {
        if (!selectedProduct) return;
        deleteMutation.mutate(selectedProduct.id);
    };

    const selectedDefaults: ProductFormValues | undefined = selectedProduct
        ? {
              name: selectedProduct.name,
              sku: selectedProduct.sku,
              description: selectedProduct.description ?? "",
              price: selectedProduct.price,
              cost: selectedProduct.cost,
              stock: selectedProduct.stock,
              status: selectedProduct.status,
              categoryId: selectedProduct.category?.id ?? "",
          }
        : undefined;

    const isFormLoading = createMutation.isPending || updateMutation.isPending;

    if (isInstanceLoading) {
        return (
            <div className="flex min-h-[200px] items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {isFetching ? (
                <div className="text-xs text-muted-foreground">
                    {t("common.products.refreshing", {
                        defaultValue: "Actualisation des produits...",
                    })}
                </div>
            ) : null}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <ProductFilters
                    search={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                    status={status}
                    onStatusChange={(value) => {
                        setStatus(value);
                        setPage(1);
                    }}
                    categoryId={categoryId}
                    onCategoryChange={(value) => {
                        setCategoryId(value);
                        setPage(1);
                    }}
                    priceRange={priceRange}
                    onPriceRangeChange={(range) => {
                        setPriceRange(range);
                        setPage(1);
                    }}
                    categories={categories}
                    onCreate={() => {
                        setSelectedProduct(null);
                        setCreateOpen(true);
                    }}
                />

                <div className="flex items-center gap-3">
                    <ViewToggle view={viewMode} onViewChange={setViewMode} />
                    <ItemsPerPage
                        value={limit}
                        onChange={(value) => {
                            setLimit(value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            {viewMode === "list" ? (
                <ProductsTable
                    products={products}
                    isLoading={isLoading}
                    pagination={pagination}
                    page={page}
                    onPageChange={setPage}
                    onEdit={(product) => {
                        setSelectedProduct(product);
                        setEditOpen(true);
                    }}
                    onDelete={(product) => {
                        setSelectedProduct(product);
                        setDeleteOpen(true);
                    }}
                />
            ) : (
                <ProductsGrid
                    products={products}
                    isLoading={isLoading}
                    onEdit={(product) => {
                        setSelectedProduct(product);
                        setEditOpen(true);
                    }}
                    onDelete={(product) => {
                        setSelectedProduct(product);
                        setDeleteOpen(true);
                    }}
                />
            )}

            {viewMode === "grid" && pagination.totalPages > 1 && (
                <div className="flex justify-center">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={page === 1 || isLoading}
                        >
                            {t("common.pagination.previous", {
                                defaultValue: "PrAcAdent",
                            })}
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            {pageInfoText}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setPage((prev) =>
                                    Math.min(pagination.totalPages, prev + 1)
                                )
                            }
                            disabled={
                                page === pagination.totalPages || isLoading
                            }
                        >
                            {t("common.pagination.next", {
                                defaultValue: "Suivant",
                            })}
                        </Button>
                    </div>
                </div>
            )}

            <Dialog open={isCreateOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {t("common.products.dialogs.create_title", {
                                defaultValue: "Nouveau produit",
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t("common.products.dialogs.create_desc", {
                                defaultValue:
                                    "Ajoutez un produit au catalogue avec toutes ses informations commerciales.",
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <ProductForm
                        mode="create"
                        categories={categories as ProductCategory[]}
                        onSubmit={handleCreate}
                        isSubmitting={isFormLoading || isLoadingCategories}
                        submitLabel={t("common.products.form.create", {
                            defaultValue: "CrAer",
                        })}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {t("common.products.dialogs.edit_title", {
                                defaultValue: "Modifier le produit",
                            })}
                        </DialogTitle>
                        <DialogDescription>
                            {t("common.products.dialogs.edit_desc", {
                                defaultValue:
                                    "Mettez A  jour les donnAes produit et ajustez la marge facilement.",
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <ProductForm
                        mode="edit"
                        categories={categories as ProductCategory[]}
                        defaultValues={selectedDefaults}
                        onSubmit={handleEdit}
                        isSubmitting={isFormLoading}
                        submitLabel={t("common.preferences.save", {
                            defaultValue: "Enregistrer",
                        })}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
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
                                    "Cette action est dAfinitive et supprimera aussi les statistiques associAes.",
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
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending
                                    ? t("common.products.deleting", {
                                          defaultValue: "Suppression...",
                                      })
                                    : t("common.products.table.delete", {
                                          defaultValue: "Supprimer",
                                      })}
                            </Button>
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}








