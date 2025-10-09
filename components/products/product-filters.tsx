import { useI18n } from "@/components/providers/i18n-provider";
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

const statusOptionsBase: Array<{
    value: "ALL" | ProductStatus;
    labelKey: string;
}> = [
    { value: "ALL", labelKey: "products_ui.filters.status_all" },
    { value: "ACTIVE", labelKey: "products_ui.status.ACTIVE" },
    { value: "INACTIVE", labelKey: "products_ui.status.INACTIVE" },
    { value: "OUT_OF_STOCK", labelKey: "products_ui.status.OUT_OF_STOCK" },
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
    const { t } = useI18n();

    const statusOptions = useMemo(
        () =>
            statusOptionsBase.map((o) => ({
                value: o.value,
                label: t(o.labelKey),
            })),
        [t]
    );

    const categoryOptions = useMemo(
        () => [
            { id: "ALL", name: t("products_ui.filters.category_all") },
            ...categories,
        ],
        [categories, t]
    );

    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative lg:w-72">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder={t(
                            "products_ui.filters.search_placeholder"
                        )}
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
                        <SelectValue
                            placeholder={t("products_ui.filters.status")}
                        />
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
                        <SelectValue
                            placeholder={t("products_ui.filters.category")}
                        />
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
                        placeholder={t("products_ui.filters.price_min")}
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
                    <span className="text-xs text-muted-foreground">
                        {t("products_ui.filters.price_to")}
                    </span>
                    <Input
                        type="number"
                        placeholder={t("products_ui.filters.price_max")}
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
                <Plus className="mr-2 h-4 w-4" />{" "}
                {t("products_ui.filters.new_product")}
            </Button>
        </div>
    );
}
