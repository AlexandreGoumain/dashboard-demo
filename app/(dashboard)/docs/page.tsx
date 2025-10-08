import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Documentation | Dashboard Demo",
};

export default function DocsPage() {
    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Documentation
                </h1>
                <p className="text-muted-foreground">
                    Guide d&apos;utilisation du dashboard et bonnes pratiques.
                </p>
            </div>
            <div className="space-y-4 rounded-lg border border-border p-6 text-sm leading-6 text-muted-foreground">
                <p>
                    La documentation détaillera la configuration du backend, les
                    flux d&apos;authentification, la gestion des données et les
                    étapes de déploiement. Elle comprendra également des
                    exemples d&apos;intégration avec des services externes.
                </p>
                <p>
                    Cette section sera reliée à vos guides Notion ou Confluence
                    afin de centraliser la connaissance produit.
                </p>
            </div>
        </div>
    );
}
