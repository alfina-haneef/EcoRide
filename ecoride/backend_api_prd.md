# Backend API Product Requirements Document (PRD) - ecoride

## 1. Overview
The **ecoride** backend API provides a robust, scalable, and secure foundation for a ride-sharing platform similar to BlaBlaCar. It handles user authentication, ride management, booking lifecycles, and real-time messaging.

## 2. Core Architecture
- **Paradigm**: RESTful API
- **Technology Stack**: Node.js, Express, TypeScript
- **Pattern**: Layered Architecture (Routes → Controllers → Services → Repositories)
- **Validation**: Zod (for all external inputs)
- **Authentication**: JWT (JSON Web Tokens) with Secure HTTP-Only Cookies
- **Database**: Relational Database (e.g., PostgreSQL via Prisma ORM)

## 3. Data Models

### User
```typescript
interface User {
    id: string;             // UUID
    name: string;
    phone: string;          // Unique
    email: string;          // Unique
    avatar?: string;
    rating: number;         // 1-5
    bio?: string;
    joinedDate: string;     // ISO Date
    isVerified: boolean;
    verificationLevel: number; // 0: None, 1: ID, 2: Documented
}
```

### Ride
```typescript
interface Ride {
    id: string;
    driverId: string;
    origin: {
        name: string;
        coordinates: [number, number]; // [lng, lat]
        time: string;           // Scheduled pickup time
    };
    destination: {
        name: string;
        coordinates: [number, number];
        time: string;           // Estimated arrival time
    };
    stops: Array<{
        name: string;
        time: string;
    }>;
    departureDate: string;      // YYYY-MM-DD
    totalSeats: number;
    availableSeats: number;
    pricePerSeat: number;
    status: 'scheduled' | 'on_road' | 'completed' | 'cancelled';
    vehicle: {
        make: string;
        model: string;
        color: string;
        plateNumber: string;    // Sensitive
    };
    preferences: {
        smoking: boolean;
        pets: boolean;
        luggage: 'Backpack' | 'Small' | 'Medium' | 'Large';
        chat: 'Silent' | 'Some chat' | 'Chatty';
    };
}
```

### Booking
```typescript
interface Booking {
    id: string;
    rideId: string;
    passengerId: string;
    seatsBooked: number;
    totalAmount: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    paymentStatus: 'pending' | 'paid' | 'refunded';
    createdAt: string;
}
```

### Message
```typescript
interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    rideId?: string;       
    content: string;
    timestamp: string;
    isRead: boolean;
}
```

## 4. API Endpoints

### 4.1. Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/register` | Create a new user account | No |
| POST | `/login` | Authenticate and issue JWT | No |
| POST | `/logout` | Revoke session | Yes |
| GET | `/me` | Get current user profile | Yes |
| PATCH | `/profile` | Update user details | Yes |

### 4.2. Rides (`/api/v1/rides`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | Search rides (filters: from, to, date, seats) | No |
| GET | `/:id` | Get ride details | No |
| POST | `/` | Create (publish) a new ride | Yes (Driver) |
| PATCH | `/:id` | Update ride details (seats, status) | Yes (Driver) |
| DELETE | `/:id` | Cancel a ride | Yes (Driver) |

### 4.3. Bookings (`/api/v1/bookings`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/` | Book a seat on a ride | Yes (Passenger) |
| GET | `/` | List user's bookings (as passenger/driver) | Yes |
| GET | `/:id` | Get booking details | Yes |
| PATCH | `/:id/cancel`| Cancel a booking | Yes |

### 4.4. Messaging (`/api/v1/messages`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List conversations | Yes |
| GET | `/chat/:userId`| Get message history with a user | Yes |
| POST | `/` | Send a new message | Yes |
| PATCH | `/read/:id` | Mark message as read | Yes |

### 4.5. Maps Proxy (`/api/v1/maps`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/autocomplete`| Mapbox geocoding proxy | Yes |

## 5. Non-Functional Requirements
- **Security**: 
    - No direct PII exposure (phone numbers masked unless booked).
    - Rate limiting on Auth and Search endpoints.
    - CORS limited to authorized frontend domains.
- **Performance**: 
    - Search results paginated.
    - Geocoding cached to reduce API costs.
- **Reliability**:
    - Atomic transactions for bookings (seat count vs booking creation).
    - Comprehensive error logging via Sentry.

## 6. Development Guidelines
Refer to the following internal standards for implementation:
- [API Design Principles](file:///C:/Users/adarshdev/.gemini/antigravity/skills/api-design-principles/SKILL.md)
- [Backend Development Guidelines](file:///C:/Users/adarshdev/.gemini/antigravity/skills/backend-dev-guidelines/SKILL.md)
- [Auth Implementation Patterns](file:///C:/Users/adarshdev/.gemini/antigravity/skills/auth-implementation-patterns/SKILL.md)
