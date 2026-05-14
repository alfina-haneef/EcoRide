import { create } from 'zustand';
import { Booking } from '@/types';
import api from '../api/axios';

interface BookingsState {
    bookings: Booking[];
    isLoading: boolean;
    error: string | null;
    fetchBookings: () => Promise<void>;
    createBooking: (rideId: string, seats: number, amount: number) => Promise<void>;
    updateBooking: (id: string, updates: Partial<Booking>) => Promise<void>;
    cancelBooking: (id: string) => Promise<void>;
}

export const useBookingsStore = create<BookingsState>((set, get) => ({
    bookings: [],
    isLoading: false,
    error: null,

    fetchBookings: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/bookings/');
            set({ bookings: response.data, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch bookings', isLoading: false });
        }
    },

    createBooking: async (rideId: string, seats: number, amount: number) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/bookings/', {
                ride: rideId,
                seats_booked: seats,
                total_amount: amount
            });
            set((state) => ({
                bookings: [response.data, ...state.bookings],
                isLoading: false
            }));
        } catch (error: any) {
            set({
                error: error.response?.data?.seats_booked?.[0] || 'Booking failed',
                isLoading: false
            });
            throw error;
        }
    },

    updateBooking: async (id: string, updates: Partial<Booking>) => {
        try {
            const response = await api.patch(`/bookings/${id}/`, updates);
            set((state) => ({
                bookings: state.bookings.map(b => b.id === id ? response.data : b)
            }));
        } catch (error) {
            console.error('Failed to update booking', error);
        }
    },

    cancelBooking: async (id: string) => {
        try {
            await api.patch(`/bookings/${id}/`, { status: 'cancelled' });
            set((state) => ({
                bookings: state.bookings.map(b =>
                    b.id === id ? { ...b, status: 'cancelled' } : b
                )
            }));
        } catch (error) {
            console.error('Failed to cancel booking', error);
        }
    }
}));
