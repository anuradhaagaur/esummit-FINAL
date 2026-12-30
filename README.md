# TAKSH ’27 website

The website of the TAKSH ’27 E-Summit. It uses Next.js 16, React 19 and Supabase.

## Start

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`. Add the Supabase URL and the publishable key.
3. Run `npm run dev`. Open http://localhost:3000.

Other commands: `npm run build`, `npm start`, `npm run lint`, `npm test`.

## Pages

| Address | Content |
| :-- | :-- |
| `/` | Home |
| `/events`, `/events/<slug>` | All events, and one event |
| `/register` | Each event with its Unstop button |
| `/sponsors` | Partners and sponsorship contacts |
| `/admin` | Event admin panel |

## Change the content

- **Events, posters and registration links:** use `/admin`. Changes show on the website immediately.
- **Background of an event page:** upload it in `/admin`. Without one, the page shows the Takshashila drawing.
- **Registration:** add the Unstop link to an event in `/admin`. Until then, the site shows "Registration opens soon."
- **Past speakers, partners and sponsors:** edit `lib/taksh-data.ts`.
- **Sponsorship contacts:** edit `app/sponsors/page.tsx`.
- **Colours:** edit the variables at the top of `app/globals.css`.

## Supabase

This site uses the same Supabase project as the earlier website. The tables, the poster storage and the admin accounts are already there. Do not run the first three migrations on that project again. Run `supabase/migrations/20261230000000_event_background.sql` one time in the SQL Editor, to turn on the background image field.

For a new project:

1. Run each file in `supabase/migrations`, in the order of the file names.
2. Add a user in **Authentication > Users**.
3. Give that user admin access in the SQL Editor:

   ```sql
   insert into public.admins select id from auth.users where email = 'you@example.com';
   ```

## Deploy

Use a host that runs Next.js, for example Vercel. A static file host does not work. Add both values from `.env.example` to the host before you build.
