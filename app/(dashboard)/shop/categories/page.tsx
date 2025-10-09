import { CategoriesView } from "@/components/shop/categories-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Catégories | Dashboard Demo",
};

export default function CategoriesPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">Catégories</h1>
                <p className="text-base text-muted-foreground">
                    Organisez vos produits par catégorie
                </p>
            </div>
            <CategoriesView />
        </div>
    );
}
