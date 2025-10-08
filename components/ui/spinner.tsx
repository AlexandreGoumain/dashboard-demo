export function Spinner({ className }: { className?: string }) {
    return (
        <span
            className={`inline-flex h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/40 border-t-foreground ${
                className ?? ""
            }`}
            aria-hidden="true"
        />
    );
}
