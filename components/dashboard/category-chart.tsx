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
import type { CategoryDistribution } from "@/types";
import { Label, Pie, PieChart } from "recharts";

interface CategoryChartProps {
    data: CategoryDistribution[];
    isLoading?: boolean;
}

export function CategoryChart({ data, isLoading = false }: CategoryChartProps) {
    const { t } = useI18n();

    const chartConfig = {
        value: {
            label: t("common.analytics.categories.value"),
        },
        electronics: {
            label: t("common.analytics.categories.labels.electronics"),
            color: "hsl(221, 83%, 53%)",
        },
        furniture: {
            label: t("common.analytics.categories.labels.furniture"),
            color: "hsl(262, 83%, 58%)",
        },
        clothing: {
            label: t("common.analytics.categories.labels.clothing"),
            color: "hsl(142, 71%, 45%)",
        },
        books: {
            label: t("common.analytics.categories.labels.books"),
            color: "hsl(24, 95%, 53%)",
        },
        sports: {
            label: t("common.analytics.categories.labels.sports"),
            color: "hsl(340, 82%, 52%)",
        },
    } as const;

    const chartData = data.slice(0, 5).map((item, index) => ({
        ...item,
        fill: `var(--color-${
            Object.keys(chartConfig).filter((k) => k !== "value")[index] ||
            "electronics"
        })`,
    }));

    const totalValue = chartData.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Card className="border-border/50 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-bold">
                    {t("common.analytics.categories.title")}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("common.analytics.categories.subtitle")}
                </p>
            </CardHeader>
            <CardContent className="pt-6">
                {isLoading ? (
                    <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                        {t("common.analytics.categories.loading")}
                    </div>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="mx-auto h-[300px] w-full"
                    >
                        <PieChart>
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent
                                        className="w-[200px]"
                                        formatter={(value, name, item) => {
                                            const products =
                                                item.payload?.products || 0;
                                            return (
                                                <div className="flex w-full flex-col gap-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-muted-foreground">
                                                            {item.payload
                                                                ?.name ||
                                                                (name as string)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs text-muted-foreground">
                                                            {t(
                                                                "common.analytics.categories.revenue"
                                                            )}
                                                        </span>
                                                        <span className="font-mono font-bold text-foreground">
                                                            {formatCurrency(
                                                                value as number
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs text-muted-foreground">
                                                            {t(
                                                                "common.analytics.categories.products"
                                                            )}
                                                        </span>
                                                        <span className="font-mono font-bold text-foreground">
                                                            {products}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />
                            <ChartLegend
                                content={<ChartLegendContent nameKey="name" />}
                                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
                            />
                            <Pie
                                data={chartData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={60}
                                outerRadius={90}
                                strokeWidth={5}
                                paddingAngle={2}
                            >
                                <Label
                                    content={({ viewBox }) => {
                                        if (
                                            viewBox &&
                                            "cx" in viewBox &&
                                            "cy" in viewBox
                                        ) {
                                            return (
                                                <text
                                                    x={viewBox.cx}
                                                    y={viewBox.cy}
                                                    textAnchor="middle"
                                                    dominantBaseline="middle"
                                                >
                                                    <tspan
                                                        x={viewBox.cx}
                                                        y={viewBox.cy}
                                                        className="fill-foreground text-2xl font-bold"
                                                    >
                                                        {formatCurrency(
                                                            totalValue
                                                        )}
                                                    </tspan>
                                                    <tspan
                                                        x={viewBox.cx}
                                                        y={
                                                            (viewBox.cy || 0) +
                                                            20
                                                        }
                                                        className="fill-muted-foreground text-xs"
                                                    >
                                                        {t(
                                                            "common.analytics.categories.total"
                                                        )}
                                                    </tspan>
                                                </text>
                                            );
                                        }
                                    }}
                                />
                            </Pie>
                        </PieChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}
