# SkillBridge

**Learn it. Build it. Prove it.**

SkillBridge is a frontend learning-roadmap prototype that helps users discover tech skills, follow structured roadmaps, learn from curated resources, and track progress in one place. It is built as a polished, local-first demo/prototype (no backend required).

## Main Features

- **Landing page** with clear product value and skill discovery entry points
- **Skill exploration** with search and difficulty filtering (12 skill categories)
- **Skill detail pages** with outcomes, prerequisites, and roadmap overview
- **Interactive roadmap view** (visual + list modes) with topic status/progress
- **Topic learning pages** with tabs for learning goals, resources, books, practice, and project ideas
- **Progress tracking** (topic/node completion, dashboard stats, learning hours)
- **Saved resources/books** (bookmark and manage saved items)
- **Settings** (profile/preferences, appearance status, export/clear local data)
- **LocalStorage persistence** for profile, progress, and saved items (no account required)
- **Responsive dark UI** with a consistent charcoal/purple visual style

## Detailed Tracks (Current Prototype)

The most complete roadmap content is currently available for:
- Python
- Web Development
- AI / Machine Learning

Other categories are included as **preview/intro roadmaps** and are marked honestly in the UI.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (dev/build tooling)
- **React Router** (routing)
- **Tailwind CSS** (styling)
- **Lucide React** (icons)
- **LocalStorage** (client-side persistence)

> Note: Some dependencies exist in `package.json` from earlier project setup (e.g. React Flow/Zustand/DnD packages) but the current core prototype flow does not rely on all of them.

## Project Structure

```text
skillbridge/
  public/                 # Static assets (favicon/icons)
  src/
    components/
      layout/             # Header/Footer
      ui/                 # Reusable UI components (Button, Card, Badge, etc.)
    context/              # App state + reducer + localStorage persistence
    data/                 # Skill categories and roadmap content
    pages/                # Route pages (Landing, Explore, Roadmap, Topic, Dashboard, etc.)
    types/                # TypeScript types
    utils/                # Helper utilities
    App.tsx               # Routes and app shell
    main.tsx              # App entry
    index.css             # Global styles/Tailwind entry
  index.html
  package.json
  vite.config.ts
  tailwind.config.js
  tsconfig*.json
```

## Getting Started

### Prerequisites
- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8)
- npm

### Install
```bash
npm install
```

### Run in development
```bash
npm run dev
```

### Create a production build
```bash
npm run build
```

### Preview the production build
```bash
npm run preview
```

### Lint
```bash
npm run lint
```

There is no `test` script because this prototype does not include an automated test suite. TypeScript validation runs as part of `npm run build`.

## Deployment Notes

This app uses client-side routing (`BrowserRouter`). A static host must serve `index.html` for unknown paths (an SPA fallback/rewrite), otherwise direct visits to routes such as `/roadmaps/python` will return a host-level 404. The production files are written to `dist/` by `npm run build`; no environment variables or backend services are required.

If the site is hosted from a subpath rather than the domain root, Vite's `base` and the router's `basename` must be configured together before building.

Production source maps are disabled so deployed builds do not expose the full TypeScript source.

## Current Prototype Limitations

- No backend, authentication, cloud sync, community features, or mentor matching
- No automated test suite or CI workflow configured
- Only Python, Web Development, and AI/ML have detailed content; nine other categories are clearly labeled preview roadmaps
- Roadmap content is static; goals and preferences do not generate unique roadmaps
- Progress is limited to one browser profile (LocalStorage), with JSON export but no import
- Some curated external links can change or block automated checks; links were checked during preparation but are not monitored at runtime
- The build may report a large-chunk warning; it is non-blocking
- No license file is included; choose and add a license before public distribution if needed

## Future Development Plans

- Expand all roadmap tracks to the same depth as Python/Web Dev/AI-ML
- Add automated tests (unit + smoke/e2e)
- Add better onboarding/personalization based on user goals
- Improve accessibility and mobile polish further
- Add optional backend sync/accounts (only if product scope requires it)
- Add deployment configuration and CI checks

## Local Demo Notes

- The app is local-first: your profile, progress, and bookmarks are saved in your browser under `skillbridge-state`.
- Use **Settings → Data & Privacy** to export your data, clear all local data, or reset onboarding.
- Resetting a roadmap clears its learning progress but keeps saved resources and books.

## GitHub Readiness

The repository already ignores `node_modules/`, `dist/`, local environment files, logs, coverage, caches, and TypeScript build info. No secrets or environment variables are required by the current source. Before publishing, review the tracked files, add a license if desired, and commit intentionally; deployment is a separate step and requires an SPA fallback as described above.

## License

No license file is included in this prototype folder yet. Add a license before public distribution if needed.
