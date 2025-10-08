"use client";

import { ProductFilters } from "@/components/products/product-filters";
import {
    ProductForm,
    type ProductFormValues,
} from "@/components/products/product-form";
import { ProductsTable } from "@/components/products/products-table";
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
    const [page, setPage] = useState(1);
    const limit = 10;
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<"ALL" | ProductStatus>("ALL");
    const [categoryId, setCategoryId] = useState<"ALL" | string>("ALL");
    const [priceRange, setPriceRange] = useState<{
        min?: number;
        max?: number;
    }>({});
    const debouncedSearch = useDebounce(search, 400);

    const [isCreateOpen, setCreateOpen] = useState(false);
    const [isEditOpen, setEditOpen] = useState(false);
    const [isDeleteOpen, setDeleteOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<ProductSummary | null>(null);

    const queryClient = useQueryClient();

    const { data: categories = [], isLoading: isLoadingCategories } = useQuery({
        queryKey: ["products", "categories"],
        queryFn: fetchCategories,
        staleTime: 1000 * 60 * 10,
    });

    const productQueryKey = useMemo(
        () => [
            "products",
            {
                page,
                limit,
                search: debouncedSearch,
                status,
                categoryId,
                minPrice: priceRange.min,
                maxPrice: priceRange.max,
            },
        ],
        [page, limit, debouncedSearch, status, categoryId, priceRange]
    );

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
            }),
        keepPreviousData: true,
    });

    const products = data?.data ?? [];
    const pagination = data?.pagination ?? {
        page,
        limit,
        total: products.length,
        totalPages: Math.max(1, Math.ceil(products.length / limit)),
    };

    const createMutation = useMutation({
        mutationFn: (values: ProductFormValues) =>
            createProduct({
                ...values,
                description: values.description || undefined,
            }),
        onSuccess: () => {
            toast.success("Produit ajoute");
            queryClient.invalidateQueries({ queryKey: ["products"] });
            setCreateOpen(false);
            setPage(1);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : "Impossible de creer le produit";
            toast.error(message);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, ...values }: ProductFormValues & { id: string }) =>
            updateProduct(id, {
                ...values,
                description: values.description || undefined,
            }),
        onSuccess: () => {
            toast.success("Produit mis a jour");
            queryClient.invalidateQueries({ queryKey: ["products"] });
            setEditOpen(false);
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : "Impossible de mettre a jour le produit";
            toast.error(message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteProduct(id),
        onSuccess: () => {
            toast.success("Produit supprime");
            queryClient.invalidateQueries({ queryKey: ["products"] });
            setDeleteOpen(false);
            if (pagination.page > 1 && products.length === 1) {
                setPage((previous) => Math.max(1, previous - 1));
            }
        },
        onError: (error) => {
            const message =
                error instanceof Error
                    ? error.message
                    : "Impossible de supprimer le produit";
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

    return (
        <div className="space-y-6">
            {isFetching ? (
                <div className="text-xs text-muted-foreground">
                    Actualisation des produits...
                </div>
            ) : null}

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

            <Dialog open={isCreateOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Nouveau produit</DialogTitle>
                        <DialogDescription>
                            Ajoutez un produit au catalogue avec toutes ses
                            informations commerciales.
                        </DialogDescription>
                    </DialogHeader>
                    <ProductForm
                        mode="create"
                        categories={categories as ProductCategory[]}
                        onSubmit={handleCreate}
                        isSubmitting={isFormLoading || isLoadingCategories}
                        submitLabel="Creer"
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Modifier le produit</DialogTitle>
                        <DialogDescription>
                            Mettez a jour les donnees produit et ajustez la
                            marge facilement.
                        </DialogDescription>
                    </DialogHeader>
                    <ProductForm
                        mode="edit"
                        categories={categories as ProductCategory[]}
                        defaultValues={selectedDefaults}
                        onSubmit={handleEdit}
                        isSubmitting={isFormLoading}
                        submitLabel="Enregistrer"
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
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
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending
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
