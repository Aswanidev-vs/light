# Light — Modular Platform Migration Plan

## Audit summary

Existing functionality (preserved):

- Go 1.27.5 + Wails v3 backend with services: settings, discovery, file transfer,
  QR pairing, transfer manager, updater.
- Vue 3 + TypeScript + Vite 8 + Tailwind CSS 4 frontend.
- UDP beacon discovery, QR/code pairing, TCP/QUIC transfer engine, pause/resume/
  cancel, bulk share, Wi-Fi Direct (experimental), Android SAF handling.
- Persistent JSON history and settings in `~/.light`.

Architectural constraints:

- Wails v3 embeds `frontend/dist`; backend services are registered in `main.go`.
- Frontend uses generated bindings under `frontend/bindings`; do not hand-edit.
- Local-first: no cloud backend; persistence via JSON files and localStorage.
- Dark-only theme; amber brand accent; DIRECTION.md design tokens are binding.
- Android bridge calls are optional and must be guarded.

Incremental migration plan:

1. Keep all sharing code paths intact; expose them under the Sharing module.
2. Introduce a module registry and a searchable launcher (Home) as the default
   route, with favourites, recently used and reminders persisted in localStorage.
3. Add module views for Overview, Finance, Goals, Monitoring, Assets, Lifestyle,
   Developer, Tools and Documents, each independently usable and local-first.
4. Preserve existing routes (`/send`, `/receive`, `/history`, `/settings`) for
   compatibility.
5. Bump `@wailsio/runtime` to 3.1.0 to match the Go Wails v3.1.0 dependency.
6. Future: connect modules to native Go services only where a measurable
   advantage exists; keep dependencies lightweight.
