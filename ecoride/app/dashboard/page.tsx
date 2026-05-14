"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/lib/store/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Route, Users, Star, IndianRupee, MapPin, Bell, Send, Trash2, Loader2 } from "lucide-react";
import { useRideExtrasStore } from "@/lib/store/ride-extras";
import api from "@/lib/api/axios";

interface DashboardData {
    driver: {
        rides_published: number;
        total_passengers: number;
        total_earnings: number;
        rating: number;
        earnings_chart: { week: string; earnings: number }[];
        recent_payouts: { date: string; amount: number; route: string; booking_id: number }[];
    };
    passenger: {
        trips: number;
        cities_visited: number;
        total_spent: number;
        reviews_given: number;
    };
}

export default function DashboardPage() {
    const { user } = useAuthStore();
    const { alerts, requests, fetchAlerts, fetchRequests, deleteAlert } = useRideExtrasStore();
    const [view, setView] = useState<"driver" | "passenger">("driver");
    const [dashData, setDashData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchDashboard = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/users/dashboard/');
            setDashData(res.data);
        } catch {
            console.error("Failed to fetch dashboard stats");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
        fetchAlerts();
        fetchRequests();
    }, [fetchDashboard, fetchAlerts, fetchRequests]);

    if (!user) return null;

    const driverStats = dashData?.driver;
    const passengerStats = dashData?.passenger;

    return (
        <div className="bg-surface-bg min-h-screen py-8">
            <div className="container mx-auto px-4 max-w-6xl">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div className="flex items-center gap-4">
                        <Avatar src={user.avatar_url} verified={user.is_verified} size="lg" />
                        <div>
                            <h1 className="text-2xl font-bold text-text-primary">Welcome back, {user.name?.split(' ')[0] || user.username}</h1>
                            <p className="text-text-secondary flex items-center gap-1">★ {user.rating} ({user.total_trips} trips)</p>
                        </div>
                    </div>

                    <div className="bg-surface-container rounded-full p-1 flex">
                        <button
                            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${view === 'driver' ? 'bg-surface-bg shadow-sm text-text-primary' : 'text-text-secondary'}`}
                            onClick={() => setView("driver")}
                        >
                            Driver View
                        </button>
                        <button
                            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${view === 'passenger' ? 'bg-surface-bg shadow-sm text-text-primary' : 'text-text-secondary'}`}
                            onClick={() => setView("passenger")}
                        >
                            Passenger View
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-32">
                        <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
                    </div>
                ) : view === "driver" ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats Row */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <StatCard icon={<Route />} label="Rides Published" value={(driverStats?.rides_published ?? 0).toString()} />
                            <StatCard icon={<Users />} label="Passengers" value={(driverStats?.total_passengers ?? 0).toString()} />
                            <StatCard icon={<IndianRupee />} label="Total Earnings" value={formatCurrency(driverStats?.total_earnings ?? 0)} />
                            <StatCard icon={<Star />} label="Average Rating" value={(driverStats?.rating ?? 0).toString()} />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <h2 className="text-xl font-bold text-text-primary mb-4">Earnings History</h2>
                                <Card>
                                    <CardContent className="p-6">
                                        {driverStats?.earnings_chart && driverStats.earnings_chart.length > 0 ? (
                                            <div className="h-64 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={driverStats.earnings_chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                        <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#79747E' }} />
                                                        <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} tick={{ fontSize: 12, fill: '#79747E' }} />
                                                        <Tooltip
                                                            cursor={{ fill: '#F3FAF3' }}
                                                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                            formatter={(value: number) => [`₹${value}`, "Earnings"]}
                                                        />
                                                        <Bar dataKey="earnings" radius={[4, 4, 0, 0]}>
                                                            {driverStats.earnings_chart.map((_, index) => (
                                                                <Cell key={`cell-${index}`} fill={index === driverStats.earnings_chart.length - 1 ? '#177d19' : '#8cdba0'} />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        ) : (
                                            <div className="h-64 flex items-center justify-center text-text-secondary">
                                                <p>No earnings yet. Publish a ride and get bookings to see your earnings chart.</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-text-primary mb-4">Recent Payouts</h2>
                                <Card>
                                    <CardContent className="p-6">
                                        {driverStats?.recent_payouts && driverStats.recent_payouts.length > 0 ? (
                                            <div className="space-y-6">
                                                {driverStats.recent_payouts.map((payout, i) => (
                                                    <div key={i} className="flex justify-between items-center pb-4 border-b border-surface-outline/10 last:border-0 last:pb-0">
                                                        <div>
                                                            <div className="font-medium text-text-primary">{payout.route}</div>
                                                            <div className="text-sm text-text-secondary">{payout.date}</div>
                                                        </div>
                                                        <div className="font-bold text-brand-primary">{formatCurrency(payout.amount)}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-text-secondary italic">No payouts yet. Earnings from confirmed bookings will appear here.</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Stats Row */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <StatCard icon={<Route />} label="Total Trips" value={(passengerStats?.trips ?? 0).toString()} />
                            <StatCard icon={<MapPin />} label="Cities Visited" value={(passengerStats?.cities_visited ?? 0).toString()} />
                            <StatCard icon={<IndianRupee />} label="Total Spent" value={formatCurrency(passengerStats?.total_spent ?? 0)} />
                            <StatCard icon={<Star />} label="Reviews Given" value={(passengerStats?.reviews_given ?? 0).toString()} />
                        </div>

                        {/* Alerts and Requests for Passenger */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-brand-primary" /> Active Ride Alerts
                                </h2>
                                <Card>
                                    <CardContent className="p-6">
                                        {alerts.length > 0 ? (
                                            <div className="space-y-4">
                                                {alerts.map(alert => (
                                                    <div key={alert.id} className="flex justify-between items-center pb-4 border-b border-surface-outline/10 last:border-0 last:pb-0">
                                                        <div>
                                                            <div className="font-medium text-text-primary">{alert.origin_name} → {alert.destination_name}</div>
                                                            <div className="text-sm text-text-secondary">{alert.departure_date || 'Any date'}</div>
                                                        </div>
                                                        <Button variant="ghost" size="icon" onClick={() => deleteAlert(alert.id)} className="text-text-secondary hover:text-error">
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-text-secondary italic">No active alerts. You can create them from the ride search page.</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </section>

                            <section>
                                <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Send className="w-5 h-5 text-brand-primary" /> Your Ride Requests
                                </h2>
                                <Card>
                                    <CardContent className="p-6">
                                        {requests.filter(r => r.user.id === user.id).length > 0 ? (
                                            <div className="space-y-4">
                                                {requests.filter(r => r.user.id === user.id).map(request => (
                                                    <div key={request.id} className="pb-4 border-b border-surface-outline/10 last:border-0 last:pb-0">
                                                        <div className="flex justify-between">
                                                            <div className="font-medium text-text-primary">{request.origin_name} → {request.destination_name}</div>
                                                            <Badge variant={request.status === 'open' ? 'filled' : 'secondary'}>{request.status}</Badge>
                                                        </div>
                                                        <div className="text-sm text-text-secondary mt-1">Date: {request.departure_date} • {request.seats_needed} seats needed</div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-text-secondary italic">No active requests. If you can't find a ride, you can post a request.</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </section>
                        </div>

                        <div className="mt-12 text-center py-20 bg-surface-container rounded-[48px] border border-surface-outline/10">
                            <h3 className="text-2xl font-bold text-text-primary mb-2">Ready for your next adventure?</h3>
                            <p className="text-text-secondary mb-8">Traveling together saves costs and reduces carbon footprint.</p>
                            <div className="flex gap-4 justify-center">
                                <a href="/rides" className="bg-brand-primary text-white px-8 py-3 rounded-full font-medium hover:bg-brand-primary90 transition-colors">Find a ride</a>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="w-10 h-10 bg-brand-primary10 text-brand-primary rounded-full flex items-center justify-center mb-4">
                    {icon}
                </div>
                <div className="text-sm font-medium text-text-secondary mb-1">{label}</div>
                <div className="text-3xl font-bold text-text-primary">{value}</div>
            </CardContent>
        </Card>
    );
}
