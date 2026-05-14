"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useMessagesStore } from "@/lib/store/messages";
import { useRidesStore } from "@/lib/store/rides";
import { useAuthStore } from "@/lib/store/auth";
import { Avatar } from "@/components/ui/avatar";

export default function MessagesListPage() {
    const { user } = useAuthStore();
    const { conversations, fetchConversations, isLoading } = useMessagesStore();
    const { fetchRides, rides } = useRidesStore();

    useEffect(() => {
        fetchConversations();
        fetchRides();
    }, [fetchConversations, fetchRides]);

    if (!user) return null;

    return (
        <div className="bg-surface-bg min-h-screen py-8">
            <div className="container mx-auto px-4 max-w-3xl">
                <h1 className="text-3xl font-bold text-text-primary mb-8 bg-surface-bg sticky top-16 z-10 py-4">Messages</h1>

                <div className="space-y-2">
                    {isLoading ? (
                        <div className="text-center py-16">
                            <p className="text-text-secondary">Loading conversations...</p>
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="text-center py-16">
                            <p className="text-text-secondary">No messages yet.</p>
                        </div>
                    ) : (
                        conversations.map((conversation: any) => {
                            const otherUser = conversation.participants.find((p: any) => p.id !== user.id);
                            if (!otherUser) return null;

                            const rideData = conversation.ride ? (rides.find(r => r.id === conversation.ride) || { origin: { name: "Ride" }, destination: { name: "Destination" } }) : null;
                            const lastMsg = conversation.last_message;

                            return (
                                <Link
                                    key={conversation.id}
                                    href={`/chat/${conversation.id}`}
                                    className="flex items-center gap-4 p-4 rounded-3xl hover:bg-surface-container transition-colors"
                                >
                                    <Avatar src={otherUser.avatar_url} verified={otherUser.is_verified} size="lg" className="shrink-0" />

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-semibold text-base truncate text-text-primary">
                                                {otherUser.name}
                                            </h3>
                                            {lastMsg && (
                                                <span className="text-xs text-text-secondary shrink-0 whitespace-nowrap ml-2">
                                                    {new Date(lastMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            )}
                                        </div>

                                        {rideData && (
                                            <div className="text-xs font-medium text-brand-primary mb-1 truncate">
                                                {(rideData.origin?.name || "Ride")} → {(rideData.destination?.name || "Destination")}
                                            </div>
                                        )}

                                        <p className="text-sm truncate text-text-secondary">
                                            {lastMsg?.text || "No messages yet"}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
