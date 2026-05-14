import { create } from 'zustand';
import { Conversation, Message } from '@/types';
import api from '../api/axios';

interface MessagesState {
    conversations: Conversation[];
    messages: Message[];
    isLoading: boolean;
    error: string | null;
    fetchConversations: () => Promise<void>;
    fetchMessages: (conversationId: string) => Promise<void>;
    sendMessage: (conversationId: string, text: string) => Promise<void>;
    startConversation: (participantId: string, rideId?: string) => Promise<string>;
}

export const useMessagesStore = create<MessagesState>((set, get) => ({
    conversations: [],
    messages: [],
    isLoading: false,
    error: null,

    fetchConversations: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/chat/conversations/');
            set({ conversations: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch conversations', isLoading: false });
        }
    },

    fetchMessages: async (conversationId: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get(`/chat/conversations/${conversationId}/messages/`);
            set({ messages: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch messages', isLoading: false });
        }
    },

    sendMessage: async (conversationId: string, text: string) => {
        try {
            const response = await api.post(`/chat/conversations/${conversationId}/messages/`, { text });
            set((state) => ({
                messages: [...state.messages, response.data],
                conversations: state.conversations.map(c =>
                    String(c.id) === String(conversationId)
                        ? { ...c, last_message: { text, sender_id: response.data.sender.id, created_at: response.data.created_at } }
                        : c
                )
            }));
        } catch (error) {
            console.error('Failed to send message', error);
        }
    },

    startConversation: async (participantId: string, rideId?: string) => {
        try {
            const response = await api.post('/chat/conversations/', {
                participant_id: participantId,
                ride_id: rideId
            });
            const conv = response.data;
            set((state) => {
                const exists = state.conversations.find(c => c.id === conv.id);
                if (exists) return state;
                return { conversations: [conv, ...state.conversations] };
            });
            return conv.id;
        } catch (error) {
            console.error('Failed to start conversation', error);
            throw error;
        }
    }
}));
