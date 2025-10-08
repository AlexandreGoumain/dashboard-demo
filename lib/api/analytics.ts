import type {
  ApiItemResponse,
  CategoryDistribution,
  DashboardStats,
  RecentActivity,
  SalesPoint,
  TopProduct,
} from "@/types";
import { api } from "@/lib/api/client";

export async function fetchDashboardStats() {
  const { data } =
    await api.get<ApiItemResponse<DashboardStats>>("/analytics/stats");
  return data.data;
}

export async function fetchSalesData(months = 12) {
  const { data } = await api.get<ApiItemResponse<SalesPoint[]>>(
    `/analytics/sales?months=${months}`,
  );
  return data.data;
}

export async function fetchCategoryData() {
  const { data } =
    await api.get<ApiItemResponse<CategoryDistribution[]>>(
      "/analytics/categories",
    );
  return data.data;
}

export async function fetchTopProducts(limit = 5) {
  const { data } = await api.get<ApiItemResponse<TopProduct[]>>(
    `/analytics/top-products?limit=${limit}`,
  );
  return data.data;
}

export async function fetchRecentActivity(limit = 8) {
  const { data } =
    await api.get<ApiItemResponse<RecentActivity>>(
      `/analytics/activity?limit=${limit}`,
    );
  return data.data;
}
