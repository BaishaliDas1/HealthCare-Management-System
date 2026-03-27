# Elder Health Monitoring System - Frontend

This is a **React + Tailwind CSS (V4)** application built with Vite. It features a modern, premium SaaS dashboard with glassmorphism components.

## Features
- **Authentication**: JWT Login and Register flows integrated via `AuthContext`.
- **Role-Based Routing**: Renders UI conditionally based on user's role (Care Manager, Parent, Child).
- **Dashboard**: Live health metrics with logic bounds highlighting severity (Warning/Critical).
- **Alerts Page**: View triggered anomalies mapped by backend thresholds.
- **History Page**: Fully responsive data table of previous tests.

## Available Scripts

In the project directory, you can run:

### `npm install`
Installs all required dependencies including standard UI utilities like `lucide-react`, `clsx`, and `tailwind-merge`.

### `npm run dev`
Runs the app in the development mode.
Open [http://localhost:5173](http://localhost:5173) to view it in your browser.

The page will reload when you make changes.

## Architecture Guidelines
- **Tailwind V4**: Utilizing `@import "tailwindcss"` and `@theme` definitions directly inside `src/index.css`.
- **Components Structure**: Modular `Layout.jsx` container encompassing an interactive responsive sidebar and dynamic context header.
