import dunes from './assets/specimens/dunes.svg'
import grid from './assets/specimens/grid.svg'
import orbit from './assets/specimens/orbit.svg'
import tide from './assets/specimens/tide.svg'

export const specimens = {
  orbit: { title: 'Orbit', note: 'Concentric strokes over a filled core.', image: orbit, ink: 0x1f3b4dff },
  dunes: { title: 'Dunes', note: 'Two quadratic ridges and a pale sun.', image: dunes, ink: 0xc2410cff },
  grid: { title: 'Quarters', note: 'Four plates, two rounded to circles.', image: grid, ink: 0x2f6b3aff },
  tide: { title: 'Tide', note: 'Three smooth-joined wave strokes.', image: tide, ink: 0x26303aff },
} as const

export type SpecimenId = keyof typeof specimens
export const specimenIds = Object.keys(specimens) as SpecimenId[]
