"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMessagesStore } from "@/lib/store/messages";
import { useAuthStore } from "@/lib/store/auth";

export default function ChatSearchPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { startConversation } = useMessagesStore();
    const { user } = useAuthStore();

    useEffect(() => {
        const userId = searchParams.get("user");
        const rideId = searchParams.get("ride");

        if (!user) {
            router.push("/login?redirect=" + encodeURIComponent(window.location.pathname + window.location.search));
            return;
        }

        if (!userId) {
            router.push("/messages");
            return;
        }

        const setupChat = async () => {
            try {
                const conversationId = await startConversation(userId, rideId || undefined);
                router.replace(`/chat/${conversationId}`);
            } catch (error) {
                console.error("Failed to start or find conversation:", error);
                router.push("/messages");
            }
        };

        setupChat();
    }, [searchParams, user, router, startConversation]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-surface-bg">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-text-secondary font-medium">Setting up your conversation...</p>
            </div>
        </div>
    );
}
