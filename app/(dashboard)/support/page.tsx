import { tServer } from "@/lib/i18n";
import { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
    title: "Support | Dashboard Demo",
};

export default async function SupportPage() {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value || "fr";
    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {tServer(locale, "common.support.title", {
                        defaultValue: "Support",
                    })}
                </h1>
                <p className="text-muted-foreground">
                    {tServer(locale, "common.support.subtitle", {
                        defaultValue:
                            "Retrouvez les ressources d'aide ou contactez notre équipe.",
                    })}
                </p>
            </div>
            <div className="space-y-4 rounded-lg border border-border p-6">
                <div>
                    <h2 className="text-lg font-semibold">
                        {tServer(locale, "common.support.docs_title", {
                            defaultValue: "Documentation",
                        })}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {tServer(locale, "common.support.docs_desc", {
                            defaultValue:
                                "Accédez à la base de connaissances et aux guides pas-à-pas.",
                        })}
                    </p>
                    <a
                        href="/docs"
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                        {tServer(locale, "common.support.open_docs", {
                            defaultValue: "Ouvrir la documentation",
                        })}
                    </a>
                </div>
                <div className="border-t border-border pt-4">
                    <h2 className="text-lg font-semibold">
                        {tServer(locale, "common.support.help_title", {
                            defaultValue: "Assistance",
                        })}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {tServer(locale, "common.support.help_desc", {
                            defaultValue:
                                "Besoin d'un interlocuteur ? Envoyez un message à notre équipe.",
                        })}
                    </p>
                    <a
                        href="mailto:support@example.com"
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                        support@example.com
                    </a>
                </div>
            </div>
        </div>
    );
}
