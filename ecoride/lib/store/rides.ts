import { create } from 'zustand';
import { Ride, RideFilters } from '@/types';
import api from '../api/axios';

interface RidesState {
    rides: Ride[];
    isLoading: boolean;
    error: string | null;
    fetchRides: () => Promise<void>;
    addRide: (ride: any) => Promise<void>;
    updateRide: (id: string, updates: Partial<Ride>) => Promise<void>;
    cancelRide: (id: string) => Promise<void>;
    getRideById: (id: string) => Promise<Ride | undefined>;
    searchRides: (filters: RideFilters) => Promise<void>;
}

export const useRidesStore = create<RidesState>((set, get) => ({
    rides: [],
    isLoading: false,
    error: null,

    fetchRides: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/rides/');
            set({ rides: response.data, isLoading: false });
        } catch (error: any) {
            set({ error: 'Failed to fetch rides', isLoading: false });
        }
    },

    addRide: async (rideData: any) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/rides/', rideData);
            set((state) => ({
                rides: [response.data, ...state.rides],
                isLoading: false
            }));
        } catch (error: any) {
            set({ error: 'Failed to add ride', isLoading: false });
            throw error;
        }
    },

    updateRide: async (id: string, updates: Partial<Ride>) => {
        try {
            const response = await api.patch(`/rides/${id}/`, updates);
            set((state) => ({
                rides: state.rides.map(r => r.id === id ? response.data : r)
            }));
        } catch (error) {
            console.error('Failed to update ride', error);
        }
    },

    cancelRide: async (id: string) => {
        try {
            await api.patch(`/rides/${id}/`, { status: 'cancelled' });
            set((state) => ({
                rides: state.rides.map(r =>
                    r.id === id ? { ...r, status: 'cancelled' } : r
                )
            }));
        } catch (error) {
            console.error('Failed to cancel ride', error);
        }
    },

    getRideById: async (id: string) => {
        const existing = get().rides.find(r => r.id === id);
        if (existing) return existing;

        try {
            const response = await api.get(`/rides/${id}/`);
            return response.data;
        } catch (error) {
            return undefined;
        }
    },

    searchRides: async (filters: RideFilters) => {
        set({ isLoading: true, error: null });
        try {
            const params: any = {};
            if (filters.from) params.from = filters.from;
            if (filters.to) params.to = filters.to;
            if (filters.date) params.date = filters.date;
            if (filters.seats) params.seats = filters.seats;

            const response = await api.get('/rides/', { params });
            set({ rides: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to search rides', isLoading: false });
        }
    }
}));
