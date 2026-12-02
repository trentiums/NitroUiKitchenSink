import { useNavigation, type StackNavigationProp } from 'nitro-ui-navigation'
import type { SpecimenId } from './specimens'

export type CatalogRoutes = {
  Catalog: undefined
  Typography: undefined
  Appearance: undefined
  Input: undefined
  Images: undefined
  Scroll: undefined
  Lists: undefined
  Paint: undefined
  Glass: undefined
  Gestures: undefined
}

export type MotionRoutes = {
  Motion: undefined
  Press: undefined
  Fling: undefined
  Stagger: undefined
  Gallery: undefined
  Specimen: { id: SpecimenId }
}

export type SheetRoutes = {
  Sheets: undefined
  Peek: undefined
  Detents: undefined
  SheetStack: undefined
  SheetTabs: undefined
  InPlaceSheet: undefined
}

export type GapRoutes = { Gaps: undefined }

export function useStack<R extends Record<string, object | undefined>>() {
  return useNavigation<StackNavigationProp<R>>()
}
