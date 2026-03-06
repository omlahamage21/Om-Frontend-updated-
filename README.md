## GymPoint – AI-Powered Gym Management (Frontend)

GymPoint is an AI-powered gym management platform for modern fitness businesses.  
This repository contains the **React + Vite + TypeScript** frontend.

### Tech stack

- **Vite** + **React 18** + **TypeScript**
- **React Router** for routing
- **@tanstack/react-query** for data fetching
- **Axios** for API calls
- **Tailwind CSS** + **shadcn-ui** for styling and components
- **Vitest** + **Testing Library** for tests

### Getting started

#### Prerequisites

- Node.js (recommended via `nvm`)
- npm (or another compatible package manager)

#### Installation

```bash
git clone <YOUR_GIT_URL>
cd gympoint/gympoint
npm install
```

#### Run the dev server

```bash
npm run dev
```

Then open the URL printed in the terminal (usually `http://localhost:5173`).

### Environment configuration

The app talks to a backend API via an environment variable:

- `VITE_API_BASE_URL` – base URL of your backend (e.g. `http://localhost:8000`)

Create a `.env` file next to `package.json`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

### Available scripts

- `npm run dev` – start the development server
- `npm run build` – production build
- `npm run preview` – preview the built app
- `npm run test` – run tests
- `npm run lint` – run ESLint

### Project structure (high level)

- `src/App.tsx` – main application routes
- `src/pages` – public pages and dashboard pages
- `src/components` – shared components and layouts
- `src/contexts/AuthContext.tsx` – authentication context and role handling
- `src/services` – API client and endpoint definitions

### License

This project is proprietary to the GymPoint owners unless otherwise specified.
