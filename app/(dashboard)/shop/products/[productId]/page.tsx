import { ProductDetailView } from "@/components/products/product-detail-view";
import type { Metadata } from "next";

interface ProductDetailPageProps {
    params: {
        productId: string;
    };
}

export const metadata: Metadata = {
    title: "Fiche produit | Dashboard Demo",
};

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
    return (
        <div className="space-y-6">
            <ProductDetailView
                productId={params.productId}
                listHref="/shop/products"
            />
        </div>
    );
}
