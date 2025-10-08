"use client";

//TODO: i18n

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

const chartConfig = {
    value: {
        label: "Revenus",
    },
    electronics: {
        label: "Électronique",
        color: "hsl(221, 83%, 53%)",
    },
    furniture: {
        label: "Meubles",
        color: "hsl(262, 83%, 58%)",
    },
    clothing: {
        label: "Vêtements",
        color: "hsl(142, 71%, 45%)",
    },
    books: {
        label: "Livres",
        color: "hsl(24, 95%, 53%)",
    },
    sports: {
        label: "Sports",
        color: "hsl(340, 82%, 52%)",
    },
};

export function CategoryChart({ data, isLoading = false }: CategoryChartProps) {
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
                    Répartition par catégorie
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                    Top 5 des catégories par revenus
                </p>
            </CardHeader>
            <CardContent className="pt-6">
                {isLoading ? (
                    <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                        Chargement des catégories...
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
                                                                ?.name || name}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs text-muted-foreground">
                                                            Revenus
                                                        </span>
                                                        <span className="font-mono font-bold text-foreground">
                                                            {formatCurrency(
                                                                value as number
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs text-muted-foreground">
                                                            Produits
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
                                                        Total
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
