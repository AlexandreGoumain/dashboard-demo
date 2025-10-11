import { api } from "@/lib/api/client";
import type {
    ApiItemResponse,
    ApiListResponse,
    ApiMessageResponse,
    PaginatedResponse,
    ProductCategory,
    ProductDetail,
    ProductStatus,
    ProductSummary,
} from "@/types";

interface RawProduct extends ProductSummary {
    _count?: {
        sales: number;
    };
}

export interface ProductsQuery {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: "name" | "price" | "stock" | "createdAt";
    order?: "asc" | "desc";
    categoryId?: string;
    status?: ProductStatus;
    minPrice?: number;
    maxPrice?: number;
    instanceId?: string;
}

export interface ProductPayload {
    name: string;
    description?: string;
    sku: string;
    price: number;
    cost: number;
    stock: number;
    status: ProductStatus;
    categoryId: string;
    imageUrl?: string | null;
}

function buildQueryString(query: ProductsQuery): string {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    if (query.search) params.set("search", query.search);
    if (query.sortBy) params.set("sortBy", query.sortBy);
    if (query.order) params.set("order", query.order);
    if (query.categoryId) params.set("categoryId", query.categoryId);
    if (query.status) params.set("status", query.status);
    if (typeof query.minPrice === "number") {
        params.set("minPrice", String(query.minPrice));
    }
    if (typeof query.maxPrice === "number") {
        params.set("maxPrice", String(query.maxPrice));
    }
    if (query.instanceId) {
        params.set("instanceId", query.instanceId);
    }

    const qs = params.toString();
    return qs ? `?${qs}` : "";
}

function buildInstanceQuery(instanceId?: string): string {
    return instanceId
        ? `?instanceId=${encodeURIComponent(instanceId)}`
        : "";
}

export async function fetchProducts(
    query: ProductsQuery = {}
): Promise<PaginatedResponse<ProductSummary>> {
    const { data } = await api.get<ApiListResponse<RawProduct>>(
        `/products${buildQueryString(query)}`
    );

    return {
        data: data.data.map((product) => ({
            ...product,
            salesCount: product._count?.sales ?? product.salesCount ?? 0,
        })),
        pagination: data.pagination,
    };
}

export async function fetchProductById(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/products/${id}${buildInstanceQuery(
        options?.instanceId
    )}`;
    const { data } = await api.get<ApiItemResponse<ProductDetail>>(endpoint);
    return data.data;
}

export async function createProduct(
    payload: ProductPayload,
    options?: { instanceId?: string }
) {
    const endpoint = `/products${buildInstanceQuery(options?.instanceId)}`;
    const { data } = await api.post<ApiItemResponse<ProductSummary>>(
        endpoint,
        payload
    );
    return data.data;
}

export async function updateProduct(
    id: string,
    payload: Partial<ProductPayload>,
    options?: { instanceId?: string }
) {
    const endpoint = `/products/${id}${buildInstanceQuery(
        options?.instanceId
    )}`;
    const { data } = await api.put<ApiItemResponse<ProductSummary>>(
        endpoint,
        payload
    );
    return data.data;
}

export async function deleteProduct(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/products/${id}${buildInstanceQuery(
        options?.instanceId
    )}`;
    const { data } = await api.delete<ApiMessageResponse>(endpoint);
    return data.message ?? "Produit supprime";
}

export async function fetchCategories(options?: { instanceId?: string }) {
    const endpoint = `/products/categories/all${buildInstanceQuery(
        options?.instanceId
    )}`;
    const { data } = await api.get<ApiItemResponse<ProductCategory[]>>(
        endpoint
    );
    return data.data;
}
