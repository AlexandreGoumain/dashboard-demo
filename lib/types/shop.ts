export interface Category {
    id: string;
    name: string;
    slug: string;
    description: string;
    image?: string;
    productCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    categoryId: string;
    category?: Category;
    stock: number;
    images: string[];
    status: "active" | "draft" | "archived";
    featured: boolean;
    rating: number;
    reviewCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface Order {
    id: string;
    orderNumber: string;
    customerId: string;
    customerName: string;
    customerEmail: string;
    status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
    total: number;
    items: OrderItem[];
    shippingAddress: Address;
    createdAt: string;
    updatedAt: string;
}

export interface OrderItem {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    price: number;
}

export interface Address {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface Review {
    id: string;
    productId: string;
    productName: string;
    customerId: string;
    customerName: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
    status: "pending" | "approved" | "rejected";
    createdAt: string;
    updatedAt: string;
}

export type OrderStatus = Order["status"];
export type ProductStatus = Product["status"];
export type ReviewStatus = Review["status"];
