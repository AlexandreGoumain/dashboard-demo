import { ProductsView } from "@/components/products/products-view";
import { tServer } from "@/lib/i18n";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Produits | Dashboard Demo",
};

export default async function ProductsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    {tServer(locale, "common.products.title", {
                        defaultValue: "Produits",
                    })}
                </h1>
                <p className="text-base text-muted-foreground">
                    {tServer(locale, "common.products.subtitle", {
                        defaultValue:
                            "Contrôlez votre catalogue, les stocks et la rentabilité de vos offres",
                    })}
                </p>
            </div>
            <ProductsView />
        </div>
    );
}
