import type {
  ApiItemResponse,
  ApiListResponse,
  PaginatedResponse,
  UserRole,
  UserStats,
  UserSummary,
} from "@/types";
import { api } from "@/lib/api/client";

interface RawUser extends UserSummary {
  _count?: {
    products: number;
  };
}

export interface UsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "name" | "email" | "createdAt";
  order?: "asc" | "desc";
}

export interface UserPayload {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatar?: string | null;
}

function buildQueryString(query: UsersQuery) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.search) params.set("search", query.search);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.order) params.set("order", query.order);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchUsers(query: UsersQuery = {}): Promise<PaginatedResponse<UserSummary>> {
  const { data } = await api.get<ApiListResponse<RawUser>>(`/users${buildQueryString(query)}`);

  return {
    data: data.data.map((user) => ({
      ...user,
      productsCount: user._count?.products ?? user.productsCount ?? 0,
    })),
    pagination: data.pagination,
  };
}

export async function fetchUserById(id: string) {
  const { data } = await api.get<ApiItemResponse<RawUser>>(`/users/${id}`);
  return {
    ...data.data,
    productsCount: data.data._count?.products ?? data.data.productsCount ?? 0,
  } satisfies UserSummary;
}

export async function fetchUserStats(id: string) {
  const { data } = await api.get<ApiItemResponse<UserStats>>(`/users/${id}/stats`);
  return data.data;
}

export async function createUser(payload: UserPayload) {
  const { data } = await api.post<ApiItemResponse<UserSummary>>("/users", payload);
  return data.data;
}

export async function updateUser(id: string, payload: Partial<UserPayload>) {
  const { data } = await api.put<ApiItemResponse<UserSummary>>(`/users/${id}`, payload);
  return data.data;
}

export async function deleteUser(id: string) {
  const { data } = await api.delete<ApiItemResponse<{ message: string }>>(`/users/${id}`);
  return data.message ?? "Utilisateur supprime";
}
