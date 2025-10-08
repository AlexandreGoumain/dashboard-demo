import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Support | Dashboard Demo",
};

export default function SupportPage() {
    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Support
                </h1>
                <p className="text-muted-foreground">
                    Retrouvez les ressources d&apos;aide ou contactez notre
                    équipe.
                </p>
            </div>
            <div className="space-y-4 rounded-lg border border-border p-6">
                <div>
                    <h2 className="text-lg font-semibold">Documentation</h2>
                    <p className="text-sm text-muted-foreground">
                        Accédez à la base de connaissances et aux guides
                        pas-à-pas.
                    </p>
                    <a
                        href="/docs"
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                        Ouvrir la documentation
                    </a>
                </div>
                <div className="border-t border-border pt-4">
                    <h2 className="text-lg font-semibold">Assistance</h2>
                    <p className="text-sm text-muted-foreground">
                        Besoin d&apos;un interlocuteur ? Envoyez un message à
                        notre équipe.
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
