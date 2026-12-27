# Justin Gallano Portfolio

A static HTML, CSS, and JavaScript portfolio with a Vercel serverless contact
endpoint.

## Project structure

- `index.html` — site entry point.
- `assets/css/` — responsive site styles, HUD treatments, and reduced-motion
  fallbacks.
- `assets/js/` — site behavior, theme controls, the hero particle network,
  reversible scroll-scrub motion, and Tawk widget loader.
- `assets/js/vendor/gsap.min.js` — locally served GSAP runtime for the
  automatically playing 2.2-second cinematic intro. It runs on each full page
  load, bypasses motion for reduced-motion preferences, and has a CSS fallback.
- `assets/js/motion.js` — requestAnimationFrame-driven scroll progress that
  reverses naturally with scrolling, without replacing native browser scroll.
- `assets/images/` — portfolio photography.
- `assets/icons/` — favicon.
- `api/contact.js` — Vercel contact-form endpoint.
- `vercel.json` — response security headers.

The site has no package manager or build step. Vercel serves the root
`index.html`, static assets, and `/api/contact`. Configure these environment
variables in the deployment settings for inquiry delivery:

- `RESEND_API_KEY` — Resend API key.
- `RESEND_FROM_EMAIL` — verified sender address.
- `CONTACT_TO_EMAIL` — inbox that should receive inquiries.

The form reports an error if delivery is unavailable and only confirms success
after the email provider accepts the inquiry.
