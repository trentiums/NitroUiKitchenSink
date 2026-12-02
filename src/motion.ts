import { AnimationCurve, type ViewSpec } from 'nitro-ui-renderer'

/**
 * Motion tokens (impeccable: feedback 100–150ms, state 150–300ms, overlay 300–500ms;
 * exits faster than entrances; no bounce by reflex).
 *
 * NitroUI exposes Linear / EaseIn / EaseOut / EaseInOut and a damped spring. A spring with
 * damping 1 is the closest thing to an exponential ease-out, so arrivals use it.
 */
export const motion = {
  press: { duration: 0.12, damping: 1 },
  release: { duration: 0.32, damping: 0.72 },
  state: { duration: 0.24, damping: 0.9 },
  arrive: { duration: 0.46, damping: 0.86 },
  exit: 0.2,
} as const

export function spring(view: ViewSpec, duration: number, damping: number, changes: () => void) {
  const animator = view.animateSpring(duration, damping, changes)
  animator.startAnimation()
  return animator
}

export function timing(view: ViewSpec, duration: number, changes: () => void, curve = AnimationCurve.EaseOut) {
  const animator = view.animate(duration, curve, changes)
  animator.startAnimation()
  return animator
}

/**
 * Converts a release velocity (pt/s) into a spring "initial velocity" feel: UIKit's
 * duration-based spring does not take velocity here, so we shorten the duration when
 * the flick is fast, which reads as momentum carried into the settle.
 */
export function flickDuration(base: number, velocity: number) {
  const speed = Math.min(Math.abs(velocity), 3000)
  return Math.max(base * 0.55, base * (1 - speed / 6000))
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Rubber-band resistance past an edge, like UIScrollView. */
export function rubberband(offset: number, dimension: number, constant = 0.55) {
  const sign = Math.sign(offset)
  const abs = Math.abs(offset)
  return sign * (1 - 1 / ((abs * constant) / dimension + 1)) * dimension
}
