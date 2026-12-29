# Justin Gallano Portfolio

A static HTML, CSS, and JavaScript portfolio with a Vercel serverless contact
endpoint.

## Project structure

- `index.html` — site entry point.
- `pages/legal/` — standalone privacy, terms, cookie, and accessibility pages.
- `assets/css/styles.css` — core responsive site styles, HUD treatments, and
  reduced-motion fallbacks.
- `assets/css/components/` — reusable interface component styles.
- `assets/css/pages/` — styles scoped to non-homepage pages.
- `assets/js/` — site behavior, theme controls, the hero particle network,
  reversible scroll animation, and a Tawk widget loader.
- `assets/js/components/` — reusable interface behavior.
- `assets/js/vendor/gsap.min.js` and `ScrollTrigger.min.js` — matching, locally
  served GSAP 3.12.5 files for the automatically playing cinematic intro and
  scroll-scrubbed section transitions.
- `assets/js/motion.js` — bidirectional ScrollTrigger timelines that retain
  native browser scrolling and leave content visible if animation setup fails.
- `assets/js/tawk.js` — loads chat after the intro, keeps its launcher
  minimized, and hides it while a case-study dialog is open.
- `assets/images/` — portfolio photography.
- `assets/icons/` — favicon.
- `api/contact.js` — Vercel contact-form endpoint.
- `vercel.json` — response security headers.

The site has no package manager or build step. Vercel serves the root
`index.html`, static assets, `/api/contact`, and clean rewrites for the pages
under `pages/legal/`. Configure these environment
variables in the deployment settings for inquiry delivery:

- `RESEND_API_KEY` — Resend API key.
- `RESEND_FROM_EMAIL` — verified sender address.
- `CONTACT_TO_EMAIL` — inbox that should receive inquiries.

The form reports an error if delivery is unavailable and only confirms success
after the email provider accepts the inquiry. It also validates submissions on
the server, rejects cross-origin requests, and includes a honeypot field.
Stateful rate limiting or CAPTCHA is not configured; add a Vercel Firewall
rule or a server-side verification service if the endpoint needs stronger
abuse controls.

Run the dependency-free contact endpoint tests with
`node --test tests/contact.test.js`. The provider is stubbed in those tests;
live email delivery must be verified against the deployed Resend configuration.
