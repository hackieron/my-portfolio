# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install deps (CI uses `npm ci`)
npm run dev        # Vite dev server with HMR
npm run build      # production build to dist/
npm run preview    # serve the built dist/ locally
npm run lint       # ESLint (flat config in eslint.config.js)
```

There is no test suite. Verify changes with `npm run lint` and `npm run build`.

## Architecture

Single-page personal portfolio: React 19 + Vite, plain JavaScript (JSX, no TypeScript), no router, no state library.

- `src/main.jsx` mounts `App` in `StrictMode`. `src/App.jsx` renders `NavBar` plus a fixed sequence of sections (`Hero`, `SystemInfo`, `Projects`, `Experience`, `Contact`), each wrapped in an `AnimatedSection` (framer-motion scroll-in animation defined in `App.jsx`).
- Each section component in `src/components/` owns its own content as hardcoded data (e.g. the `projects` array in `Projects.jsx`, `SKILL_GROUPS` in `SystemInfo.jsx`, tech lists in `Experience.jsx`). Updating portfolio content means editing these arrays directly.
- Navigation is anchor-based: sections have `id`s that `NavBar` links to, with `scroll-behavior: smooth` set in `index.css`.
- Styling is global CSS, not modules: `src/index.css` holds resets/base, and nearly all component styling lives in the single large `src/App.css`, organized by `/* SECTION */` comment blocks with per-section `@media` breakpoints. The visual theme is a dark "terminal/OS desktop" look with a mint accent (`#2ee6a6`, `.mint` class).
- Icons come from both `react-icons` (`fa` set) and `lucide-react`.

## Contact form / environment

`Contact.jsx` sends the form via EmailJS (`@emailjs/browser`) using three build-time env vars:
`VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`. Locally put them in a `.env` file; in CI they come from GitHub repository secrets. The form's input `name` attributes must match the EmailJS template variables. Feedback is shown with `react-hot-toast`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with Node 24 and deploys `dist/` to GitHub Pages. Because the site is served from `/my-portfolio/`, `vite.config.js` sets `base: "/my-portfolio/"` — asset references must respect this base (use imports from `src/assets` or Vite's base-aware paths rather than hardcoded root-absolute URLs).
