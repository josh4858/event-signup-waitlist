/**
 * Shapes returned by routes/api.php. Timestamps are ISO 8601 UTC strings,
 * e.g. "2026-12-25T18:00:00.000000Z".
 */

export type SignupStatus = 'confirmed' | 'waitlisted' | 'cancelled';

export type EventDetails = {
    id: number;
    name: string;
    starts_at: string;
    capacity: number;
    created_at: string;
    updated_at: string;
};

/** One row of GET /api/events. */
export type EventListItem = EventDetails & {
    confirmed_count: number;
};

/** One person in the confirmed list or the waitlist. */
export type Attendee = {
    id: number;
    name: string;
    email: string;
    status: SignupStatus;
};

/** Response of GET /api/events/{event}. */
export type EventShowResponse = {
    event: EventDetails;
    confirmed: Attendee[];
    waitlisted: Attendee[];
};

/** Response of POST /api/events/{event}/signups and POST /api/signups/{signup}/cancel. */
export type SignupResponse = Attendee & {
    event_id: number;
    created_at: string;
    updated_at: string;
};

/** Body Laravel sends with a 422, or with a 409 from this app (no errors key). */
export type ErrorResponse = {
    message: string;
    errors?: Record<string, string[]>;
};
