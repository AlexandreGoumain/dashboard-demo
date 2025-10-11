import { api } from "@/lib/api/client";
import type { Review, ReviewStatus } from "@/lib/types/shop";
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

function mapStatusFromApi(status: string): ReviewStatus {
    switch (status) {
        case "PENDING":
            return "pending";
        case "APPROVED":
            return "approved";
        case "REJECTED":
            return "rejected";
        default:
            return "pending";
    }
}

function mapStatusToApi(status: ReviewStatus): string {
    switch (status) {
        case "pending":
            return "PENDING";
        case "approved":
            return "APPROVED";
        case "rejected":
            return "REJECTED";
    }
}

type ApiReview = {
    id: string;
    productId: string;
    productName?: string | null;
    product?: { name?: string | null } | null;
    customerId: string;
    customer?: { id?: string; name?: string | null } | null;
    customerName?: string | null;
    rating: number;
    comment: string;
    status: string;
    createdAt: string;
    updatedAt: string;
};

function mapReview(raw: ApiReview): Review {
    return {
        id: raw.id,
        productId: raw.productId,
        productName: raw.product?.name ?? raw.productName ?? "",
        customerId: raw.customer?.id ?? raw.customerId,
        customerName: raw.customer?.name ?? raw.customerName ?? "",
        rating: raw.rating,
        comment: raw.comment,
        status: mapStatusFromApi(raw.status),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
    } as Review;
}

export async function fetchShopReviews(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: "asc" | "desc";
    productId?: string;
    status?: ReviewStatus;
    rating?: number;
    instanceId?: string;
}) {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.search) sp.set("search", params.search);
    if (params?.sortBy) sp.set("sortBy", params.sortBy);
    if (params?.order) sp.set("order", params.order);
    if (params?.productId) sp.set("productId", params.productId);
    if (params?.status) sp.set("status", mapStatusToApi(params.status));
    if (typeof params?.rating === "number")
        sp.set("rating", String(params.rating));
    if (params?.instanceId) sp.set("instanceId", params.instanceId);

    const qs = sp.toString();
    const { data } = await api.get<ApiListResponse<ApiReview>>(
        `/shop/reviews${qs ? `?${qs}` : ""}`
    );
    return {
        data: data.data.map(mapReview),
        pagination: data.pagination,
    };
}

export async function updateShopReviewStatus(
    id: string,
    status: ReviewStatus,
    options?: { instanceId?: string }
) {
    const body: { status: string } = { status: mapStatusToApi(status) };
    const endpoint = `/shop/reviews/${id}/status${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    const { data } = await api.patch<ApiItemResponse<ApiReview>>(
        endpoint,
        body
    );
    return mapReview(data.data);
}

export async function deleteShopReview(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/shop/reviews/${id}${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    await api.delete(endpoint);
}
