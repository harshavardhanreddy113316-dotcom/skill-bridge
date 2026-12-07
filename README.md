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
- Node.js (LTS recommended)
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

### Lint (if needed)
```bash
npm run lint
```

## Current Prototype Limitations

- No backend, authentication, or cloud sync (data is stored in browser LocalStorage)
- No automated test suite configured yet
- Only 3 tracks have detailed content (other tracks are preview/intro)
- Some content is demo/prototype content and can be expanded further
- Bundle size warning may appear during build (non-blocking)

## Future Development Plans

- Expand all roadmap tracks to the same depth as Python/Web Dev/AI-ML
- Add automated tests (unit + smoke/e2e)
- Add better onboarding/personalization based on user goals
- Improve accessibility and mobile polish further
- Add optional backend sync/accounts (only if product scope requires it)
- Add deployment configuration and CI checks

## Local Demo Notes

- The app is local-first: your progress/bookmarks are saved in your browser.
- To reset local data, use the **Settings** page (Clear All Data / Reset options).

## License

No license file is included in this prototype folder yet. Add a license before public distribution if needed.
