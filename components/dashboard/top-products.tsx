"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { TopProduct } from "@/types";

interface TopProductsProps {
    data: TopProduct[];
    isLoading?: boolean;
}

export function TopProducts({ data, isLoading = false }: TopProductsProps) {
    const { t } = useI18n();
    return (
        <Card className="border-border/50 shadow-sm my-4">
            <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-bold">
                    {t("common.analytics.top_products.title")}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("common.analytics.top_products.subtitle")}
                </p>
            </CardHeader>
            <CardContent className="space-y-3 pt-6">
                {isLoading
                    ? Array.from({ length: 5 }).map((_, index) => (
                          <div
                              key={`top-product-skeleton-${index}`}
                              className="h-16 animate-pulse rounded-lg bg-muted"
                          />
                      ))
                    : data.map((product, index) => (
                          <div
                              key={product.id}
                              className="group flex items-center justify-between rounded-lg border border-border/50 bg-muted/20 p-3 transition-all duration-200 hover:border-border hover:bg-muted/40 hover:shadow-sm"
                          >
                              <div className="flex items-center gap-3">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                                      #{index + 1}
                                  </div>
                                  <div>
                                      <p className="text-sm font-semibold leading-none">
                                          {product.name}
                                      </p>
                                      <p className="mt-1 text-xs text-muted-foreground">
                                          {formatNumber(product.totalSales)}{" "}
                                          {t(
                                              "common.analytics.top_products.sales"
                                          )}{" "}
                                          -{" "}
                                          {t(
                                              "common.analytics.top_products.stock"
                                          )}{" "}
                                          {formatNumber(product.stock)}
                                      </p>
                                  </div>
                              </div>
                              <span className="text-sm font-bold">
                                  {formatCurrency(product.totalRevenue)}
                              </span>
                          </div>
                      ))}
            </CardContent>
        </Card>
    );
}
