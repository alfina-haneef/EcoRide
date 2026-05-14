import { create } from 'zustand';
import api from '../api/axios';

export interface ReviewUser {
    id: number;
    name: string;
    avatar_url: string | null;
    rating: number;
}

export interface Review {
    id: number;
    booking: number;
    reviewer: ReviewUser;
    reviewee: ReviewUser;
    rating: number;
    comment: string;
    tags: string[];
    created_at: string;
}

interface ReviewsState {
    reviews: Review[];
    isLoading: boolean;
    error: string | null;
    fetchUserReviews: (userId: number) => Promise<void>;
    submitReview: (data: { booking: number; rating: number; comment: string; tags?: string[] }) => Promise<void>;
}

export const useReviewsStore = create<ReviewsState>((set) => ({
    reviews: [],
    isLoading: false,
    error: null,

    fetchUserReviews: async (userId: number) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get(`/bookings/reviews/user/${userId}/`);
            set({ reviews: response.data, isLoading: false });
        } catch {
            set({ error: 'Failed to fetch reviews', isLoading: false });
        }
    },

    submitReview: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.post('/bookings/reviews/', data);
            set((state) => ({
                reviews: [response.data, ...state.reviews],
                isLoading: false
            }));
        } catch (error: any) {
            const message = error?.response?.data?.detail || error?.response?.data?.[0] || 'Failed to submit review';
            set({ error: message, isLoading: false });
            throw error;
        }
    }
}));
