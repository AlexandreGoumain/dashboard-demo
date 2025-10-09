import { OrdersView } from "@/components/shop/orders-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Commandes | Dashboard Demo",
};

export default function OrdersPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">Commandes</h1>
                <p className="text-base text-muted-foreground">
                    Gérez et suivez toutes vos commandes
                </p>
            </div>
            <OrdersView />
        </div>
    );
}
