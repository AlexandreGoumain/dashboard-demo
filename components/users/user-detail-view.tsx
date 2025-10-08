"use client";

//TODO: i18n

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
                    Chargement du profil utilisateur...
                </p>
            </div>
        );
    }

    if (error || !user) {
        return (
            <Card className="border-destructive/40 bg-destructive/5">
                <CardHeader>
                    <CardTitle>Utilisateur introuvable</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>
                        Nous n&apos;avons pas pu recuperer les informations de
                        cet utilisateur.
                    </p>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/users">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Revenir a la liste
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
                            Retour
                        </Link>
                    </Button>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {user.name}
                    </h1>
                    <p className="text-muted-foreground">
                        Profil detaille de l&apos;utilisateur et performances
                        associees.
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
                        <CardTitle>Informations principales</CardTitle>
                        <Badge variant="secondary">
                            Cree le {formatDate(user.createdAt)}
                        </Badge>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-md border border-border/60 p-3">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Email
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
                                    Role
                                </p>
                                <p className="text-sm font-medium">
                                    {user.role}
                                </p>
                            </div>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Derniere mise a jour
                            </p>
                            <p className="text-sm font-medium">
                                {formatDate(user.updatedAt)}
                            </p>
                        </div>
                        <div className="rounded-md border border-border/60 p-3">
                            <p className="text-xs text-muted-foreground">
                                Produits crees
                            </p>
                            <p className="text-sm font-medium">
                                {formatNumber(user.productsCount ?? 0)}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>Perfomances</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Produits actifs
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(stats?.totalProducts ?? 0)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Ventes cumulees
                            </p>
                            <p className="text-2xl font-semibold">
                                {formatNumber(stats?.totalSales ?? 0)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Chiffre d&apos;affaires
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
