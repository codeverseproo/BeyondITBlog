"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initializeSignals } from "@/src/utils/SignalManager";

export default function SignalInitializer() {
    const pathname = usePathname();

    useEffect(() => {
        // Extract context from URL or DOM if possible, 
        // or rely on SignalManager to infer from DOM
        // For now, we pass basic context
        const category = pathname.split("/")[2] || "general";
        initializeSignals([], category);
    }, [pathname]);

    return null;
}
