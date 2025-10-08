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
import { api } from "@/lib/api/client";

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

function buildQueryString(query: ProductsQuery) {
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

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchProducts(
  query: ProductsQuery = {},
): Promise<PaginatedResponse<ProductSummary>> {
  const { data } = await api.get<ApiListResponse<RawProduct>>(
    `/products${buildQueryString(query)}`,
  );

  return {
    data: data.data.map((product) => ({
      ...product,
      salesCount: product._count?.sales ?? product.salesCount ?? 0,
    })),
    pagination: data.pagination,
  };
}

export async function fetchProductById(id: string) {
  const { data } =
    await api.get<ApiItemResponse<ProductDetail>>(`/products/${id}`);
  return data.data;
}

export async function createProduct(payload: ProductPayload) {
  const { data } = await api.post<ApiItemResponse<ProductSummary>>(
    "/products",
    payload,
  );
  return data.data;
}

export async function updateProduct(
  id: string,
  payload: Partial<ProductPayload>,
) {
  const { data } = await api.put<ApiItemResponse<ProductSummary>>(
    `/products/${id}`,
    payload,
  );
  return data.data;
}

export async function deleteProduct(id: string) {
  const { data } = await api.delete<ApiMessageResponse>(`/products/${id}`);
  return data.message ?? "Produit supprimé";
}

export async function fetchCategories() {
  const { data } = await api.get<ApiItemResponse<ProductCategory[]>>(
    "/products/categories/all",
  );
  return data.data;
}
