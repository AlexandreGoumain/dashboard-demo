import { ReviewsView } from "@/components/shop/reviews-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Avis clients | Dashboard Demo",
};

export default function ReviewsPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border/50 pb-6">
                <h1 className="text-4xl font-bold tracking-tight">
                    Avis clients
                </h1>
                <p className="text-base text-muted-foreground">
                    Modérez et répondez aux avis de vos clients
                </p>
            </div>
            <ReviewsView />
        </div>
    );
}
