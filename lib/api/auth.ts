import { api } from "@/lib/api/client";
import type {
    ApiItemResponse,
    ApiMessageResponse,
    User,
    UserRole,
} from "@/types";

export interface AuthSuccess {
    user: User;
    token: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload extends LoginPayload {
    name: string;
    role?: UserRole;
}

export async function login(payload: LoginPayload) {
    const { data } = await api.post<ApiItemResponse<AuthSuccess>>(
        "/auth/login",
        payload
    );

    return data.data;
}

export async function register(payload: RegisterPayload) {
    const { data } = await api.post<ApiItemResponse<AuthSuccess>>(
        "/auth/register",
        payload
    );

    return data.data;
}

export async function logout() {
    await api.post<ApiMessageResponse>("/auth/logout");
}

export async function getCurrentUser() {
    const { data } = await api.get<ApiItemResponse<User>>("/auth/me");
    return data.data;
}
