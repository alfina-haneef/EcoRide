export type User = {
    id: string;
    username: string; // email is often used as username
    email: string;
    first_name?: string;
    last_name?: string;
    name?: string; // Virtual field from backend
    phone: string;
    avatar_url: string;
    rating: number;
    total_trips: number;
    is_verified: boolean;
    bio?: string;
    preferences: {
        smoking: boolean;
        pets: boolean;
        music: "No" | "Yes" | "Depends";
        chat: "Silent" | "Some chat" | "Chatty";
    };
    date_joined?: string;
};

export type RideStatus = "scheduled" | "active" | "completed" | "cancelled";

export type CityStop = {
    name: string;
    time: string; // ISO or HH:mm
    coordinates?: [number, number];
};

export type Ride = {
    id: string;
    driver?: User;
    origin: CityStop;
    destination: CityStop;
    stops: CityStop[];
    departure_date: string; // YYYY-MM-DD
    total_seats: number;
    available_seats: number;
    price_per_seat: number;
    status: RideStatus;
    vehicle: {
        make: string;
        model: string;
        color: string;
        photoUrl?: string; // Internal/Frontend field
    };
    preferences: {
        smoking: boolean;
        pets: boolean;
        luggage: "Small" | "Backpack" | "Large";
        chat: "Silent" | "Some chat" | "Chatty";
    };
    created_at?: string;
};

export type RideFilters = {
    from?: string;
    to?: string;
    date?: string;
    seats?: number;
};

export type BookingStatus = "confirmed" | "completed" | "cancelled";

export type Booking = {
    id: string;
    ride: string; // ride ID
    ride_details?: Ride;
    passenger?: User;
    seats_booked: number;
    total_amount: number;
    status: BookingStatus;
    created_at: string;
};

export type Review = {
    id: string;
    ride_id: string;
    reviewer_id: string;
    reviewee_id: string;
    rating: number;
    comment?: string;
    tags: string[]; // e.g., 'Punctual', 'Clean car'
    created_at: string;
};

export type Message = {
    id: string;
    conversation_id: string;
    sender: User;
    text: string;
    created_at: string;
    is_system?: boolean;
};

export type Conversation = {
    id: string;
    ride?: string;
    participants: User[]; // User objects from API
    last_message?: {
        text: string;
        sender_id: string;
        created_at: string;
    };
    unread_count?: Record<string, number>; // { userId: count }
    updated_at: string;
    created_at: string;
};

export type RideAlert = {
    id: string;
    user: string;
    origin_name: string;
    destination_name: string;
    departure_date?: string;
    created_at: string;
};

export type RideRequest = {
    id: string;
    user: User;
    origin_name: string;
    destination_name: string;
    departure_date: string;
    seats_needed: number;
    status: "open" | "closed";
    created_at: string;
};
