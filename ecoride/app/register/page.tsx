"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const { register, isLoading, error } = useAuthStore();

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [localError, setLocalError] = useState("");

    const handleRegisterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError("");
        if (phone && password && name && email) {
            try {
                await register({ name, phone, email, password });
                router.push("/");
            } catch (err: any) {
                const data = err.response?.data;
                if (data) {
                    setLocalError(Object.entries(data).map(([k, v]) => `${k}: ${v}`).join(", "));
                } else {
                    setLocalError("Registration failed. Please check your details.");
                }
            }
        }
    };

    return (
        <div className="min-h-[calc(100vh-64px)] flex bg-surface-bg">
            {/* Decorative Left Panel */}
            <div className="hidden lg:flex w-1/2 bg-surface-container relative overflow-hidden flex-col items-center justify-center p-12">
                <div className="absolute top-0 left-0 w-96 h-96 bg-brand-primary rounded-full blur-3xl opacity-15 -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-primary rounded-full blur-3xl opacity-15 translate-x-1/2 translate-y-1/2" />

                <div className="relative z-10 text-center max-w-lg">
                    <h1 className="text-4xl font-bold text-brand-primary mb-6">Join EcoRide</h1>
                    <p className="text-text-secondary text-lg">The easiest way to share a ride across cities and save money.</p>
                </div>
            </div>

            {/* Form Right Panel */}
            <div className="w-full lg:w-1/2 flex flex-col px-6 py-8 md:px-16 md:py-16">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-text-primary hover:text-brand-primary mb-8 w-fit">
                    <ArrowLeft className="w-5 h-5" /> Back
                </button>

                <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center pb-20">


                    <div className="animate-in slide-in-from-right-8 fade-in duration-300 relative">
                        <h2 className="text-3xl font-bold text-text-primary mb-2">Create an account</h2>
                        <p className="text-text-secondary mb-8">Fill in your details to get started.</p>

                        {(error || localError) && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl mb-6 text-sm">
                                {error || localError}
                            </div>
                        )}

                        <form onSubmit={handleRegisterSubmit} className="space-y-4">
                            <div>
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    className="w-full h-14 bg-surface-low border-b-2 border-surface-outline rounded-t-xl px-4 text-text-primary outline-none focus:border-brand-primary"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    className="w-full h-14 bg-surface-low border-b-2 border-surface-outline rounded-t-xl px-4 text-text-primary outline-none focus:border-brand-primary"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="text"
                                    placeholder="Phone number (+91...)"
                                    className="w-full h-14 bg-surface-low border-b-2 border-surface-outline rounded-t-xl px-4 text-text-primary outline-none focus:border-brand-primary"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    placeholder="Create a Password"
                                    className="w-full h-14 bg-surface-low border-b-2 border-surface-outline rounded-t-xl px-4 text-text-primary outline-none focus:border-brand-primary"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <Button type="submit" size="lg" className="w-full h-14 text-lg" disabled={isLoading}>
                                {isLoading ? "Creating account..." : "Sign up"}
                            </Button>


                            <p className="text-center mt-6 text-text-secondary">
                                Already have an account? <Link href="/login" className="text-brand-primary font-medium hover:underline">Log in</Link>
                            </p>
                        </form>
                    </div>


                </div>
            </div>
        </div>
    );
}
