# LocalViDEO

Production-ready Electron desktop app for local video course playback. Built with Electron, React, TypeScript, Vite, Tailwind CSS, Vidstack, Framer Motion, Zustand, and SQLite.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Electron in development mode with HMR |
| `npm run build` | Build main, preload, and renderer for production |
| `npm run dist` | Build and package a macOS `.dmg` installer |

## Project Structure

```
src/
├── components/       # Reusable UI components (StatusIcon, VidstackPlayer)
├── pages/            # App.tsx — main UI (preserved as-is)
├── store/            # Zustand global state
├── hooks/            # React hooks (useAppInit, useVideoUrl)
├── types/            # Shared TypeScript types
├── utils/            # Utility functions
├── services/         # Renderer IPC client + main-process file scanning
├── database/         # SQLite persistence (main process)
├── ipc/              # IPC channel definitions, handlers, and types
└── electron/         # Main process + preload scripts
```

## Architecture

- **Renderer** never accesses the filesystem directly. All file I/O goes through IPC via `window.api`.
- **SQLite** (`better-sqlite3`) stores course progress, lesson completion, watch position, and settings in the user data directory.
- **Zustand** manages application state in the renderer and syncs with SQLite through IPC.
- **Vidstack** is configured and ready via `VidstackPlayer` for real video playback when courses are loaded.

## IPC APIs

| Channel | Description |
|---------|-------------|
| `select-courses-folder` | Open folder picker and save path to settings |
| `read-courses` | Scan courses folder for course directories |
| `read-videos` | Scan a course folder for video lessons |
| `read-resources` | Scan lesson directory for resource files |
| `save-progress` / `load-progress` | Persist and restore watch progress |
| `save-settings` / `load-settings` | Persist and restore app settings |
| `get-video-url` | Return a `localvideo://` protocol URL for safe playback |

## Course Folder Layout

```
Courses/
├── React Masterclass/
│   ├── Foundations/
│   │   ├── 01-introduction.mp4
│   │   └── cheatsheet.pdf
│   └── Component Architecture/
│       └── 02-components.mp4
└── Another Course/
    └── lesson.mp4
```

## Distribution

After `npm run dist`, the DMG installer is output to `release/`.
