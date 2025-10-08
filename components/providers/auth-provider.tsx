"use client";

import {
    getCurrentUser,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
    type LoginPayload,
    type RegisterPayload,
} from "@/lib/api/auth";
import type { User } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    error: Error | null;
    login: (payload: LoginPayload) => Promise<User>;
    register: (payload: RegisterPayload) => Promise<User>;
    logout: () => Promise<void>;
    refetchUser: () => Promise<User | null>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(
    undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ["auth", "me"],
        queryFn: async () => {
            try {
                return await getCurrentUser();
            } catch {
                return null;
            }
        },
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
    });

    const handleLogin = React.useCallback(
        async (payload: LoginPayload) => {
            const { user } = await loginRequest(payload);
            await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
            return user;
        },
        [queryClient]
    );

    const handleRegister = React.useCallback(
        async (payload: RegisterPayload) => {
            const { user } = await registerRequest(payload);
            await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
            return user;
        },
        [queryClient]
    );

    const handleLogout = React.useCallback(async () => {
        await logoutRequest();
        queryClient.setQueryData(["auth", "me"], null);
        queryClient.removeQueries({ queryKey: ["auth"], exact: false });
    }, [queryClient]);

    const refetchUser = React.useCallback(async () => {
        const result = await refetch();
        return result.data ?? null;
    }, [refetch]);

    const value: AuthContextValue = React.useMemo(
        () => ({
            user: data ?? null,
            isLoading,
            error: error instanceof Error ? error : null,
            login: handleLogin,
            register: handleRegister,
            logout: handleLogout,
            refetchUser,
        }),
        [
            data,
            isLoading,
            error,
            handleLogin,
            handleRegister,
            handleLogout,
            refetchUser,
        ]
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuthContext() {
    const context = React.useContext(AuthContext);
    if (!context) {
        throw new Error("useAuthContext doit Ãªtre utilisÃ© dans AuthProvider");
    }
    return context;
}
