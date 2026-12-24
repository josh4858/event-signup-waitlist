# event-signup-waitlist

A small app for event sign-ups. An organiser creates events with a fixed number of places. People sign up with a name and an email. When an event is full they join a waitlist, and when someone cancels, the first person on the waitlist gets their place. There is no login and no real email.

Built with Laravel (JSON API), PostgreSQL, and a React and TypeScript front end served with Inertia. The front end is styled with Tailwind CSS and shadcn/ui components, and uses Laravel Wayfinder for typed route URLs.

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

1. On the home page, create an event with a small number of places, for example 2.
2. Open the event and sign up three different people. The first two are confirmed and the third is on the waitlist.
3. Cancel the first person. The waitlisted person moves up to confirmed.
4. Try signing up with the same email twice. You get a clear message.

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
