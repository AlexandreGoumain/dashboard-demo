"use client";

//TODO: i18n

import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/use-auth";
import { useInstance } from "@/hooks/use-instance";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const router = useRouter();
    const { user, logout, isLoading } = useAuth();
    const { activeInstance, isSuper: isSuperRole, ready: instanceReady } =
        useInstance();

    useEffect(() => {
        if (!isLoading && !user) {
            router.replace("/login");
        }
    }, [isLoading, user, router]);

    useEffect(() => {
        if (
            !isLoading &&
            user?.role === "SUPER" &&
            instanceReady &&
            !activeInstance
        ) {
            router.replace("/select-business");
        }
    }, [isLoading, user, instanceReady, activeInstance, router]);

    if (isLoading || (!user && typeof window !== "undefined")) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3">
                    <Spinner className="h-8 w-8" />
                    <p className="text-sm text-muted-foreground">
                        Chargement de votre session...
                    </p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    if (isSuperRole && (!instanceReady || !activeInstance)) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar />
            <div className="flex flex-1 flex-col">
                <Navbar user={user} onSignOut={logout} />
                <main className="flex-1 space-y-6 px-4 pb-10 pt-6 md:px-8 lg:px-10">
                    {children}
                </main>
            </div>
        </div>
    );
}

