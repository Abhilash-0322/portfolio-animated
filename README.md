# Abhilash Maurya · Portfolio

A monochrome Next.js 14 portfolio on port 5162. The motion is silent. Six animated pointers assemble the hero, and smaller groups edit the page as each section enters view.

## Run locally

Use Node 20 or newer. Install with `npm ci`, then run `npm run dev`. For a production preview, stop the dev server, run `npm run build`, then run `npm start`. The default address is http://127.0.0.1:5162. Deploy the contents of `atelier-full-out/` at a domain root.

## Review the build

- Set the default cursor speed and the playback speed options in `app/cursor.config.ts`. The multiplier controls cursor travel, typing, and drawing across the page.
- Scroll, use Skip, or press Escape to finish the opening. The cursors then write text as it enters view. Use Replay build or Alt+Shift+R to start again. The automatic opening respects reduced motion and deep links.
- Each project has a full case study and links directly in the Work section. In Stack, the cursors draw the terminal panels and diagrams before filling them in. Type `help` or try `trace talentinfra`, `trace quadrant` or `trace solsniff`. These commands display local explanations and diagrams. They do not run shell commands or contact project services.
- The sun and moon icons switch themes. The résumé downloads directly, and the contact section offers a mail link and a copy button.

## Source

`app/director.ts` measures actual text and SVG geometry, schedules pointer actions, and handles cleanup. The opening score is expressed in beats. Adjust the `opening` plan to change the order of operations. `app/portrait.tsx` renders the photograph.

The portrait uses the supplied `public/Abhilash.jpeg` photograph. The build animation reveals the image within its frame.

The profile and work history are in `app/sections.tsx`. Project data is in `app/projects.tsx`. The terminal and diagrams live in `app/terminal.tsx` and `app/flows.tsx`. The browser serves the PDF and photograph in `public/`. No reference recordings or third-party portfolio code are bundled.

## Verification

Run `npm run typecheck` and `npm run build`. With the preview running, run `npx playwright install chromium` once, then `npm test`. To use an installed Chrome, run `PLAYWRIGHT_CHANNEL=chrome npm test`. Set `BASE_URL` to check a different preview.
