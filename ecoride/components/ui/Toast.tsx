'use client';

import { useEffect } from 'react';
import { useToastStore, Toast as ToastType } from '@/lib/store/toast';

function ToastItem({ toast }: { toast: ToastType }) {
    const removeToast = useToastStore((s) => s.removeToast);

    const icons: Record<string, string> = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ',
    };

    const colors: Record<string, string> = {
        success: 'bg-emerald-600',
        error: 'bg-red-600',
        warning: 'bg-amber-500',
        info: 'bg-blue-600',
    };

    return (
        <div
            className={`${colors[toast.type]} text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 min-w-[300px] max-w-md animate-slide-up backdrop-blur-xl`}
            role="alert"
        >
            <span className="text-lg font-bold shrink-0">{icons[toast.type]}</span>
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button
                onClick={() => removeToast(toast.id)}
                className="ml-2 text-white/70 hover:text-white transition-colors text-sm shrink-0"
                aria-label="Dismiss"
            >
                ✕
            </button>
        </div>
    );
}

export function ToastContainer() {
    const toasts = useToastStore((s) => s.toasts);

    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} />
            ))}
        </div>
    );
}
