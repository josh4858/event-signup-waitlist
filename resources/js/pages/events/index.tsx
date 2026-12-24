import { Head, Link } from '@inertiajs/react';
import { CalendarDays, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';

import { index, store } from '@/actions/App/Http/Controllers/EventController';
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
import { show } from '@/routes/events';
import type { EventListItem } from '@/types';

async function fetchEvents(): Promise<EventListItem[]> {
    const response = await fetch(index.url(), { headers: jsonHeaders });

    if (!response.ok) {
        throw new Error(`Could not load events (${response.status})`);
    }

    const events: EventListItem[] = await response.json();

    return events;
}

export default function Index() {
    const [events, setEvents] = useState<EventListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);

    const [name, setName] = useState('');
    const [startsAt, setStartsAt] = useState('');
    const [capacity, setCapacity] = useState('');
    const [errors, setErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchEvents()
            .then(setEvents)
            .catch(() => setLoadFailed(true))
            .finally(() => setLoading(false));
    }, []);

    async function handleCreate(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault(); // stops page reloading
        setSubmitting(true);

        const response = await fetch(store.url(), {
            method: 'POST',
            headers: jsonHeaders,
            body: JSON.stringify({
                name,
                // datetime-local has no timezone, so send the user's local time as UTC
                starts_at: startsAt ? new Date(startsAt).toISOString() : '',
                capacity: capacity === '' ? '' : Number(capacity),
            }),
        });

        if (response.status === 201) {
            setName('');
            setStartsAt('');
            setCapacity('');
            setErrors([]);
            setEvents(await fetchEvents());
        } else {
            setErrors(await readErrorMessages(response));
        }

        setSubmitting(false);
    }

    return (
        <>
            <Head title="Events" />

            <h1 className="nye-gold-text text-3xl font-semibold tracking-tight">Events</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Create an event</CardTitle>
                    <CardDescription>
                        People can sign up until it is full, then they join the
                        waitlist.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleCreate}
                        className="flex flex-col gap-4"
                    >
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="event-name">Name</Label>
                            <Input
                                id="event-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Christmas party"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="event-starts-at">
                                    Date and time
                                </Label>
                                <Input
                                    id="event-starts-at"
                                    type="datetime-local"
                                    value={startsAt}
                                    onChange={(e) =>
                                        setStartsAt(e.target.value)
                                    }
                                    // the empty dd/mm/yyyy mask uses the text colour, so dim it like a placeholder
                                    className={
                                        startsAt === ''
                                            ? 'text-muted-foreground/50'
                                            : undefined
                                    }
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="event-capacity">
                                    Number of places
                                </Label>
                                <Input
                                    id="event-capacity"
                                    type="number"
                                    value={capacity}
                                    onChange={(e) =>
                                        setCapacity(e.target.value)
                                    }
                                    placeholder="20"
                                />
                            </div>
                        </div>

                        <FormErrors errors={errors} />

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="self-start"
                        >
                            {submitting ? 'Creating...' : 'Create event'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <section className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold">All events</h2>

                {loading && (
                    <div className="flex flex-col gap-3">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                )}

                {loadFailed && (
                    <p className="text-sm text-destructive">
                        Could not load events.
                    </p>
                )}

                {!loading && !loadFailed && events.length === 0 && (
                    <p className="rounded-xl border border-dashed bg-background p-6 text-center text-sm text-muted-foreground">
                        No events yet. Create the first one above.
                    </p>
                )}

                <ul className="flex flex-col gap-3">
                    {events.map((event) => {
                        const placesLeft = Math.max(
                            event.capacity - event.confirmed_count,
                            0,
                        );

                        return (
                            <li key={event.id}>
                                <Link
                                    href={show.url(event.id)}
                                    className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-accent"
                                >
                                    <div className="flex grow flex-col gap-1">
                                        <span className="font-medium">
                                            {event.name}
                                        </span>
                                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                            <CalendarDays className="size-4" />
                                            {formatEventDate(event.starts_at)}
                                        </span>
                                    </div>
                                    <Badge
                                        variant={
                                            placesLeft > 0
                                                ? 'secondary'
                                                : 'destructive'
                                        }
                                    >
                                        {placesLeft > 0
                                            ? `${placesLeft} of ${event.capacity} places left`
                                            : 'Full, waitlist open'}
                                    </Badge>
                                    <ChevronRight className="size-4 text-muted-foreground" />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </>
    );
}
