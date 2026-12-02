<div align="center">

# Nitro Kitchen Sink

**A component and motion catalog for [NitroUI](https://github.com/margelo/nitro-ui): React driving real native views.**

![NitroUI 0.2.1](https://img.shields.io/badge/NitroUI-0.2.1-C2410C)
![React 19.3](https://img.shields.io/badge/React-19.3-149ECA)
![iOS 16+](https://img.shields.io/badge/iOS-16%2B-000000)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Demo](#demo) · [Features](#features) · [Getting started](#getting-started) · [Troubleshooting](#troubleshooting) · [License](#license)

</div>

## Demo

| Catalog | Motion | Sheets and SDK gaps |
|:---:|:---:|:---:|
| ![Catalog walkthrough](docs/catalog.gif) | ![Motion walkthrough](docs/motion.gif) | ![Sheets and SDK gaps walkthrough](docs/sheets.gif) |

<sub>Recorded on the iOS 26.5 simulator (iPhone 17), played at 1.5×.</sub>

## Features

| Area | What is shown |
|---|---|
| **Foundations** | Typography, light and dark appearance, app palette |
| **Components** | Text input, images (bundled SVG), ScrollView, recycled List, gradients, masks, shadows, Liquid Glass |
| **Interaction** | Tap, double tap, long press and pan gestures |
| **Motion** | Press depth, hold-to-confirm, fling deck, staggered list, shared-element zoom |
| **Sheets** | Native detents, stack in a sheet, tabs in a sheet, in-place bottom sheet |
| **SDK gaps** | What NitroUI 0.2.1 lacks, with the workaround used for each |

The visual direction is a warm "field guide" palette, one signal-orange tint, grouped-inset lists and a dark "stage" leading each page.

## Getting started

### Prerequisites

| Tool | Notes |
|---|---|
| macOS with Xcode | Tested with Xcode 27.2. The generated Swift package needs Swift tools 6.4. |
| [Bun](https://bun.sh) | Tested with 1.4.5. Old versions such as 1.2.5 fail during `bun install`. |
| iOS simulator or device | iOS 16 or later. Liquid Glass needs iOS 26. |

### Install

```sh
git clone https://github.com/trentiums/NitroUiKitchenSink.git
cd NitroUiKitchenSink
bun install
```

`bun install` runs `nitro-ui prepare`, which generates the build metadata in `.nitro/`.

> [!NOTE]
> The install also patches the dev server to listen only on your machine. See [Dev server security](#dev-server-security).

### Run on the iOS simulator

```sh
bun run start   # then press i (shift+i opens the last build)
```

To target a specific simulator, keep `bun run start` running and, in a second terminal:

```sh
xcrun simctl list devices available
bun run ios --device <UDID>
```

### Run from Xcode

1. Run `bun install` first.
2. Open `ios/NitroUI.xcodeproj`.
3. In **Signing & Capabilities**, select your own team (needed for physical devices).
4. Select the **NitroUI** scheme and press **Run**.

### Android

An Android project is included (min SDK 26, compile SDK 36, NDK 29.0.14206865). **It has not been tested with this catalog.**

```sh
bun run android --device <adb-serial>
```

## Scripts

| Command | Description |
|---|---|
| `bun run start` | Start the dev server |
| `bun run ios --device <UDID>` | Build and run on iOS |
| `bun run ios --build-only` | Build the iOS app without launching |
| `bun run android --device <adb-serial>` | Build and run on Android |
| `bun run typecheck` | Type-check with TypeScript |
| `bun run nitro-ui prepare` | Regenerate `.nitro/` after module config or spec changes |
| `bun run nitro-ui upgrade --json` | Check for pending SDK migrations |

Rebuild natively after adding images or fonts. Assets become native resources at build time and don't appear through fast refresh alone.

## Developer menu

In debug builds, press `m` in the terminal (or `⌘M` in the iOS simulator) to reload, go back to the server list or copy the server URL. `⌘R` reloads on iOS.

## Project structure

```text
.
├── android/              # Native Android project
├── ios/                  # Native iOS project
├── docs/                 # Demo GIFs
├── patches/              # Dependency patches applied by bun install
└── src/
    ├── App.tsx           # Tabs and stack navigators
    ├── theme.ts          # Light and dark palettes, type scale, spacing
    ├── motion.ts         # Motion tokens, spring and timing helpers, rubber-banding
    ├── ui.tsx            # T, Pressable, Screen, Stage, Group/Row, Toggle, Segmented
    ├── devTour.ts        # Dev-only start route for screenshots (keep null)
    └── screens/
        ├── catalog.tsx   # Foundations, components, gestures
        ├── motion.tsx    # Motion demos
        ├── sheets.tsx    # Sheet demos
        └── gaps.tsx      # SDK gaps and workarounds
```

## Dev server security

Stock `nitro-ui-bundler` 0.2.1 listens on every network interface, which exposes your bundles and its `POST /open-in-editor` endpoint to your network. This repository ships a patch ([`patches/`](patches)) that binds the dev server to `127.0.0.1`. `bun install` applies it automatically.

- **Simulator:** works as usual.
- **Physical devices:** can't reach the dev server over Wi-Fi with this patch.
- **Upgrading the SDK:** the patch is tied to version 0.2.1. Check the binding again after an upgrade.

## Troubleshooting

| Problem | Fix |
|---|---|
| `undefined is not an object (evaluating 'Bun.JSONC.parse')` | Upgrade Bun, then run `bun install` again. |
| Xcode: `Missing package product 'NitroUIApp'` | Run `bun install`, then **File → Packages → Reset Package Caches**, or reopen the project. |

## Contributing

Issues and pull requests are welcome. Please run `bun run typecheck` before opening a pull request.

## License

Released under the [MIT License](LICENSE). Copyright © 2026 Trentiums.
