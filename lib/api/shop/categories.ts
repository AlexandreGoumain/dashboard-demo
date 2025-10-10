import { api } from "@/lib/api/client";
import type { Category } from "@/lib/types/shop";
import type { Pagination } from "@/types";

type ApiListResponse<T> = {
    success: boolean;
    data: T[];
    pagination: Pagination;
};

type ApiItemResponse<T> = {
    success: boolean;
    data: T;
    message?: string;
};

// Shape returned by the backend for a category
type ApiCategory = {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    image?: string | null;
    productCount?: number | null;
    _count?: { products?: number | null } | null;
    createdAt?: string;
    updatedAt?: string;
};

function mapCategory(raw: ApiCategory): Category {
    return {
        id: raw.id,
        name: raw.name,
        slug: raw.slug,
        description: raw.description ?? "",
        image: raw.image ?? undefined,
        productCount: raw.productCount ?? raw._count?.products ?? 0,
        createdAt: raw.createdAt ?? new Date().toISOString(),
        updatedAt: raw.updatedAt ?? new Date().toISOString(),
    } as Category;
}

export async function fetchShopCategories(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: "asc" | "desc";
}): Promise<{ data: Category[]; pagination: Pagination }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params?.order) searchParams.set("order", params.order);
    const qs = searchParams.toString();
    const url = `/shop/categories${qs ? `?${qs}` : ""}`;

    const { data } = await api.get<ApiListResponse<ApiCategory>>(url);
    return {
        data: data.data.map(mapCategory),
        pagination: data.pagination,
    };
}

export async function createShopCategory(payload: {
    name: string;
    description?: string;
    image?: string;
}): Promise<Category> {
    const { data } = await api.post<ApiItemResponse<ApiCategory>>(
        "/shop/categories",
        payload
    );
    return mapCategory(data.data);
}

export async function updateShopCategory(
    id: string,
    payload: {
        name?: string;
        description?: string;
        image?: string;
    }
): Promise<Category> {
    const { data } = await api.put<ApiItemResponse<ApiCategory>>(
        `/shop/categories/${id}`,
        payload
    );
    return mapCategory(data.data);
}

export async function deleteShopCategory(id: string) {
    await api.delete(`/shop/categories/${id}`);
}
