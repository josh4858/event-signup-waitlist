# Design

An event sign-up app with a waitlist. Laravel 13 JSON API on Postgres, React and TypeScript front end served with Inertia, fetching its data from the API. No login, by design.

## Data model

![Entity relationship diagram](docs/erd.png)

Two tables. One event has many signups, and each signup belongs to one event through `signups.event_id`.

- `events`: id (bigint), name, starts_at, capacity, created_at, updated_at.
- `signups`: id (bigint), event_id (bigint, foreign key to events.id), name, email, status, created_at, updated_at.

- `signups.status` is one of `confirmed`, `waitlisted` or `cancelled`, stored as a plain string.
- A partial unique index on `(event_id, email)` where `status != 'cancelled'` means one email can hold only one active place per event. A cancelled person can sign up again.
- The sign-up service trims and lowercases emails before the duplicate check and before saving, so `Anne@x.com` and `anne@x.com` are the same person.
- **Postgres, not MySQL.** The duplicate rule (one active place per email per event, but a cancelled person can sign up again) is one partial unique index in Postgres, enforced by the database even when two requests arrive together. MySQL has no partial indexes, so it would need a workaround such as a generated column. Row locking works the same in both, so it didn't decide the choice.
- Places left are never stored. They are `capacity` minus the count of confirmed signups, so there is no counter to drift out of step.

## Key decisions

1. **Lock the event row to stop two people taking the last place.**
   Sign-up and cancel each run in a transaction that first locks the event row (`lockForUpdate`), then counts confirmed signups and decides confirmed or waitlisted. Requests for the same event queue up one at a time, and different events don't block each other.
   Rejected: counting without a lock (two requests both see one place left), and relying on a unique constraint alone (it can't express "at most N rows"). Cost: sign-ups for one very busy event are serialised.

2. **One `signups` table with a status, not a separate waitlist table.**
   Promoting someone is a one-column update, and one history of everyone lives in one place.
   Rejected: a second table, which means moving rows between tables inside the same transaction.

3. **Waitlist order is the signup id.**
   The first person to join has the lowest id, so promotion is "waitlisted, lowest id". No position column to keep in step when people leave.
   Rejected: a position number, which needs renumbering on every cancel.

4. **Cancelling keeps the row and is safe to repeat.**
   Cancel marks the row `cancelled` rather than deleting it. It reloads the signup after taking the lock, and returns quietly if it is already cancelled, so a double click or two simultaneous cancels promote only one person. Only cancelling a confirmed place promotes anyone. Cancel is a POST because it changes state.

Duplicates return 409, bad input 422, an unknown event or signup 404.

## How it would grow

- **10,000 people in the first minute:** sign-up would go on a queue and return 202, with the page polling for the result. Each event gets its own worker so the lock isn't a bottleneck. Idempotency keys stop a double click signing someone up twice. Counting confirmed rows on every request could become a counter on the event row.
- **Paid tickets:** a pending state with an expiry that holds a place while payment completes, a payments table, and a job that releases unpaid places and promotes the waitlist.
- **Email when someone moves off the waitlist:** a queued notification dispatched after the transaction commits, so no email goes out for a promotion that rolled back.

## Known limits

- No login: anyone can cancel anyone, and the page has no "are you sure".
- Raising an event's capacity doesn't promote anyone from the waitlist yet.
- Times are stored in UTC and shown in the browser's timezone.
