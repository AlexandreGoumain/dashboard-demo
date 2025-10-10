import { tServer } from "@/lib/i18n";
import { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Documentation | Dashboard Demo",
};

export default async function DocsPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "common.docs.title", {
                        defaultValue: "Documentation",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "common.docs.subtitle", {
                        defaultValue:
                            "Guide d'utilisation du dashboard et bonnes pratiques.",
                    })}
                </p>
            </div>
            <div className="space-y-4 rounded-lg border border-border p-6 text-sm leading-6 text-muted-foreground">
                <p>
                    {tServer(locale, "common.docs.p1", {
                        defaultValue:
                            "La documentation détaillera la configuration du backend, les flux d'authentification, la gestion des données et les étapes de déploiement. Elle comprendra également des exemples d'intégration avec des services externes.",
                    })}
                </p>
                <p>
                    {tServer(locale, "common.docs.p2", {
                        defaultValue:
                            "Cette section sera reliée à vos guides Notion ou Confluence afin de centraliser la connaissance produit.",
                    })}
                </p>
            </div>
        </div>
    );
}
