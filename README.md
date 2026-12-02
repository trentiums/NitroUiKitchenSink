# Nitro Kitchen Sink

A NitroUI 0.2.1 component and motion catalog for iOS. Visual direction follows impeccable's iOS and motion guidance:
a warm "field guide" palette, one signal-orange tint, grouped-inset lists, and a dark "stage" leading each page.

## Demo

Recorded on the iOS 26.5 simulator (iPhone 17), played at 1.5×.

| Catalog | Motion | Sheets and SDK gaps |
|---|---|---|
| ![Catalog walkthrough](docs/catalog.gif) | ![Motion walkthrough](docs/motion.gif) | ![Sheets and SDK gaps walkthrough](docs/sheets.gif) |

## Run (iOS simulator)

```sh
bun install
bun run start   # then press i (or shift+i to open the last build)
```

Rebuild natively (`bun run ios --build-only`, or press `i`) after adding images or fonts. Assets become native resources at build time and won't appear through fast refresh alone.

### Dev server binding

`nitro-ui-bundler` 0.2.1 calls `Bun.serve()` without a hostname, so the dev server listens on every interface. That exposes your bundles and its `POST /open-in-editor` endpoint to the network. This checkout patches
`node_modules/nitro-ui-bundler/src/dev.ts` to `hostname: "127.0.0.1"`, and changes the default URL in `src/config.ts` to
`http://127.0.0.1:8081` so the app and the server agree (`localhost` makes Bun bind only `::1`). Both patches are lost on
reinstall, so reapply them (or use `bun patch nitro-ui-bundler`) before running `bun run start`.

## Layout

- `src/theme.ts`: light and dark palettes, iOS text-style scale, spacing
- `src/motion.ts`: motion tokens, spring and timing helpers, rubber-banding
- `src/ui.tsx`: `T`, `Pressable`, `Screen`, `Stage`, `Group`/`Row`, stand-in `Toggle` and `Segmented`
- `src/screens/catalog.tsx`: typography, appearance, input, image, scroll, list, paint, glass, gestures
- `src/screens/motion.tsx`: press depth, hold-to-confirm, fling deck, stagger, shared-element gallery
- `src/screens/sheets.tsx`: native detent sheets, stack in a sheet, tabs in a sheet, in-place JS bottom sheet
- `src/screens/gaps.tsx`: what 0.2.1 lacks and the workaround used
- `src/devTour.ts`: dev-only start route for screenshot passes (keep `null`)
