"use client";

import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Phone, MoreVertical, ShieldCheck } from "lucide-react";

import { useMessagesStore } from "@/lib/store/messages";
import { useRidesStore } from "@/lib/store/rides";
import { Conversation, Message, User } from "@/types";

export default function ChatPage() {
    const { id } = useParams(); // conversation ID
    const router = useRouter();
    const { user } = useAuthStore();
    const { fetchMessages, messages, sendMessage, isLoading, conversations, fetchConversations } = useMessagesStore();
    const { getRideById } = useRidesStore();

    const [inputText, setInputText] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const conversation = conversations.find(c => String(c.id) === String(id));
    const participant = conversation?.participants.find(p => p.id !== user?.id);
    const participantName = participant?.name || participant?.username || 'EcoRide User';
    const participantAvatar = participant?.avatar_url;

    useEffect(() => {
        if (id) {
            fetchMessages(id as string);
            if (conversations.length === 0) {
                fetchConversations();
            }
        }

        // Polling for new messages
        const interval = setInterval(() => {
            if (id) fetchMessages(id as string);
        }, 5000);

        return () => clearInterval(interval);
    }, [id, fetchMessages, fetchConversations, conversations.length]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (isLoading && messages.length === 0) {
        return <div className="p-20 text-center">Loading conversation...</div>;
    }

    if (!user || (!participant && !isLoading)) {
        return (
            <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
                <div className="text-center">
                    <h1 className="text-xl font-bold">{participantName}</h1>
                    <Button onClick={() => router.back()} variant="outline">Go back</Button>
                </div>
            </div>
        );
    }

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputText.trim() || !id) return;

        const text = inputText.trim();
        setInputText("");

        try {
            await sendMessage(id as string, text);
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    return (
        <div className="bg-surface-bg min-h-screen flex flex-col max-w-3xl mx-auto border-x border-surface-outline/10 h-[100dvh]">
            {/* Chat Header */}
            <div className="bg-surface-container border-b border-surface-outline/10 sticky top-0 md:top-16 z-30 shrink-0">
                <div className="px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => router.back()} className="text-text-primary hover:text-brand-primary transition-colors p-2 -ml-2">
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        {participant && (
                            <>
                                <Avatar src={participantAvatar} alt={participantName} verified={participant?.is_verified} size="md" />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between gap-4">
                                        <h3 className="font-bold text-text-primary">{participantName}</h3>
                                        <span className="text-xs text-text-secondary">{participant?.is_verified ? 'Verified Driver' : 'User'}</span>
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        <div className="flex text-amber-400">
                                            {"★".repeat(Math.floor(participant?.rating || 5))}
                                        </div>
                                        <span className="text-xs font-medium text-text-secondary">({participant?.rating || '5.0'})</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => alert(`Calling ${participantName}...`)} className="text-brand-primary">
                            <Phone className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-text-secondary">
                            <MoreVertical className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="text-center text-xs text-text-secondary my-6">
                    Chat started
                </div>

                {messages.map((msg: any, index: number) => {
                    const isMe = msg.sender?.id === user.id || msg.sender === user.id;
                    const timestamp = new Date(msg.created_at);
                    const nextMsg = messages[index + 1] as any;
                    const showTime = !nextMsg ||
                        new Date(nextMsg.created_at).getTime() - timestamp.getTime() > 300000;

                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div
                                className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${isMe
                                    ? 'bg-brand-primary text-white rounded-br-sm'
                                    : 'bg-surface-container border border-surface-outline/10 text-text-primary rounded-bl-sm'
                                    }`}
                            >
                                <p className="text-[15px] leading-relaxed">{msg.text}</p>
                            </div>
                            {showTime && (
                                <span className="text-[10px] text-text-secondary mt-1 px-1">
                                    {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            )}
                        </div>
                    );
                })}
                <div ref={messagesEndRef} className="h-2 w-full" />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-surface-bg border-t border-surface-outline/10 shrink-0 mb-safe">
                <form
                    onSubmit={handleSendMessage}
                    className="flex items-end gap-2 bg-surface-container rounded-3xl p-1.5 border border-surface-outline/20 focus-within:border-brand-primary focus-within:ring-1 focus-within:ring-brand-primary transition-all"
                >
                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 bg-transparent resize-none outline-none py-2.5 px-4 text-text-primary max-h-32 min-h-[44px]"
                        rows={1}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                            }
                        }}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!inputText.trim()}
                        className={`rounded-full shrink-0 w-11 h-11 transition-all ${inputText.trim()
                            ? 'bg-brand-primary text-white shadow-md hover:bg-brand-primary90'
                            : 'bg-surface-low text-text-tertiary border border-surface-outline/10'
                            }`}
                    >
                        <Send className="w-5 h-5 -ml-0.5 mt-0.5" />
                    </Button>
                </form>
            </div>
        </div>
    );
}
