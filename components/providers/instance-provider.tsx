"use client";

import { useAuth } from "@/hooks/use-auth";
import type { ProjectInstance } from "@/types";
import * as React from "react";

interface InstanceProviderProps {
    children: React.ReactNode;
}

interface InstanceInput {
    name: string;
    industry?: string;
    region?: string;
    plan?: string;
}

interface InstanceContextValue {
    instances: ProjectInstance[];
    activeInstance: ProjectInstance | null;
    selectInstance: (instanceId: string) => void;
    createInstance: (input: InstanceInput) => ProjectInstance | null;
    isSuper: boolean;
    ready: boolean;
}

const InstanceContext = React.createContext<
    InstanceContextValue | undefined
>(undefined);

const STORAGE_KEY = "dashboard-demo.active-instance";
const SUPER_INSTANCES_KEY = "dashboard-demo.super.instances";

const FALLBACK_SUPER_INSTANCES: ProjectInstance[] = [
    {
        id: "retail-paris",
        name: "Retail Paris",
        slug: "retail-paris",
        industry: "Retail",
        region: "FR",
        plan: "Enterprise",
        createdAt: "2023-04-12T00:00:00Z",
    },
    {
        id: "beauty-online",
        name: "Beauty Online",
        slug: "beauty-online",
        industry: "E-commerce",
        region: "EU",
        plan: "Growth",
        createdAt: "2022-11-02T00:00:00Z",
    },
    {
        id: "coffee-chain",
        name: "Coffee Chain",
        slug: "coffee-chain",
        industry: "Food & Beverage",
        region: "CA",
        plan: "Starter",
        createdAt: "2024-02-15T00:00:00Z",
    },
];

function isProjectInstance(value: unknown): value is ProjectInstance {
    if (!value || typeof value !== "object") return false;
    const candidate = value as Record<string, unknown>;
    return (
        typeof candidate.id === "string" &&
        typeof candidate.name === "string" &&
        typeof candidate.slug === "string"
    );
}

function normalizeInstances(source: unknown): ProjectInstance[] {
    if (!Array.isArray(source)) return [];
    return source
        .filter(isProjectInstance)
        .map((item) => ({
            id: item.id,
            name: item.name,
            slug: item.slug,
            industry: item.industry ?? undefined,
            region: item.region ?? undefined,
            plan: item.plan ?? undefined,
            createdAt: item.createdAt ?? new Date().toISOString(),
            updatedAt: item.updatedAt ?? undefined,
            logoUrl: item.logoUrl ?? undefined,
                }));
}

function slugifyInstanceName(name: string): string {
    const trimmed = name.trim().toLowerCase();
    const base = trimmed
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
    return base || `business-${Date.now()}`;
}

function readStoredSelection(): string | null {
    if (typeof window === "undefined") return null;
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

function persistSelectedSelection(id: string | null) {
    if (typeof window === "undefined") return;
    try {
        if (id) {
            window.localStorage.setItem(STORAGE_KEY, id);
        } else {
            window.localStorage.removeItem(STORAGE_KEY);
        }
    } catch {
        /* noop */
    }
}

function readStoredSuperInstances(): ProjectInstance[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(SUPER_INSTANCES_KEY);
        if (!raw) return [];
        return normalizeInstances(JSON.parse(raw));
    } catch {
        return [];
    }
}

function persistSuperInstances(instances: ProjectInstance[]) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(
            SUPER_INSTANCES_KEY,
            JSON.stringify(instances)
        );
    } catch {
        /* noop */
    }
}

export function InstanceProvider({ children }: InstanceProviderProps) {
    const { user } = useAuth();
    const [instances, setInstances] = React.useState<ProjectInstance[]>([]);
    const [selectedId, setSelectedId] = React.useState<string | null>(null);
    const [hydrated, setHydrated] = React.useState(false);
    const superSessionAcknowledged = React.useRef(false);

    const isSuper = user?.role === "SUPER";

    React.useEffect(() => {
        if (typeof window === "undefined") return;
        const saved = readStoredSelection();
        if (saved) {
            setSelectedId(saved);
        }
        setHydrated(true);
    }, []);

        React.useEffect(() => {
        if (!hydrated) return;

        if (!user || user.role !== "SUPER") {
            superSessionAcknowledged.current = true;
            return;
        }

        superSessionAcknowledged.current = false;
        setSelectedId(null);
        persistSelectedSelection(null);
    }, [user, hydrated]);

React.useEffect(() => {
        if (!hydrated) return;

        if (!user) {
            setInstances([]);
            setSelectedId(null);
            persistSelectedSelection(null);
            return;
        }

        const userInstances =
            Array.isArray(user.instances) && user.instances.length > 0
                ? normalizeInstances(user.instances)
                : [];

        if (userInstances.length > 0) {
            setInstances(userInstances);
            return;
        }

        if (isSuper) {
            const stored = readStoredSuperInstances();
            if (stored.length > 0) {
                setInstances(stored);
                return;
            }
            setInstances(FALLBACK_SUPER_INSTANCES);
            return;
        }

        setInstances([]);
    }, [hydrated, user, isSuper]);

    React.useEffect(() => {
        if (!hydrated) return;

        if (!instances.length) {
            setSelectedId(null);
            persistSelectedSelection(null);
            return;
        }

        if (superSessionAcknowledged.current) {
            return;
        }

        setSelectedId((previous) => {
            if (
                previous &&
                instances.some((instance) => instance.id === previous)
            ) {
                persistSelectedSelection(previous);
                return previous;
            }

            const stored = readStoredSelection();
            if (
                stored &&
                instances.some((instance) => instance.id === stored)
            ) {
                persistSelectedSelection(stored);
                return stored;
            }

            persistSelectedSelection(null);
            return null;
        });
    }, [instances, hydrated]);

    const activeInstance = React.useMemo(
        () =>
            instances.find((instance) => instance.id === selectedId) ?? null,
        [instances, selectedId]
    );

    const selectInstance = React.useCallback(
        (instanceId: string) => {
            if (!instances.some((instance) => instance.id === instanceId)) {
                return;
            }
            superSessionAcknowledged.current = true;
            setSelectedId(instanceId);
            persistSelectedSelection(instanceId);
        },
        [instances]
    );

    const createInstance = React.useCallback(
        (input: InstanceInput): ProjectInstance | null => {
            if (!isSuper) return null;
            const trimmedName = input.name.trim();
            if (!trimmedName) return null;

            const existingIds = new Set(instances.map((item) => item.id));
            const baseSlug = slugifyInstanceName(trimmedName);
            let uniqueId = baseSlug;
            let attempt = 1;
            while (existingIds.has(uniqueId)) {
                uniqueId = `${baseSlug}-${attempt}`;
                attempt += 1;
            }

            const created: ProjectInstance = {
                id: uniqueId,
                name: trimmedName,
                slug: uniqueId,
                industry: input.industry?.trim() || undefined,
                region: input.region?.trim() || undefined,
                plan: input.plan?.trim() || undefined,
                createdAt: new Date().toISOString(),
            };

            setInstances((prev) => {
                const next = [...prev, created];
                persistSuperInstances(next);
                return next;
            });

            superSessionAcknowledged.current = true;
            setSelectedId(created.id);
            persistSelectedSelection(created.id);

            return created;
        },
        [isSuper, instances]
    );

    const value = React.useMemo<InstanceContextValue>(
        () => ({
            instances,
            activeInstance,
            selectInstance,
            createInstance,
            isSuper: Boolean(isSuper),
            ready: hydrated,
        }),
        [instances, activeInstance, selectInstance, createInstance, isSuper, hydrated]
    );

    return (
        <InstanceContext.Provider value={value}>
            {children}
        </InstanceContext.Provider>
    );
}

export function useInstanceContext() {
    const context = React.useContext(InstanceContext);
    if (!context) {
        throw new Error(
            "useInstanceContext must be used within InstanceProvider"
        );
    }
    return context;
}


