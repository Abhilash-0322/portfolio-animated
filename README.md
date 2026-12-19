# Abhilash Maurya · Portfolio

A static Next.js 14 portfolio with TypeScript, Tailwind CSS and a custom WebGL particle scene. The four cursors perform a scripted build of the actual hero elements using the Web Animations API. The terminal answers local portfolio commands. It never executes shell input.

## Preview

Use Node 20 or newer. Run `npm ci` and `npm run dev` for local development at http://localhost:5160. For a production preview, stop the development server, then run `npm run build` and `npm start`. The static site is in `out/` and expects to be served from the domain root.

- Choose a track with the arrow beside the audio control. Sound stays off until you choose to play it. Replay the build with audio on to see an eight-beat version.
- Use Escape or Skip build to finish the intro. Scroll to interrupt it. Pause motion stops the scene, and the system reduced-motion preference skips the automatic build.
- Each load assigns the emerald and lightning animation to a section. Session storage keeps the same section from appearing twice in a row when available.
- Open a project to read about the implementation and follow its links. In Stack, type `help` or use the suggested commands.

## Source

- `app/page.tsx`, `app/swarm.ts` and `app/orbit.tsx` control the opening scene. The static WebGL fallback is a frame rendered from the same particle geometry.
- `app/sections.tsx`, `app/projects.tsx`, `app/socials.tsx` and `app/terminal.tsx` contain the profile, project and skills content.
- The site serves the copies of the photo and PDF in `public/`. Replace those files when updating the originals.
- The three instrumental loops are generated from scratch. Run `npm run score` with ffmpeg installed to regenerate them. The reference videos are not required or shipped.

## Checks

Run `npm run typecheck` and `npm run build`. With a preview running, run `npx playwright install chromium` once, then `npm test`. To use an installed Google Chrome, run `PLAYWRIGHT_CHANNEL=chrome npm test`. Set `BASE_URL` to test another preview.
