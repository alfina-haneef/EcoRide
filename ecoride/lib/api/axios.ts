import axios from 'axios';
import { useAuthStore } from '../store/auth';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8001/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Endpoints that should NOT have auth headers attached
const AUTH_SKIP_URLS = ['/users/login/', '/users/register/', '/users/login/refresh/'];

// Track if we're currently refreshing to avoid multiple concurrent refresh calls
let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

// Request interceptor: attach Bearer token, skip for auth endpoints
api.interceptors.request.use(
    (config) => {
        const isAuthEndpoint = AUTH_SKIP_URLS.some(url => config.url?.includes(url));
        if (!isAuthEndpoint) {
            const token = useAuthStore.getState().token;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: on 401, try silent token refresh before giving up
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Don't retry auth endpoints or already-retried requests
        const isAuthEndpoint = AUTH_SKIP_URLS.some(url => originalRequest?.url?.includes(url));
        if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
            originalRequest._retry = true;

            if (isRefreshing) {
                // Queue this request until the refresh completes
                return new Promise<string>((resolve) => {
                    refreshQueue.push(resolve);
                }).then((newToken) => {
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return api(originalRequest);
                });
            }

            isRefreshing = true;

            try {
                const refreshed = await useAuthStore.getState().silentRefresh();
                if (refreshed) {
                    const newToken = useAuthStore.getState().token!;
                    // Notify all queued requests
                    refreshQueue.forEach(resolve => resolve(newToken));
                    refreshQueue = [];
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return api(originalRequest);
                }
            } catch {
                // silentRefresh already cleared tokens
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;
