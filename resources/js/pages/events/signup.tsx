import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';

import { show } from '@/actions/App/Http/Controllers/EventController';
import { cancel, store } from '@/actions/App/Http/Controllers/SignupController';
import FormErrors from '@/components/form-errors';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { jsonHeaders, readErrorMessages } from '@/lib/api';
import { formatEventDate } from '@/lib/utils';
import { home } from '@/routes';
import type { Attendee, EventShowResponse, SignupResponse } from '@/types';

type SignupPageProps = {
    eventId: number;
};

type AttendeeListProps = {
    attendees: Attendee[];
    emptyText: string;
    cancellingId: number | null;
    onCancel: (attendee: Attendee) => void;
};

async function fetchEvent(eventId: number): Promise<EventShowResponse> {
    const response = await fetch(show.url(eventId), { headers: jsonHeaders });

    if (!response.ok) {
        throw new Error(`Could not load event (${response.status})`);
    }

    const details: EventShowResponse = await response.json();

    return details;
}

function AttendeeList({
    attendees,
    emptyText,
    cancellingId,
    onCancel,
}: AttendeeListProps) {
    if (attendees.length === 0) {
        return <p className="text-sm text-muted-foreground">{emptyText}</p>;
    }

    return (
        <ol className="flex flex-col divide-y">
            {attendees.map((attendee, position) => (
                <li
                    key={attendee.id}
                    className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                >
                    <span className="w-6 text-sm text-muted-foreground tabular-nums">
                        {position + 1}.
                    </span>
                    <div className="flex min-w-0 grow flex-col">
                        <span className="truncate font-medium">
                            {attendee.name}
                        </span>
                        <span className="truncate text-sm text-muted-foreground">
                            {attendee.email}
                        </span>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={cancellingId === attendee.id}
                        onClick={() => onCancel(attendee)}
                    >
                        {cancellingId === attendee.id
                            ? 'Cancelling...'
                            : 'Cancel'}
                    </Button>
                </li>
            ))}
        </ol>
    );
}

export default function Signup({ eventId }: SignupPageProps) {
    const [details, setDetails] = useState<EventShowResponse | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [cancellingId, setCancellingId] = useState<number | null>(null);

    useEffect(() => {
        fetchEvent(eventId)
            .then(setDetails)
            .catch(() => setLoadFailed(true));
    }, [eventId]);

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault(); // stops page reloading
        setSubmitting(true);

        const response = await fetch(store.url(eventId), {
            method: 'POST',
            headers: jsonHeaders,
            body: JSON.stringify({ name, email }),
        });

        if (response.status === 201) {
            const signup: SignupResponse = await response.json();
            setMessage(
                signup.status === 'confirmed'
                    ? `${signup.name} has a place.`
                    : `${signup.name} is on the waitlist.`,
            );
            setErrors([]);
            setName('');
            setEmail('');
            setDetails(await fetchEvent(eventId));
        } else {
            // 409 duplicate email, or 422 invalid name / email
            setMessage('');
            setErrors(await readErrorMessages(response));
        }

        setSubmitting(false);
    }

    async function handleCancel(attendee: Attendee) {
        setCancellingId(attendee.id);

        const response = await fetch(cancel.url(attendee.id), {
            method: 'POST',
            headers: jsonHeaders,
        });

        if (response.ok) {
            setMessage(`${attendee.name} has been cancelled.`);
            setErrors([]);
        } else {
            setMessage('');
            setErrors(await readErrorMessages(response));
        }

        setDetails(await fetchEvent(eventId));
        setCancellingId(null);
    }

    const backLink = (
        <Link
            href={home.url()}
            className="flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground"
        >
            <ArrowLeft className="size-4" />
            All events
        </Link>
    );

    if (loadFailed) {
        return (
            <>
                {backLink}
                <p className="text-destructive">Could not load this event.</p>
            </>
        );
    }

    if (!details) {
        return (
            <>
                {backLink}
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-40 w-full" />
            </>
        );
    }

    const { event, confirmed, waitlisted } = details;
    const placesLeft = Math.max(event.capacity - confirmed.length, 0);

    return (
        <>
            <Head title={event.name} />

            {backLink}

            <div className="flex flex-col gap-2">
                <h1 className="nye-gold-text text-3xl font-semibold tracking-tight">
                    {event.name}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-4" />
                        {formatEventDate(event.starts_at)}
                    </span>
                    <Badge
                        variant={placesLeft > 0 ? 'secondary' : 'destructive'}
                    >
                        {placesLeft > 0
                            ? `${placesLeft} of ${event.capacity} places left`
                            : 'Full, waitlist open'}
                    </Badge>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Sign up</CardTitle>
                    <CardDescription>
                        {placesLeft > 0
                            ? 'There are places left, so you will be confirmed straight away.'
                            : 'The event is full, so you will join the waitlist.'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-4"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="signup-name">Name</Label>
                                <Input
                                    id="signup-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Anne Smith"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="signup-email">Email</Label>
                                <Input
                                    id="signup-email"
                                    type="text"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="anne@example.com"
                                />
                            </div>
                        </div>

                        {message && (
                            <p
                                role="status"
                                className="text-sm text-emerald-700 dark:text-emerald-400"
                            >
                                {message}
                            </p>
                        )}
                        <FormErrors errors={errors} />

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="self-start"
                        >
                            {submitting ? 'Signing up...' : 'Sign up'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        Confirmed ({confirmed.length} of {event.capacity})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <AttendeeList
                        attendees={confirmed}
                        emptyText="No one has signed up yet."
                        cancellingId={cancellingId}
                        onCancel={handleCancel}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Waitlist ({waitlisted.length})</CardTitle>
                    <CardDescription>
                        When a confirmed place is cancelled, the first person
                        here gets it.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <AttendeeList
                        attendees={waitlisted}
                        emptyText="No one is waiting."
                        cancellingId={cancellingId}
                        onCancel={handleCancel}
                    />
                </CardContent>
            </Card>
        </>
    );
}
