# AI usage and methodology

> **Disclaimer:** README.md, DESIGN.md and this file (AI_USAGE.md) were updated with the help of AI (Claude Code). I checked each change before keeping it.

Below is what AI did and didn't do in this build.

## Tools

- Claude Code (the AI coding tool I ran in the terminal), used for the front end, for the controller and page feature tests, and to help update the documentation (README.md, DESIGN.md and this file, AI_USAGE.md).
- Claude in a chat window, before the build: I used it to plan the steps, draft the prompts above and a first draft of the design notes. I then redrew the diagram and rewrote the design in my own words.

## Workflow

I did the design first: the ER diagram and DESIGN.md, before any code. Then I wrote the whole back end myself, by hand: migrations, models, the sign-up and cancel service and the API endpoints, plus the sign-up service tests (`tests/Feature/SignupServiceTest.php`). Claude Code wrote the other tests (`EventControllerTest.php`, `EventPageTest.php` and `SignupControllerTest.php`), and I read and checked them. Apart from those tests and the documentation, I used AI only for the front end, after the back end was finished and working. For the front end I used one prompt per step, read every change before committing, and made one commit per working step. At the end, README.md, DESIGN.md and this file (AI_USAGE.md) were updated with help from Claude Code, and I checked each change.

## Key prompts

These are the three prompts I used for the front end. Each one is the prompt exactly as I typed it into Claude Code, and each was one commit. (Check each prompt against what you really typed, and change anything you altered.)

### Prompt 1: Inertia, React and TypeScript shell

```
This is a fresh Laravel project with no starter kit. I'm building an event sign-up app with a waitlist, with a React and TypeScript front end that talks to a JSON API.
Set up the front end using the existing Vite setup:
- React and TypeScript, with strict TypeScript.
- Inertia.js with React and TypeScript: the Laravel adapter (inertiajs/inertia-laravel with its middleware) and @inertiajs/react on the front end, with the Vite setup wired for it.
- Two Inertia pages in resources/js/pages: events/index (served at "/") and events/show (served at "/events/{event}"), both blank placeholders with a heading. The web routes only render these pages with Inertia::render and pass the event id to the second one. No login, no settings pages, no controllers yet.
- The page data will come from the JSON API with fetch, so the pages don't need props apart from the id. Inertia's single root template is fine to keep, but I don't want any other Blade pages.
- Plain CSS in one small file, no UI library, no Tailwind component kit.
Remove anything default I don't need: the welcome view, unused example code, and the default users and sessions migrations only if nothing else depends on them (if unsure, leave them and tell me).
Keep it small. Make sure npm run build, the TypeScript check, the tests and composer run dev work. Explain what each new file is for in one sentence. Don't commit.
```

What it gave me: (fill in)

What I changed or checked: (fill in)

What it got wrong: (fill in, or "nothing I noticed")

Commit: "Add Inertia React TypeScript front end shell"

### Prompt 2: Events page

```
Build the events page for "/" in the React app (TypeScript, built-in fetch, no new libraries, no any).
- Define shared types in one types.ts: Event, EventListItem (with confirmed_count), Attendee, EventShowResponse, SignupResponse, ErrorResponse.
- A small api.ts with helper functions that send Accept and Content-Type JSON headers and turn 422 and 409 responses into a list of error messages.
- Lists events from GET /api/events: name, date shown with toLocaleString, places left, and a link to each event's page using Inertia's Link component.
- Above the list, a form to create an event (name, date and time, places). Show errors under the form. After creating, reload the list.
- Loading and error states.
Explain how the page loads and refreshes its data. Don't commit.
```

What it gave me: (fill in)

What I changed or checked: (fill in)

What it got wrong: (fill in, or "nothing I noticed")

Commit: "Add events page with create form"

### Prompt 3: Event page

```
Build the event page (the events/show Inertia page at "/events/{event}"; it gets the event id as a prop).
- Loads GET /api/events/{id}. Shows name, date, places left, the confirmed list and the waitlist (with position numbers).
- A sign-up form (name, email with type=email). Show "has a place" or "is on the waitlist" on success, the 409 message for a duplicate, and clear messages for 422.
- A Cancel button next to every person. After a sign-up or cancel, reload the lists.
- Wrap each fetch in try and finally so buttons never stay stuck if the network fails. Show a clear message if the event can't be loaded.
- A link back to the events page using Inertia's Link component.
Typed props and responses, no any. Explain how the page refreshes after a sign-up or cancel. Don't commit.
```

What it gave me: (fill in)

What I changed or checked: (fill in)

What it got wrong: (fill in, or "nothing I noticed")

Commit: "Add event page with sign-up and cancel"

## Commits made with Claude Code

Every commit whose message starts with `AI :` was made with Claude Code in one terminal session, oldest first. Each one ends with a `Co-Authored-By: Claude` line, except `bd85e94`, which I committed myself. Before each commit Claude Code ran `npx tsc --noEmit`, `npm run build` and `php artisan test`. It can't open a browser, so checking how the pages look was up to me.

| Commit | What Claude Code did |
| --- | --- |
| `bd85e94` AI : Added frontend helpers and types | First it checked that the Inertia, React and TypeScript setup was in place. It found it missing and stopped to tell me. When I said to go ahead, it installed the setup (Inertia's Laravel adapter and middleware, React, TypeScript, `app.tsx`, the root view), which I committed as `40572c2`. Then it read `routes/api.php`, both controllers and the feature tests to find the real JSON shapes, and wrote the TypeScript types and a small fetch helper that sends JSON headers and turns 409 and 422 responses into messages. I replaced its types with my own names and renamed the file to `types/events.ts`. |
| `274e383` AI : Added events list page with create event form | My events list page with its create-event form, plus everything it needs to build. Claude Code installed lucide-react, the shadcn/ui components (badge, button, card, input, label, skeleton) and Laravel Wayfinder for typed route URLs. It also set up the `@/` import alias and the theme colours, and added `lib/utils.ts`, the `form-errors` component and `jsonHeaders` / `readErrorMessages` in `lib/api.ts`. At my request it then compared this project with my earlier practice project and copied the practice versions of the front-end files, so the two match. |
| `330c476` AI : Added event page with sign-up form, lists and cancel buttons | The event page (`pages/events/signup.tsx`): sign-up form, confirmed list, waitlist and Cancel buttons. It was committed on its own because everything it uses was already in `274e383`. |
| `f6864a6` AI : Added New Year's Eve 2026 theme, app layout and dimmer placeholders | An app layout (header, centred column with padding, footer) on every page. A New Year's Eve 2026 theme: midnight blue and gold, a starry background, and a countdown to midnight on 1 January 2027 in the viewer's timezone. Animations switch off for people who prefer reduced motion. It also made placeholder text greyer so it doesn't look already typed in, and gave the browser's date picker dark styling. This commit corrects the styling from the first front-end commits (see "Things the AI got wrong" below). |
| `62967bd` AI : Added event, event page and signup controller feature tests | 15 tests were failing with `no such table: events`. Claude Code traced this to the three feature test files written with AI (`EventControllerTest.php`, `EventPageTest.php`, `SignupControllerTest.php`): they never used `RefreshDatabase`, so the in-memory test database had no tables. It turned `RefreshDatabase` on for all Feature tests in `tests/Pest.php`, and all 24 tests passed. My own `SignupServiceTest.php` already used `RefreshDatabase` and was passing. |
| `08ab75e` AI : Added doc block comments to signup service functions | Doc blocks for `signup()`, `cancel()` and `promoteNext()` in `SignupService`, explaining the row lock, the duplicate-email exception and why cancelling twice is safe. |

Notes from the session:

- Claude Code started installing Laravel Boost because the repo's `CLAUDE.md` asks for it. That was outside what I'd asked for, so I narrowed the scope and it removed Boost again before anything was committed.
- The `/events/{event}` route renders `events/signup`, and `EventPageTest` checks that name, so there is no separate `events/show` page.
- Claude Code wrapped every request on both pages in `try` / `catch` / `finally`, so a network failure couldn't leave a button stuck. Those changes were lost when the pages were matched to the practice project. The committed pages don't have them, so a network failure can leave the Create, Sign up or Cancel button disabled until the page is reloaded.
- Wayfinder's generated route files are not committed; `npm run dev` and `npm run build` regenerate them.
- After the commits, Claude Code updated the README (stack, Node version, type-check step, API table, links to the docs) and fixed `DESIGN.md`: the ERD image path, the status column (a plain string, not an enum) and where emails are lowercased (in the service, after validation). It also helped write this file, AI_USAGE.md: the commit table, these notes, which tests were mine and which were written with AI, and the styling correction under "Things the AI got wrong".

## What I did myself

- The design: the data model, the ER diagram, and the key decisions in DESIGN.md.
- All of the back end, by hand: migrations, models, the sign-up and cancel service (including the row lock and the waitlist promotion), the API endpoints, and the sign-up service tests in `tests/Feature/SignupServiceTest.php`. The other feature tests were written with AI.
- Reading and reviewing every change the AI made, to the front end and to its tests, before I committed it.
- Running the app in a browser and trying the race case with two tabs.

(Edit this list so it only says what is true when you finish.)

## Verification

How I checked the AI's output:

- Ran the full test suite after every step.
- Ran the app and tried it in a browser: create an event, fill it, join the waitlist, cancel, check the first waitlisted person is promoted, try a duplicate email.
- Read the diff before each commit.
- Fresh clone, followed the README from scratch.

Things the AI got wrong, and how I caught them:

1. The first front-end commits (`274e383` and `330c476`) got the styling wrong. The pages had no layout, so the content ran edge to edge with no padding or maximum width, and the placeholder text was so light it looked as if it had already been typed in. I saw this when I looked at the pages and corrected it in a second commit, `f6864a6`. That commit added an app layout with a header and a centred, padded column, and dimmed the placeholders, alongside the New Year's Eve theme.
2. (fill in as you go)
