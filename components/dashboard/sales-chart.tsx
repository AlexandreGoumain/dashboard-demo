"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCurrency } from "@/lib/format";
import type { SalesPoint } from "@/types";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface SalesChartProps {
    data: SalesPoint[];
    isLoading?: boolean;
}

export function SalesChart({ data, isLoading = false }: SalesChartProps) {
    const { t } = useI18n();

    const chartConfig = {
        revenue: {
            label: t("common.analytics.sales.revenue"),
            color: "hsl(221, 83%, 53%)",
        },
        sales: {
            label: t("common.analytics.sales.sales"),
            color: "hsl(262, 83%, 58%)",
        },
    } as const;

    return (
        <Card className="border-border/50 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-bold">
                    {t("common.analytics.sales.title")}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("common.analytics.sales.subtitle")}
                </p>
            </CardHeader>
            <CardContent className="pt-6">
                {isLoading ? (
                    <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                        {t("common.analytics.sales.loading")}
                    </div>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="h-[300px] w-full"
                    >
                        <AreaChart
                            data={data}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="fillRevenue"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="var(--color-revenue)"
                                        stopOpacity={0.3}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="var(--color-revenue)"
                                        stopOpacity={0.05}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id="fillSales"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="var(--color-sales)"
                                        stopOpacity={0.3}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="var(--color-sales)"
                                        stopOpacity={0.05}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tick={{ fontSize: 12 }}
                                tickFormatter={(value) => `${value}`}
                            />
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent
                                        className="w-[180px]"
                                        formatter={(value, name) => {
                                            if (name === "revenue") {
                                                return (
                                                    <div className="flex w-full items-center justify-between gap-2">
                                                        <span className="text-muted-foreground">
                                                            {t(
                                                                "common.analytics.sales.revenue"
                                                            )}
                                                        </span>
                                                        <span className="font-mono font-bold text-foreground">
                                                            {formatCurrency(
                                                                value as number
                                                            )}
                                                        </span>
                                                    </div>
                                                );
                                            }
                                            return (
                                                <div className="flex w-full items-center justify-between gap-2">
                                                    <span className="text-muted-foreground">
                                                        {t(
                                                            "common.analytics.sales.sales"
                                                        )}
                                                    </span>
                                                    <span className="font-mono font-bold text-foreground">
                                                        {value as number}
                                                    </span>
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="var(--color-revenue)"
                                fill="url(#fillRevenue)"
                                strokeWidth={2.5}
                                dot={false}
                            />
                            <Area
                                type="monotone"
                                dataKey="sales"
                                stroke="var(--color-sales)"
                                fill="url(#fillSales)"
                                strokeWidth={2.5}
                                dot={false}
                            />
                        </AreaChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}
