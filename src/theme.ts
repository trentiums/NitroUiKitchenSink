import { useColorScheme } from 'nitro-ui-renderer'

/**
 * Design tokens. NitroUI 0.2.1 has no semantic system colors, so light and dark
 * palettes are declared here and picked from `useColorScheme()`.
 *
 * World: a specimen field guide. Warm paper ground, deep ink, one signal-orange tint.
 * Every catalog page leads with a "stage" (the specimen) followed by grouped rows.
 */
export type Palette = {
  ground: number
  surface: number
  sunken: number
  stage: number
  ink: number
  inkSoft: number
  inkFaint: number
  separator: number
  tint: number
  tintInk: number
  tintWash: number
  danger: number
  ok: number
}

const light: Palette = {
  ground: 0xf4f1eaff,
  surface: 0xffffffff,
  sunken: 0xe9e5dbff,
  stage: 0x1f1d1aff,
  ink: 0x1b1a17ff,
  inkSoft: 0x5b574fff, // 6.6:1 on ground
  inkFaint: 0x77726aff, // 4.6:1 on surface, placeholder floor
  separator: 0xdcd6caff,
  tint: 0xc2410cff, // 5.2:1 on white
  tintInk: 0xffffffff,
  tintWash: 0xf9e1d4ff,
  danger: 0xb42318ff,
  ok: 0x2f6b3aff,
}

const dark: Palette = {
  ground: 0x12110fff,
  surface: 0x1d1b18ff,
  sunken: 0x282520ff,
  stage: 0x050404ff, // deepest surface so cards on the stage read as raised
  ink: 0xf3efe6ff,
  inkSoft: 0xb0aa9dff,
  inkFaint: 0x8e887cff,
  separator: 0x37332cff,
  tint: 0xff7a45ff,
  tintInk: 0x1b0d06ff,
  tintWash: 0x3a2116ff,
  danger: 0xff6b5bff,
  ok: 0x7fc68cff,
}

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? dark : light
}

/** iOS text styles (no Dynamic Type API in NitroUI 0.2.1, so these are the default-size values). */
export const type = {
  largeTitle: { fontSize: 34, fontWeight: 'bold' },
  title: { fontSize: 28, fontWeight: 'bold' },
  title2: { fontSize: 22, fontWeight: 'bold' },
  headline: { fontSize: 17, fontWeight: 'semibold' },
  body: { fontSize: 17, fontWeight: 'regular' },
  callout: { fontSize: 16, fontWeight: 'regular' },
  subhead: { fontSize: 15, fontWeight: 'regular' },
  footnote: { fontSize: 13, fontWeight: 'regular' },
  caption: { fontSize: 12, fontWeight: 'medium' },
} as const

export type TypeRole = keyof typeof type

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
export const radius = { card: 14, control: 10, pill: 999 } as const
