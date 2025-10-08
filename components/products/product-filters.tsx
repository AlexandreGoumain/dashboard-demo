import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { ProductCategory, ProductStatus } from "@/types";
import { Plus, Search } from "lucide-react";
import { useMemo } from "react";

//TODO: i18n

interface ProductFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    status: "ALL" | ProductStatus;
    onStatusChange: (value: "ALL" | ProductStatus) => void;
    categoryId: "ALL" | string;
    onCategoryChange: (value: "ALL" | string) => void;
    priceRange: { min?: number; max?: number };
    onPriceRangeChange: (range: { min?: number; max?: number }) => void;
    categories: ProductCategory[];
    onCreate: () => void;
}

const statusOptions: Array<{ value: "ALL" | ProductStatus; label: string }> = [
    { value: "ALL", label: "Tous les statuts" },
    { value: "ACTIVE", label: "Actif" },
    { value: "INACTIVE", label: "Inactif" },
    { value: "OUT_OF_STOCK", label: "Rupture" },
];

export function ProductFilters({
    search,
    onSearchChange,
    status,
    onStatusChange,
    categoryId,
    onCategoryChange,
    priceRange,
    onPriceRangeChange,
    categories,
    onCreate,
}: ProductFiltersProps) {
    const categoryOptions = useMemo(
        () => [{ id: "ALL", name: "Toutes les categories" }, ...categories],
        [categories]
    );

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative lg:w-72">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher un produit"
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        className="h-9 pl-9"
                    />
                </div>

                <Select
                    value={status}
                    onValueChange={(value: "ALL" | ProductStatus) =>
                        onStatusChange(value)
                    }
                >
                    <SelectTrigger className="h-9 lg:w-48">
                        <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                        {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={categoryId}
                    onValueChange={(value: "ALL" | string) =>
                        onCategoryChange(value)
                    }
                >
                    <SelectTrigger className="h-9 lg:w-52">
                        <SelectValue placeholder="Categorie" />
                    </SelectTrigger>
                    <SelectContent>
                        {categoryOptions.map((option) => (
                            <SelectItem key={option.id} value={option.id}>
                                {option.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                    <Input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min ?? ""}
                        onChange={(event) =>
                            onPriceRangeChange({
                                ...priceRange,
                                min: event.target.value
                                    ? Number(event.target.value)
                                    : undefined,
                            })
                        }
                        className="h-9 w-24"
                    />
                    <span className="text-xs text-muted-foreground">à</span>
                    <Input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max ?? ""}
                        onChange={(event) =>
                            onPriceRangeChange({
                                ...priceRange,
                                max: event.target.value
                                    ? Number(event.target.value)
                                    : undefined,
                            })
                        }
                        className="h-9 w-24"
                    />
                </div>
            </div>

            <Button onClick={onCreate} className="h-9 lg:w-auto">
                <Plus className="mr-2 h-4 w-4" /> Nouveau produit
            </Button>
        </div>
    );
}
