import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import api from '../api/axios';

interface AuthState {
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isLoading: boolean;
    error: string | null;
    _hasHydrated: boolean;
    setHasHydrated: (val: boolean) => void;
    login: (email: string, password: string) => Promise<void>;
    register: (data: { name: string; email: string; phone: string; password: string }) => Promise<void>;
    logout: () => void;
    updateProfile: (data: Partial<User>) => Promise<void>;
    checkAuth: () => Promise<void>;
    silentRefresh: () => Promise<boolean>;
    fetchUserProfile: (id: string) => Promise<User | undefined>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            refreshToken: null,
            isLoading: false,
            error: null,
            _hasHydrated: false,
            setHasHydrated: (val: boolean) => set({ _hasHydrated: val }),

            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.post('/users/login/', {
                        username: email,
                        password
                    });

                    set({
                        user: response.data.user,
                        token: response.data.access,
                        refreshToken: response.data.refresh,
                        isLoading: false
                    });
                } catch (error: any) {
                    set({
                        error: error.response?.data?.detail || 'Login failed',
                        isLoading: false
                    });
                    throw error;
                }
            },

            register: async (data) => {
                set({ isLoading: true, error: null });
                try {
                    await api.post('/users/register/', data);
                    await get().login(data.email, data.password);
                } catch (error: any) {
                    set({
                        error: JSON.stringify(error.response?.data) || 'Registration failed',
                        isLoading: false
                    });
                    throw error;
                }
            },

            logout: () => {
                set({ user: null, token: null, refreshToken: null, error: null });
            },

            silentRefresh: async () => {
                const { refreshToken } = get();
                if (!refreshToken) return false;
                try {
                    const response = await api.post('/users/login/refresh/', { refresh: refreshToken });
                    set({ token: response.data.access });
                    if (response.data.refresh) {
                        set({ refreshToken: response.data.refresh });
                    }
                    return true;
                } catch {
                    set({ user: null, token: null, refreshToken: null });
                    return false;
                }
            },

            updateProfile: async (data: Partial<User>) => {
                try {
                    const response = await api.patch('/users/me/', data);
                    set({ user: response.data });
                } catch (error) {
                    console.error('Failed to update profile', error);
                }
            },

            checkAuth: async () => {
                const { token, silentRefresh } = get();
                if (!token) return;

                try {
                    const response = await api.get('/users/me/');
                    set({ user: response.data });
                } catch (error: any) {
                    if (error.response?.status === 401) {
                        const refreshed = await silentRefresh();
                        if (refreshed) {
                            try {
                                const response = await api.get('/users/me/');
                                set({ user: response.data });
                            } catch {
                                get().logout();
                            }
                        }
                    }
                }
            },

            fetchUserProfile: async (id: string) => {
                try {
                    const response = await api.get(`/users/me/`);
                    return response.data;
                } catch (error) {
                    return undefined;
                }
            }
        }),
        {
            name: 'ecoride-auth-storage',
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                refreshToken: state.refreshToken,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
