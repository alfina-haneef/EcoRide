import { create } from 'zustand';
import { RideAlert, RideRequest } from '@/types';
import api from '../api/axios';

interface RideExtrasState {
    alerts: RideAlert[];
    requests: RideRequest[];
    isLoading: boolean;
    error: string | null;
    fetchAlerts: () => Promise<void>;
    createAlert: (data: Partial<RideAlert>) => Promise<void>;
    deleteAlert: (id: string) => Promise<void>;
    fetchRequests: () => Promise<void>;
    createRequest: (data: Partial<RideRequest>) => Promise<void>;
}

export const useRideExtrasStore = create<RideExtrasState>((set) => ({
    alerts: [],
    requests: [],
    isLoading: false,
    error: null,

    fetchAlerts: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/rides/alerts/');
            set({ alerts: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch alerts', isLoading: false });
        }
    },

    createAlert: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/rides/alerts/', data);
            set((state) => ({
                alerts: [response.data, ...state.alerts],
                isLoading: false
            }));
        } catch (error) {
            set({ error: 'Failed to create alert', isLoading: false });
            throw error;
        }
    },

    deleteAlert: async (id) => {
        try {
            await api.delete(`/rides/alerts/${id}/`);
            set((state) => ({
                alerts: state.alerts.filter(a => a.id !== id)
            }));
        } catch (error) {
            console.error('Failed to delete alert', error);
        }
    },

    fetchRequests: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/rides/requests/');
            set({ requests: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch requests', isLoading: false });
        }
    },

    createRequest: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/rides/requests/', data);
            set((state) => ({
                requests: [response.data, ...state.requests],
                isLoading: false
            }));
        } catch (error) {
            set({ error: 'Failed to create request', isLoading: false });
            throw error;
        }
    }
}));
