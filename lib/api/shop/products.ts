import { api } from "@/lib/api/client";
import type { Category, Product, ProductStatus } from "@/lib/types/shop";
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

function mapStatusFromApi(status: string): ProductStatus {
    switch (status) {
        case "ACTIVE":
            return "active";
        case "INACTIVE":
            return "draft";
        case "OUT_OF_STOCK":
            return "archived";
        default:
            return "active";
    }
}

function mapStatusToApi(status: ProductStatus): string {
    switch (status) {
        case "active":
            return "ACTIVE";
        case "draft":
            return "INACTIVE";
        case "archived":
            return "OUT_OF_STOCK";
    }
}

type ApiCategory = {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    image?: string | null;
    _count?: { products?: number | null } | null;
    productCount?: number | null;
    createdAt?: string;
    updatedAt?: string;
};

function mapCategory(raw: ApiCategory): Category {
    return {
        id: raw?.id,
        name: raw?.name,
        slug: raw?.slug,
        description: raw?.description ?? "",
        image: raw?.image ?? undefined,
        productCount: raw?._count?.products ?? raw?.productCount ?? 0,
        createdAt: raw?.createdAt ?? new Date().toISOString(),
        updatedAt: raw?.updatedAt ?? new Date().toISOString(),
    } as Category;
}

type ApiProduct = {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    price: number;
    compareAtPrice?: number | null;
    categoryId: string;
    category?: ApiCategory | null;
    stock?: number | null;
    images?: string[] | null;
    status: string; // backend enum
    featured?: boolean | null;
    rating?: number | null;
    reviewCount?: number | null;
    _count?: { reviews?: number | null } | null;
    createdAt: string;
    updatedAt: string;
};

function mapProduct(raw: ApiProduct): Product {
    return {
        id: raw.id,
        name: raw.name,
        slug: raw.slug,
        description: raw.description ?? "",
        price: raw.price,
        compareAtPrice: raw.compareAtPrice ?? undefined,
        categoryId: raw.categoryId,
        category: raw.category ? mapCategory(raw.category) : undefined,
        stock: raw.stock ?? 0,
        images: Array.isArray(raw.images) ? raw.images : [],
        status: mapStatusFromApi(raw.status),
        featured: Boolean(raw.featured),
        rating: Number(raw.rating ?? 0),
        reviewCount: Number(raw.reviewCount ?? raw._count?.reviews ?? 0),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
    } as Product;
}

export async function fetchShopProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: "asc" | "desc";
    categoryId?: string;
    status?: ProductStatus;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
    instanceId?: string;
}) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params?.order) searchParams.set("order", params.order);
    if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
    if (params?.status)
        searchParams.set("status", mapStatusToApi(params.status));
    if (typeof params?.minPrice === "number")
        searchParams.set("minPrice", String(params.minPrice));
    if (typeof params?.maxPrice === "number")
        searchParams.set("maxPrice", String(params.maxPrice));
    if (typeof params?.featured === "boolean")
        searchParams.set("featured", String(params.featured));
    if (params?.instanceId)
        searchParams.set("instanceId", params.instanceId);

    const qs = searchParams.toString();
    const url = `/shop/products${qs ? `?${qs}` : ""}`;

    const { data } = await api.get<ApiListResponse<ApiProduct>>(url);
    return {
        data: data.data.map(mapProduct),
        pagination: data.pagination,
    };
}

type CreateShopProductPayload = {
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    categoryId: string;
    stock: number;
    status: ProductStatus;
    featured: boolean;
    images?: string[];
};

type ApiCreateProductPayload = Omit<CreateShopProductPayload, "status"> & {
    status: string;
};

export async function createShopProduct(
    payload: CreateShopProductPayload & { instanceId?: string }
) {
    const { instanceId, ...rest } = payload;
    const body: ApiCreateProductPayload = {
        ...rest,
        status: mapStatusToApi(rest.status),
    };
    const endpoint = `/shop/products${
        instanceId ? `?instanceId=${encodeURIComponent(instanceId)}` : ""
    }`;
    const { data } = await api.post<ApiItemResponse<ApiProduct>>(
        endpoint,
        body
    );
    return mapProduct(data.data);
}

type UpdateShopProductPayload = Partial<{
    name: string;
    description: string;
    price: number;
    compareAtPrice: number;
    categoryId: string;
    stock: number;
    status: ProductStatus;
    featured: boolean;
    images: string[];
}>;

export async function updateShopProduct(
    id: string,
    payload: UpdateShopProductPayload,
    options?: { instanceId?: string }
) {
    type ApiUpdatePayload = Partial<
        Omit<ApiCreateProductPayload, "categoryId"> & { categoryId: string }
    >;
    const body: ApiUpdatePayload = {
        ...payload,
        ...(payload.status ? { status: mapStatusToApi(payload.status) } : {}),
    } as ApiUpdatePayload;
    const endpoint = `/shop/products/${id}${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    const { data } = await api.put<ApiItemResponse<ApiProduct>>(
        endpoint,
        body
    );
    return mapProduct(data.data);
}

export async function deleteShopProduct(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/shop/products/${id}${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    await api.delete(endpoint);
}
