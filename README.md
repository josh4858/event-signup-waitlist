# Event sign-up with a waitlist

A small app for event sign-ups. An organiser creates events with a fixed number of places. People sign up with a name and an email. When an event is full they join a waitlist, and when someone cancels, the first person on the waitlist gets their place. There is no login and no real email.

Built with Laravel (JSON API), Postgres, and a React and TypeScript front end served with Inertia.

More detail:

- [DESIGN.md](DESIGN.md): data model, key decisions, and how it would grow.
- [AI_USAGE.md](AI_USAGE.md): how I used AI in this build.

## What you need installed

- PHP 8.3 or newer, with the `pdo_pgsql` extension (on Ubuntu or Debian: `sudo apt install php php-cli php-pgsql php-mbstring php-xml php-curl php-zip`)
- Composer
- Node 20 or newer, and npm
- PostgreSQL (on Ubuntu or Debian: `sudo apt install postgresql`; on a Mac: `brew install postgresql`)

## Run it

1. Clone the repo and install the packages:

```bash
git clone <repo-url> event-signup
cd event-signup
composer install
npm install
```

2. Create a Postgres user and an empty database for the app. In `psql` (on Linux, `sudo -u postgres psql`):

```sql
CREATE USER event_signup WITH PASSWORD 'choose-a-password';
CREATE DATABASE event_signup OWNER event_signup;
CREATE DATABASE event_signup_test OWNER event_signup;
```

The second database is for the tests, which reset their database on every run.

3. Copy the env file and fill in the database lines:

```bash
cp .env.example .env
```

In `.env`, set `DB_CONNECTION=pgsql`, `DB_HOST=127.0.0.1`, `DB_PORT=5432`, `DB_DATABASE=event_signup`, `DB_USERNAME=event_signup` and `DB_PASSWORD` to the password you chose.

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

The tests need the test database from step 2. If your test database has a different name or login, change it in `phpunit.xml` or in a `.env.testing` file. Don't point the tests at a database you care about, because they wipe it.

## Why Postgres

The duplicate-email rule is a partial unique index, which Postgres supports and MySQL doesn't. The reasoning is in the data model section of [DESIGN.md](DESIGN.md).

## How to try it

1. On the home page, create an event with a small number of places, for example 2.
2. Open the event and sign up three different people. The first two are confirmed and the third is on the waitlist.
3. Cancel the first person. The waitlisted person moves up to confirmed.
4. Try signing up with the same email twice. You get a clear message.

## API

All routes are under `/api`.

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/events` | List events with places left |
| POST | `/api/events` | Create an event |
| GET | `/api/events/{event}` | One event with its confirmed list and waitlist |
| POST | `/api/events/{event}/signups` | Sign up (confirmed, or waitlisted if full) |
| POST | `/api/signups/{signup}/cancel` | Cancel a sign-up and promote the next person |

Errors: 422 for bad input, 409 for a duplicate email on the same event, 404 for an unknown event or sign-up.
