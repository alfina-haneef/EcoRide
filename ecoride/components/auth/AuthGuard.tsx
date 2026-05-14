"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";

const PUBLIC_PATHS = ["/login", "/register"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, _hasHydrated } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Wait for Zustand persist to rehydrate from localStorage before deciding
        if (!_hasHydrated) return;
        if (!user && !PUBLIC_PATHS.includes(pathname)) {
            router.push("/login");
        }
    }, [user, pathname, router, _hasHydrated]);

    // During rehydration: show a blank screen to avoid premature redirect
    if (!_hasHydrated) {
        return <div className="min-h-screen bg-surface-bg" />;
    }

    // After hydration: hold while redirecting if not authenticated
    if (!user && !PUBLIC_PATHS.includes(pathname)) {
        return <div className="min-h-screen bg-surface-bg" />;
    }

    return <>{children}</>;
}
