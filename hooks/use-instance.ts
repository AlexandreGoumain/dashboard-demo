"use client";

import { useInstanceContext } from "@/components/providers/instance-provider";

export function useInstance() {
    return useInstanceContext();
}
