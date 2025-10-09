"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { fetchUserById, fetchUserStats } from "@/lib/api/users";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Mail, Shield } from "lucide-react";
import Link from "next/link";

interface UserDetailViewProps {
    userId: string;
}

export function UserDetailView({ userId }: UserDetailViewProps) {
    const { t } = useI18n();
    const {
        data: user,
        isLoading: isLoadingUser,
        error: userError,
    } = useQuery({
        queryKey: ["users", "detail", userId],
        queryFn: () => fetchUserById(userId),
    });

    const {
        data: stats,
        isLoading: isLoadingStats,
        error: statsError,
    } = useQuery({
        queryKey: ["users", "stats", userId],
        queryFn: () => fetchUserStats(userId),
        enabled: Boolean(userId),
    });

    const isLoading = isLoadingUser || isLoadingStats;
    const error = userError ?? statsError;

    if (isLoading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
                <Spinner className="h-8 w-8" />
                <p className="text-sm text-muted-foreground">
                    {t("users_ui.detail.loading")}
                </p>
            </div>
        );
    }

    if (error || !user) {
        return (
            <Card className="border-destructive/40 bg-destructive/5">
                <CardHeader>
                    <CardTitle>
                        {t("users_ui.detail.not_found_title")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>{t("users_ui.detail.not_found_desc")}</p>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/users">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("users_ui.detail.back_to_list")}
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                    <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="-ml-2 w-fit"
                    >
                        <Link href="/users">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("users_ui.detail.back")}
                        </Link>
                    </Button>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {user.name}
                    </h1>
                    <p className="text-muted-foreground">
                        {t("users_ui.detail.subtitle")}
                    </p>
                </div>
                <Badge variant="outline" className="gap-1 capitalize">
                    <Shield className="h-3.5 w-3.5" />
                    {user.role.toLowerCase()}
                </Badge>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="border-border/60 lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>{t("users_ui.detail.main_info")}</CardTitle>
                        <Badge variant="secondary">
                            {t("users_ui.detail.created_on")}{" "}
                            {formatDate(user.createdAt)}
                        </Badge>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-md border border-border/60 p-3">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {t("users_ui.detail.email")}
                                </p>
                                <p className="text-sm font-medium">
                                    {user.email}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-md border border-border/60 p-3">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {t("users_ui.detail.role")}
                                </p>
                                <p className="text-sm font-medium">
                                    {user.role}
                                </p>
                            </div>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("users_ui.detail.last_update")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatDate(user.updatedAt)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                {t("users_ui.detail.products_created")}
                            </p>
                            <p className="text-sm font-medium">
                                {formatNumber(user.productsCount ?? 0)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>
                            {t("users_ui.detail.performance")}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t("users_ui.detail.active_products")}
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(stats?.totalProducts ?? 0)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t("users_ui.detail.total_sales")}
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(stats?.totalSales ?? 0)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {t("users_ui.detail.revenue")}
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatCurrency(stats?.totalRevenue ?? 0)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
