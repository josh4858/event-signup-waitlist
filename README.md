# event-signup-waitlist

A small app for event sign-ups. An organiser creates events with a fixed number of places. People sign up with a name and an email. When an event is full they join a waitlist, and when someone cancels, the first person on the waitlist gets their place. There is no login and no real email.

Built with Laravel (JSON API), PostgreSQL, and a React and TypeScript front end served with Inertia. The front end is styled with Tailwind CSS and shadcn/ui components, and uses Laravel Wayfinder for typed route URLs.
Demo : https://youtu.be/8F1BGD58-jA
## Documentation

- [Design](DESIGN.md): the data model, the main design decisions, how the app would grow, and known limits.
- [Entity relationship diagram](docs/erd.png): the `events` and `signups` tables and how they relate.
- [AI usage](AI_USAGE.md): what AI did and didn't do in this build, the workflow and the key prompts.

![Entity relationship diagram: an event has many signups](docs/erd.png)

## What you need installed

- PHP 8.3 or newer, with the `pdo_pgsql` extension (on Ubuntu or Debian: `sudo apt install php php-cli php-pgsql php-mbstring php-xml php-curl php-zip`)
- Composer
- Node 20.19 or newer (or 22.12 or newer), and npm
- PostgreSQL (on Ubuntu or Debian: `sudo apt install postgresql`; on a Mac: `brew install postgresql`)

## Run it

1. Clone the repo and install the packages:

```bash
git clone https://github.com/josh4858/event-signup-waitlist.git
cd event-signup-waitlist
composer install
npm install
```

2. Create a PostgreSQL user and database. In `psql` (on Linux, `sudo -u postgres psql`):

```sql
CREATE USER event_signup_user WITH PASSWORD 'choose-a-password';
CREATE DATABASE event_signup_waitlist OWNER event_signup_user;
```

3. Copy the env file and fill in the database settings:

```bash
cp .env.example .env
```

In `.env`, set `DB_CONNECTION=pgsql`, `DB_HOST=127.0.0.1`, `DB_PORT=5432`, `DB_DATABASE=event_signup_waitlist`, `DB_USERNAME=event_signup_user`, and `DB_PASSWORD` to the password you chose.

4. Generate the app key, create the tables and load a few sample events:

```bash
php artisan key:generate
php artisan migrate --seed
```

5. Start the app:

```bash
composer run dev
```

Open the address it prints (normally http://localhost:8000).

If you'd rather do a one-off build of the front end than run the dev server, use `npm run build` and then `php artisan serve`.

## Run the tests

```bash
php artisan test
```

Pest tests use an in-memory SQLite database configured in `phpunit.xml`; no separate test database needs to be created.

To type-check the front end:

```bash
npx tsc --noEmit
```

Wayfinder generates the route files in `resources/js/actions`, `resources/js/routes` and `resources/js/wayfinder` whenever `npm run dev` or `npm run build` runs. They are not committed, so on a fresh clone run one of those commands (or `php artisan wayfinder:generate`) before type-checking.

## Why PostgreSQL

The duplicate-email rule uses a partial unique index, which PostgreSQL supports. Tests use in-memory SQLite independently of the PostgreSQL database used by the app.

## How to try it

There are three ways to test the app: in the browser, through the API, and with the automated tests.

### In the browser

Start the app (see [Run it](#run-it)) and open http://localhost:8000.

**The main flow**

1. On the home page, create an event with 2 places and a date in the future.
2. Open the event and sign up three people with different emails. The first two are confirmed and the third is on the waitlist.
3. Cancel the first person. The waitlisted person moves up to confirmed.

**Other cases to check**

| Try this | What should happen |
| --- | --- |
| Sign up with an email that is already on the event | "This email is already signed up" |
| Sign up with the same email in different capitals, e.g. `ANNE@example.com` | Rejected as the same email |
| Sign up with the same email on a different event | Allowed |
| Cancel someone, then sign them up again | Allowed. If the event is full, they join the end of the waitlist |
| Cancel someone on the waitlist | They are removed and nobody is promoted |
| Cancel a confirmed person when several are waiting | Only the first person on the waitlist is promoted |
| Create an event with an empty name, a past date or 0 places | An error for each invalid field, and no event is created |
| Sign up with an empty name or an invalid email | An error for each invalid field, and no sign-up is created |
| Open an event that doesn't exist, e.g. `/events/999999` | A 404 page |

**Sample events**

`php artisan migrate --seed` adds three events, so you can skip straight to a case:

- **Empty event**: 5 places, nobody signed up.
- **Nearly full meetup**: 4 of 5 places taken. The next sign-up is confirmed and the one after is waitlisted.
- **Full with 2 waitlisted**: 3 of 3 places taken and 2 people waiting. Cancel a confirmed person to see a promotion.

To start again with only the sample events, run `php artisan migrate:fresh --seed`. This deletes everything in the app's database.

### Through the API

With the app running, use `curl` or any API client. Send the `Accept: application/json` header.

Create an event with one place, and note the `id` in the response:

```bash
curl -i -X POST http://localhost:8000/api/events \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"name": "API test", "starts_at": "2030-01-01T18:00:00Z", "capacity": 1}'
```

Sign someone up, replacing `1` in the URL with the event's `id`:

```bash
curl -i -X POST http://localhost:8000/api/events/1/signups \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"name": "Anne Smith", "email": "anne@example.com"}'
```

Run it again unchanged to get a 409, or with a different email to join the waitlist. See the confirmed list and waitlist:

```bash
curl -i http://localhost:8000/api/events/1 -H "Accept: application/json"
```

Cancel a sign-up, replacing `1` with the sign-up's `id`. Then view the event again to see the promotion:

```bash
curl -i -X POST http://localhost:8000/api/signups/1/cancel -H "Accept: application/json"
```

All the routes and error codes are listed under [API](#api).

### With the automated tests

`php artisan test` runs the whole suite. To run only part of it:

```bash
php artisan test --filter=SignupServiceTest      # sign-up, duplicate email and promotion rules
php artisan test --filter=SignupControllerTest   # cancelling through the API
php artisan test --filter=EventControllerTest    # creating and viewing events through the API
php artisan test --filter=EventPageTest          # the event page loads, or returns 404
```

See [Run the tests](#run-the-tests) for the test database and the front-end type check.

## API

All routes are under `/api`.

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/events` | List events, soonest first, each with its `confirmed_count` |
| POST | `/api/events` | Create an event |
| GET | `/api/events/{event}` | One event with its confirmed list and waitlist |
| POST | `/api/events/{event}/signups` | Sign up (confirmed, or waitlisted if full) |
| POST | `/api/signups/{signup}/cancel` | Cancel a sign-up and promote the next person |

Errors: 422 for bad input, 409 for a duplicate email on the same event, 404 for an unknown event or sign-up.
