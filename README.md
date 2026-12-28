# Ankit Singh's portfolio

The site is one letter: an envelope that opens as you scroll, projects as
stamps, past jobs as addresses, and a ticket you tear to book a call.

Next.js (App Router, every page static), Tailwind 4, Motion, Lenis.

## Run it

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build && pnpm start
```

## Where things are

| Folder                    | What                                                              |
| ------------------------- | ----------------------------------------------------------------- |
| `src/content`             | Projects, jobs and posts, as JSON. **Edit the site's facts here** |
| `src/app`                 | Pages, and `globals.css` with colours and base styles             |
| `src/styles`              | Styles Tailwind can't express, one file per object                |
| `src/components/hero`     | The opening scene. `pose.ts` is timing, `use-mail.ts` movement    |
| `src/components/booking`  | Ticket, its tear, and the Cal.com picker (`cal.ts` is the API)    |
| `src/components/projects` | Stamps. `designs.ts` gives each project its art and colour        |
| `src/components/layout`   | Header, footer, smooth scrolling, animation loading               |
| `src/assets`              | Images the site serves                                            |
| `design/engravings`       | Full-tone masters of the stamp art. Not served                    |

## Add a project

1. Add it at the top of `src/content/projects.json`.
2. Put its line art, dark on transparent, in `src/assets/engravings`.
3. Give it a colour in `src/components/projects/designs.ts`. The build fails
   if you forget.

## Rules of the design

- Flat grounds. Only things you handle (envelope, letter, ticket) have texture.
- Colours are defined in CSS only, never in components.
- Size in `rem`, not `px`: the page scales up on 2K and 4K screens.
- `m.div` from `motion/react-m`, not `motion.div`: the animation engine loads
  after first paint.
- Reduced motion always has a still version.

## Check it

```bash
pnpm lint && pnpm format:check && npx tsc --noEmit
pnpm build && npx next start -p 3100
BASE_URL=http://localhost:3100 npx playwright test
```

Run the tests against a build: they also check the security headers, which are
looser in development. Bookings are intercepted, so no test makes a real one.
