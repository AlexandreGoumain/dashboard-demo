export type UserRole = "SUPER" | "ADMIN" | "USER";

export interface ProjectInstance {
    id: string;
    name: string;
    slug: string;
    industry?: string;
    region?: string;
    plan?: string;
    createdAt: string;
    updatedAt?: string;
    logoUrl?: string | null;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: Pagination;
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string | null;
    avatarUrl?: string | null;
    instances?: ProjectInstance[];
    activeInstanceId?: string | null;
}

export interface UserSummary {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string | null;
    createdAt: string;
    updatedAt: string;
    productsCount?: number;
}

export interface UserStats {
    totalProducts: number;
    totalSales: number;
    totalRevenue: number;
}

export type ProductStatus = "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK";

export interface ProductCategory {
    id: string;
    name: string;
    slug: string;
    productsCount?: number;
}

export interface ProductSummary {
    id: string;
    name: string;
    sku: string;
    description?: string | null;
    price: number;
    cost: number;
    stock: number;
    status: ProductStatus;
    category?: ProductCategory | null;
    createdAt: string;
    updatedAt: string;
    margin: number;
    marginPercentage: number;
    salesCount?: number;
    createdBy?: {
        id: string;
        name: string;
        email: string;
    } | null;
}

export interface ProductSale {
    id: string;
    quantity: number;
    totalPrice: number;
    saleDate: string;
}

export interface ProductDetail extends ProductSummary {
    totalSales: number;
    totalRevenue: number;
    sales?: ProductSale[];
}

export interface DashboardStats {
    totalUsers: number;
    totalProducts: number;
    totalRevenue: number;
    totalSales: number;
    userGrowth: number;
    productGrowth: number;
    revenueGrowth: number;
    salesGrowth: number;
}

export interface SalesPoint {
    month: string;
    revenue: number;
    sales: number;
}

export interface CategoryDistribution {
    name: string;
    value: number;
    products: number;
}

export interface TopProduct {
    id: string;
    name: string;
    totalSales: number;
    totalRevenue: number;
    stock: number;
}

export interface RecentActivity {
    recentSales: Array<{
        id: string;
        saleDate: string;
        quantity: number;
        totalPrice: number;
        product: { name: string };
    }>;
    recentProducts: Array<{
        id: string;
        name: string;
        createdAt: string;
        createdBy: { name: string | null } | null;
    }>;
    recentUsers: Array<{
        id: string;
        name: string;
        email: string;
        createdAt: string;
    }>;
}

export interface ApiListResponse<T> {
    success: boolean;
    data: T[];
    pagination: Pagination;
}

export interface ApiItemResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export interface ApiMessageResponse {
    success: boolean;
    message: string;
}
