# Light — UI direction (locked)

Retrofit of the existing Vue 3 + Tailwind 3 frontend. Product, features, views and
their order stay. Every size, colour, word and motion value is re-decided below and
is binding for all work on `frontend/src`.

## Five lines

- **Product.** Light moves files straight between your own devices over the local
  network — no server, no account, no cloud.
- **Character.** mechanical, quick, unhurried.
- **World.** network hardware: patch panels, link LEDs, silkscreen legends,
  throughput counters. An instrument panel at night.
- **Moments.** (1) The transfer row is a live link instrument: name, throughput,
  and a progress rail that reads like a signal meter. (2) The empty send pane and
  the receive status strip use a drawn **link line** between two device nodes.
- **Signature.** The **link line**: a thin connection stroke between two endpoints
  with travelling ticks while data is moving. Neutral hairline when idle, accent
  while active, `ok` when complete, `danger` on failure. It appears in the transfer
  rail and the send-pane diagram, nowhere else.

## Palette (tokens retuned; names kept from the existing theme)

The interface is intentionally monochrome: near-black surfaces, white primary type,
and grayscale emphasis. The existing logo is treated as a brand asset and rendered
in grayscale so it does not reintroduce an accent colour.

| Token | Value | Use |
| --- | --- | --- |
| `ink.deep` | `#080808` | app background / main content well |
| `ink` | `#101010` | page background |
| `surface.0` | `#111111` | sidebar, wells, inputs |
| `surface.1` | `#181818` | cards, panels, rows |
| `surface.2` | `#222222` | raised / hover / selected row |
| `surface.3` | `#2c2c2c` | pressed, tracks |
| `line` | `rgba(255,255,255,0.10)` | hairline borders |
| `line.strong` | `rgba(255,255,255,0.20)` | selected row border, dashed zones |
| `content` | `#f2f2f2` | primary text |
| `content.muted` | `#b6b6b6` | secondary text, body-muted, icons |
| `content.faint` | `#8d8d8d` | meta, captions |
| `accent` | `#f2f2f2` | primary action, active link, key figure only |
| `accent.soft` | `rgba(255,255,255,0.10)` | rare subtle wash (do not use as a border glow) |
| `accent.hover` | `#ffffff` | hover on accent fills |
| `accent.ink` | `#0b0b0b` | text on accent |
| `ok` | `#d8d8d8` | complete / online |
| `warn` | `#b8b8b8` | caution text |
| `danger` | `#ffffff` | failure, destructive |

**Banned in code:** `accent.glow`, `.glass`, backdrop blur, any `gradient-*`,
`radial-gradient`, coloured shadows, opacity
washes used as decoration (`bg-accent/5` on panels), borders tinted with an accent
or semantic hue (`border-accent/20`, `border-danger/30`).

## Type

- Interface family: the platform UI stack (`ui-sans-serif, system-ui, -apple-system,
  "Segoe UI", Roboto, …`). A native utility should look like the OS it runs on, and
  the app ships offline. **Do not declare or load Inter.** `public/Inter-Medium.ttf`
  is dead and is removed.
- Figures/meta: `ui-monospace` stack, always `tabular-nums`, one number format.
- Sizes: meta 12/16 · secondary 13–14/20 · body 14/20 · section title 15/20 ·
  wordmark 16/1 · page title 28/1.15. Add `fontSize.title` in the Tailwind theme.
- Weights: 400 and 500; 600 only for the wordmark. No `font-bold` (700/800/900).
- **Sentence case everywhere.** No uppercase labels, no `tracking-[0.1em]`-style
  tracked labels, no `.page-kicker`. Large display text only may use `-0.01em`.
- No italic unless it is code.

## Spacing · radius · depth · motion

- 4px grid. Default Tailwind spacing steps only. Arbitrary values are allowed **only**
  for safe-area insets (`max(1rem,var(--app-inset-*))`).
- Sidebar 72px rail (md) / 248px (lg). Nav rows 36px, gap 4px. Page padding
  `px-4 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8`. Content column max `max-w-3xl`
  (settings) / `max-w-5xl`.
- Radius (monotonic): `sm 6 · DEFAULT 8 · md 10 · lg 14 · xl 18 · 2xl 22`.
  Controls, rows, inputs → `rounded-md` (10). Panels/cards → `rounded-xl` (18).
  Sheets → `rounded-2xl`. Quiet tags → `rounded-sm`. `rounded-full` only for dots,
  the toggle track and the progress rail. Nothing else.
- Depth on dark = surface step + hairline + `shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`
  on raised controls only. No drop shadows on cards. Overlays may use one soft
  neutral shadow (`shadow-2xl`).
- Motion: one curve `cubic-bezier(0.22,1,0.36,1)` (`ease-base`), durations
  `fast 140ms` (hover/press), `base 200ms` (menus/fades), `slow 320ms` (sheets).
  Transition named properties only (`transition-colors`,
  `transition-[transform,opacity]`). **No `transition-all`.** Never animate
  width/height/top/left — the progress fill uses `transform: scaleX()`.
  Loops only on live state (transfer in flight, refresh in flight). Gate motion
  with `motion-safe:` or `motion-reduce:transition-none`.
  One entrance: overlays fade + rise 8px. Cards never fly in.

## Icons

`components/common/Icon.vue` — keep the inline SVG set, no new dependency.
Default `size` 18, stroke `1.5`, `aria-hidden="true"`, `class="shrink-0"`, colour
inherits from the text role. Sizes allowed: 16 (inline in a row), 18 (default),
20 (nav). Glyph names available: the existing set (`send receive device-desktop
device-mobile file settings history close back menu pause play cancel check warning
upload download refresh qrcode search wifi link`) plus `folder`, `chevron-right`,
`info`, `clock`. Nothing else may be requested.

## Component contract (`src/styles/index.css` `@layer components`)

| Class | Role |
| --- | --- |
| `.app-shell` | full-height shell, `bg-ink-deep` |
| `.page` | scrollable view padding (see above); add `.stack` gap utilities per view |
| `.page-header` | title row: `mb-6 flex items-end justify-between gap-4` |
| `.page-title` | `text-title font-medium text-content` (mobile `text-2xl`) |
| `.section-title` | `text-[15px] font-medium text-content` |
| `.meta` | `text-meta text-content-faint` (mono variant: `.meta .num`) |
| `.num` | `font-mono tabular-nums` |
| `.card` | `rounded-lg border border-line bg-surface-1` |
| `.field-label` | `mb-2 block text-sm text-content-muted` (sentence case, linked via `for`/`id`) |
| `.field-input` | `min-h-11 w-full rounded-md border border-line bg-surface-0 px-3 text-sm text-content placeholder:text-content-faint focus:border-accent/70 focus:outline-none focus:ring-2 focus:ring-accent/15` |
| `.btn` | `inline-flex min-h-11 sm:min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors duration-fast ease-base` |
| `.btn-primary` | accent fill, `text-accent-ink`, hover `bg-accent-hover` |
| `.btn-secondary` | `bg-surface-2 text-content border border-line hover:bg-surface-3` |
| `.btn-quiet` | `text-content-muted hover:bg-surface-2 hover:text-content` |
| `.btn-danger-quiet` | `.btn-quiet` with `hover:text-danger` |
| `.toggle` / `.toggle--on` / `.toggle-thumb` / `.toggle-thumb--on` | 44×24 track, 20px thumb, on = accent fill |
| `.nav-item` / `.nav-item--active` | sidebar rows (36px, `rounded-md`); active = `bg-surface-2 text-content` + full neutral boundary |
| `.nav-item-mobile` / `.nav-item-mobile--active` | 19px label mirrored? no: 11px label, active = `text-accent` |
| `.mobile-nav`, `.mobile-header`, `.drag-region`, `.no-drag`, `.brand-lockup`, `.brand-logo` | keep names, restyle per brief |
| `.drop-zone` | plain `bg-surface-0` surface (no gradient) |

`AppDialog.vue` (common, owned by foundation) is the only overlay wrapper:
`<AppDialog :open="true" labelled-by="id" :dismissible="false" @close="…">`.
It renders `role="dialog" aria-modal="true"`, a focus trap, Esc + backdrop close when
`dismissible`, initial focus, and restores focus on unmount. Bottom sheet on mobile,
centred dialog on `sm+`.

## Copy rules

Sentence case, no exclamation marks, no trailing periods on labels/buttons/titles,
no greeting headlines, no hype words. Errors state what happened and what to do.
Buttons name the outcome ("Save changes", "Send 3 files", "Pair a device").
Empty states invite the next action. Never invent numbers or claims.

## Per-view brief

- **Shell.** Sidebar `surface-0` + hairline right border, drag-region header with
  logo mark (32px) + "Light" wordmark (600) + muted "Local transfer". Nav: Send,
  Receive, History, Settings. Footer: "Pair device" quiet button + dot line
  "N devices nearby" (mono count). Mobile: header + bottom nav, 44px targets.
- **Send.** Left pane (`w-80` at md+, full width mobile, `surface-0` + hairline):
  the `Send` page title, meta "Devices nearby · N", refresh + Pair buttons, device
  rows (56px, icon box, name, mono address, status dot; selected = `surface-2` +
  `border-line-strong` + full neutral boundary), Wi-Fi Direct panel below (quiet
  panel, no uppercase header). Right pane: device header (back on mobile, icon,
  name, mono address) then: a **Choose files** drop zone (a real `<button>`,
  dashed `border-line-strong`, `rounded-xl`, hover accent border — no drag handlers,
  no gradient), a quiet **Bulk share** panel (secondary button), then the transfer
  list. Empty right pane (desktop): the **link-line diagram** — two device nodes
  joined by a hairline with one accent tick — plus "Choose a device" and a
  secondary "Pair a device" button.
- **FileRow.** `rounded-md border border-line bg-surface-1 px-4 py-3`: 36px file
  icon box, filename, quiet status word (colour per state: active muted, complete
  `ok`, failed `danger`, paused/cancelled faint — not a pill), mono figures
  (`transferred / size`, speed when active, error text on failure), progress rail
  (`role="progressbar"`, `scaleX` fill: accent active/saving, `ok` complete,
  `danger` failed; hidden for pending/cancelled). Action buttons (pause/resume/
  cancel) 44px touch / 36px desktop. Props stay `{ transfer }`, emits stay
  `pause | resume | cancel`.
- **BulkShareSheet.** AppDialog sheet; title "Bulk share" + meta "Sending to
  <device>"; category selector as quiet segmented buttons (selected `surface-2` +
  hairline, not an accent pill); dashed add-files button; staged rows with mono
  sizes and remove buttons; footer meta ("3 files · 12.4 MB") + Cancel + primary
  "Send N files" (disabled at 0). On send: close the sheet and clear the staged
  list.
- **Receive.** Title + "Share back" secondary button. Status strip: panel with
  receive icon box, "Listening on port 9120", mono "Saving to <dir>", and a plain
  dot + "Ready" in `ok` (no pill). Android missing-folder → warn text panel +
  "Set folder" button. Incoming list = FileRow.
- **History.** Title + quiet danger "Clear history". Rows = FileRow.
- **Settings.** `max-w-3xl` column; grouped sections separated by hairline rules
  (`section-title` headings: Files, Connections, Updates). Rows evenly spaced,
  labels via `for`/`id`. Save = primary "Save changes"; validate port 1–65535
  inline. Update card: mono version, quiet status word, one primary action.
- **Overlays.** PairModal (AppDialog, dismissible): QR on a white quiet panel,
  your 6-digit code in large mono, secondary "Scan with camera"/video preview,
  hairline divider, code input + "Connect". IncomingRequest (AppDialog,
  `dismissible=false`): sender line, file checklist (`min-h-11` rows), Decline +
  primary "Accept N files" (disabled at 0). Toast: quiet surface + hairline,
  `role="status"` / `aria-live="polite"`. UpdateBanner: quiet panel, no glass, no
  accent border; progress rail via `scaleX`.

## Behaviour fixes in scope (UI/UX defects found in the audit)

- Bulk share sheet closes and clears after sending; staged list resets per device.
- Incoming request backdrop no longer declines; Accept disabled with 0 selected.
- Every Go call from the UI handles rejection with a toast; no unhandled rejections.
- `init()` guards only latch on success; a failed first load can be retried.
- Remove the dead drag-drop handler (WebView2 `File.path` does not exist; native
  drop needs `EnableFileDrop` in Go — left as a follow-up, not faked).
- Pairing: validate scanned payload (`id`, `address` as `host:port`), guard QR
  fetch errors, throttle + downscale camera decode.
- History reflects transfers completed in this session.
- Android-only `wails` bridge calls are optional-chained and inside try/catch.
- Settings port validated before save; Android folder picker promise cannot hang.
- `tsconfig` `noImplicitAny` back to `true`; event payloads and `'saving'` status typed.
- A11y: dialog roles/focus, label associations, `aria-hidden` icons, `role="status"`
  on toasts, drop zone as a button, `document.title` from the route.

## Handover

Dial 2 (operated app chrome stays quiet; the rich moment is the live transfer
instrument). Bold bet: the link line as the one signature element, replacing every
kicker, pill and glow. Assumption: dark-only stays (the product has no light theme
yet); the monochrome system stays quiet and functional. Open to push: the link-line diagram could be dropped
for a plainer empty state if it reads as decoration at small sizes.
