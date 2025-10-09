"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";
import type { RecentActivity } from "@/types";
import { Clock, Package, User } from "lucide-react";

interface RecentActivityProps {
    data: RecentActivity | null;
    isLoading?: boolean;
}

export function RecentActivityWidget({
    data,
    isLoading = false,
}: RecentActivityProps) {
    const { t } = useI18n();
    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border-border/50 shadow-sm lg:col-span-1">
                <CardHeader className="border-b border-border/50 pb-4">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                        <div className="rounded-lg bg-primary/10 p-1.5">
                            <Clock className="h-4 w-4 text-primary" />
                        </div>
                        {t("common.analytics.activity.recent_sales")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoading
                        ? Array.from({ length: 3 }).map((_, index) => (
                              <div
                                  key={`sale-skeleton-${index}`}
                                  className="h-12 animate-pulse rounded-md bg-muted"
                              />
                          ))
                        : data?.recentSales.map((sale) => (
                              <div
                                  key={sale.id}
                                  className="flex items-center justify-between"
                              >
                                  <div>
                                      <p className="text-sm font-medium">
                                          {sale.product.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                          {formatDate(sale.saleDate)}{" "}
                                          {t("common.analytics.activity.at")}{" "}
                                          {sale.quantity}{" "}
                                          {t(
                                              "common.analytics.activity.pieces"
                                          )}
                                      </p>
                                  </div>
                                  <span className="text-sm font-semibold">
                                      {formatCurrency(sale.totalPrice)}
                                  </span>
                              </div>
                          ))}
                </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm lg:col-span-1">
                <CardHeader className="border-b border-border/50 pb-4">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                        <div className="rounded-lg bg-primary/10 p-1.5">
                            <Package className="h-4 w-4 text-primary" />
                        </div>
                        {t("common.analytics.activity.products_added")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoading
                        ? Array.from({ length: 3 }).map((_, index) => (
                              <div
                                  key={`product-skeleton-${index}`}
                                  className="h-12 animate-pulse rounded-md bg-muted"
                              />
                          ))
                        : data?.recentProducts.map((product) => (
                              <div key={product.id}>
                                  <p className="text-sm font-medium">
                                      {product.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                      {formatDate(product.createdAt)}{" "}
                                      {t("common.analytics.activity.at")}{" "}
                                      {product.createdBy?.name ??
                                          t(
                                              "common.analytics.activity.unassigned"
                                          )}
                                  </p>
                              </div>
                          ))}
                </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm lg:col-span-1">
                <CardHeader className="border-b border-border/50 pb-4">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                        <div className="rounded-lg bg-primary/10 p-1.5">
                            <User className="h-4 w-4 text-primary" />
                        </div>
                        {t("common.analytics.activity.new_users")}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoading
                        ? Array.from({ length: 3 }).map((_, index) => (
                              <div
                                  key={`user-skeleton-${index}`}
                                  className="h-12 animate-pulse rounded-md bg-muted"
                              />
                          ))
                        : data?.recentUsers.map((user) => (
                              <div key={user.id}>
                                  <p className="text-sm font-medium">
                                      {user.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                      {user.email}{" "}
                                      {t("common.analytics.activity.at")}{" "}
                                      {formatDate(user.createdAt)}
                                  </p>
                              </div>
                          ))}
                </CardContent>
            </Card>
        </div>
    );
}
