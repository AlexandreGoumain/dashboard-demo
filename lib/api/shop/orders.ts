import { api } from "@/lib/api/client";
import type { Address, Order, OrderItem, OrderStatus } from "@/lib/types/shop";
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

function mapStatusFromApi(status: string): OrderStatus {
    switch (status) {
        case "PENDING":
            return "pending";
        case "PROCESSING":
            return "processing";
        case "SHIPPED":
            return "shipped";
        case "DELIVERED":
            return "delivered";
        case "CANCELLED":
            return "cancelled";
        default:
            return "pending";
    }
}

function mapStatusToApi(status: OrderStatus): string {
    switch (status) {
        case "pending":
            return "PENDING";
        case "processing":
            return "PROCESSING";
        case "shipped":
            return "SHIPPED";
        case "delivered":
            return "DELIVERED";
        case "cancelled":
            return "CANCELLED";
    }
}

type ApiOrderItem = {
    id: string;
    productId: string;
    productName?: string | null;
    product?: { name?: string | null } | null;
    quantity: number;
    price: number;
};

function mapOrderItem(raw: ApiOrderItem): OrderItem {
    return {
        id: raw.id,
        productId: raw.productId,
        productName: raw.product?.name ?? raw.productName ?? "",
        quantity: raw.quantity,
        price: raw.price,
    } as OrderItem;
}

type ApiAddress = {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
};

function mapAddress(raw: ApiAddress): Address {
    return {
        street: raw.street,
        city: raw.city,
        state: raw.state,
        postalCode: raw.postalCode,
        country: raw.country,
    } as Address;
}

type ApiOrder = {
    id: string;
    orderNumber: string;
    customerId?: string;
    customer?: {
        id?: string;
        name?: string | null;
        email?: string | null;
    } | null;
    customerName?: string | null;
    customerEmail?: string | null;
    status: string;
    total: number;
    items?: ApiOrderItem[] | null;
    shippingAddress?: ApiAddress | null;
    shippingStreet?: string;
    shippingCity?: string;
    shippingState?: string;
    shippingPostalCode?: string;
    shippingCountry?: string;
    createdAt: string;
    updatedAt: string;
};

function mapOrder(raw: ApiOrder): Order {
    const address: Address = mapAddress(
        (raw.shippingAddress as ApiAddress | undefined) ?? {
            street: raw.shippingStreet ?? "",
            city: raw.shippingCity ?? "",
            state: raw.shippingState ?? "",
            postalCode: raw.shippingPostalCode ?? "",
            country: raw.shippingCountry ?? "",
        }
    );

    return {
        id: raw.id,
        orderNumber: raw.orderNumber,
        customerId: raw.customer?.id ?? raw.customerId,
        customerName: raw.customer?.name ?? raw.customerName ?? "",
        customerEmail: raw.customer?.email ?? raw.customerEmail ?? "",
        status: mapStatusFromApi(raw.status),
        total: raw.total,
        items: Array.isArray(raw.items) ? raw.items.map(mapOrderItem) : [],
        shippingAddress: address,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
    } as Order;
}

export async function fetchShopOrders(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: "asc" | "desc";
    status?: OrderStatus;
    customerId?: string;
    instanceId?: string;
}) {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.search) sp.set("search", params.search);
    if (params?.sortBy) sp.set("sortBy", params.sortBy);
    if (params?.order) sp.set("order", params.order);
    if (params?.status) sp.set("status", mapStatusToApi(params.status));
    if (params?.customerId) sp.set("customerId", params.customerId);
    if (params?.instanceId) sp.set("instanceId", params.instanceId);
    const qs = sp.toString();

    const { data } = await api.get<ApiListResponse<ApiOrder>>(
        `/shop/orders${qs ? `?${qs}` : ""}`
    );
    return {
        data: data.data.map(mapOrder),
        pagination: data.pagination,
    };
}

export async function getShopOrderById(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/shop/orders/${id}${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    const { data } = await api.get<ApiItemResponse<ApiOrder>>(
        endpoint
    );
    return mapOrder(data.data);
}

export async function updateShopOrderStatus(
    id: string,
    status: OrderStatus,
    options?: { instanceId?: string }
) {
    const body: { status: string } = { status: mapStatusToApi(status) };
    const endpoint = `/shop/orders/${id}/status${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    const { data } = await api.patch<ApiItemResponse<ApiOrder>>(
        endpoint,
        body
    );
    return mapOrder(data.data);
}

export async function cancelShopOrder(
    id: string,
    options?: { instanceId?: string }
) {
    const endpoint = `/shop/orders/${id}/cancel${
        options?.instanceId
            ? `?instanceId=${encodeURIComponent(options.instanceId)}`
            : ""
    }`;
    const { data } = await api.post<ApiItemResponse<ApiOrder>>(
        endpoint,
        {}
    );
    return mapOrder(data.data);
}
