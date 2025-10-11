import { ProductDetailView } from "@/components/products/product-detail-view";
import type { Metadata } from "next";

interface ProductDetailPageProps {
    params: Promise<{
        productId: string;
    }>;
}

export const metadata: Metadata = {
    title: "Fiche produit | Dashboard Demo",
};

export default async function ProductDetailPage({
    params,
}: ProductDetailPageProps) {
    const { productId } = await params;

    return (
        <div className="space-y-6">
            <ProductDetailView
                productId={productId}
                listHref="/shop/products"
            />
        </div>
    );
}
