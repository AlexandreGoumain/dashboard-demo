import { ProductsView } from "@/components/products/products-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Produits | Dashboard Demo",
};

export default function ProductsPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">Produits</h1>
                <p className="text-base text-muted-foreground">
                    Contrôlez votre catalogue, les stocks et la rentabilité de
                    vos offres
                </p>
            </div>
            <ProductsView />
        </div>
    );
}
