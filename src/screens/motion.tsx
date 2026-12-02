import { useCallback, useMemo, useRef, useState } from 'react'
import { SharedElement } from 'nitro-ui-navigation'
import {
  AnimationCurve,
  GestureRecognizerState,
  Image,
  LongPressGestureRecognizer,
  PanGestureRecognizer,
  View,
  type Animator,
  type ViewRef,
} from 'nitro-ui-renderer'
import { clamp, flickDuration, motion, rubberband, spring, timing } from '../motion'
import { useStack, type MotionRoutes } from '../routes'
import { specimenIds, specimens, type SpecimenId } from '../specimens'
import { radius, space, useTheme } from '../theme'
import { Button, Group, Pressable, Row, Screen, Stage, T } from '../ui'

export function MotionScreen() {
  const nav = useStack<MotionRoutes>()
  return (
    <Screen>
      <T role="subhead" tone="soft" layout={{ paddingHorizontal: space.xs }}>
        Motion here explains something: a touch landing, a decision committing, a thing moving between places. Every animation runs on the native view through animate() or animateSpring().
      </T>
      <Group title="Feedback">
        <Row title="Press and hold" detail="Depth on touch, hold-to-confirm" onPress={() => nav.push('Press')} />
      </Group>
      <Group title="Gesture-driven">
        <Row title="Fling deck" detail="Drag, release velocity decides" onPress={() => nav.push('Fling')} />
      </Group>
      <Group title="Continuity">
        <Row title="Staggered list" detail="A list arriving as a list" onPress={() => nav.push('Stagger')} />
        <Row title="Shared element" detail="Zoom from thumbnail into detail" onPress={() => nav.push('Gallery')} />
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Press */

export function PressScreen() {
  const theme = useTheme()
  const [confirmed, setConfirmed] = useState(0)
  const card = useRef<ViewRef>(null)

  const depth = useMemo(() => {
    const press = new LongPressGestureRecognizer()
    press.minimumPressDuration = 0
    press.onLongPress = ({ state }) => {
      const view = card.current
      if (!view) return
      if (state === GestureRecognizerState.Began) {
        spring(view, 0.18, 1, () => {
          view.setScale(0.95, 0.95, 1)
          view.setBoxShadows([{ offsetX: 0, offsetY: 2, blurRadius: 6, spreadDistance: 0, color: 0x00000033, inset: false }])
        })
      } else if (state === GestureRecognizerState.Ended || state === GestureRecognizerState.Cancelled) {
        spring(view, 0.5, 0.62, () => {
          view.setScale(1, 1, 1)
          view.setBoxShadows([{ offsetX: 0, offsetY: 18, blurRadius: 36, spreadDistance: 0, color: 0x00000040, inset: false }])
        })
      }
    }
    return [press]
  }, [])

  return (
    <Screen>
      <Stage height={260} caption="Touch lowers the card: scale and shadow tighten together, so it reads as pressed into the surface.">
        <View
          ref={card}
          gestureRecognizers={depth}
          layout={{ width: 220, height: 140, padding: space.lg, justifyContent: 'flex-end' }}
          style={{
            background: theme.surface,
            cornerRadius: 18,
            cornerCurve: 'continuous',
            boxShadow: [{ offsetX: 0, offsetY: 18, blurRadius: 36, color: 0x00000040 }],
          }}
        >
          <T role="headline">Hold me</T>
          <T role="footnote" tone="soft">
            Spring 0.5 s, damping 0.62
          </T>
        </View>
      </Stage>
      <Group title="Hold to confirm" footer="A deliberate action asks for a deliberate gesture. Let go early and the fill drains back twice as fast as it filled.">
        <View layout={{ padding: space.lg, gap: space.md }}>
          <HoldToConfirm onConfirm={() => setConfirmed((n) => n + 1)} />
          <T role="footnote" tone={confirmed > 0 ? 'ok' : 'soft'} textAlign="center">
            {confirmed > 0 ? `Confirmed ${confirmed} ${confirmed === 1 ? 'time' : 'times'}` : 'Nothing confirmed yet'}
          </T>
        </View>
      </Group>
    </Screen>
  )
}

const HOLD_SECONDS = 1.1

function HoldToConfirm({ onConfirm }: { onConfirm: () => void }) {
  const theme = useTheme()
  const fill = useRef<ViewRef>(null)
  const done = useRef(onConfirm)
  done.current = onConfirm
  const state = useRef<{ animator?: Animator; startedAt: number; timer?: ReturnType<typeof setTimeout> }>({ startedAt: 0 })

  const gestures = useMemo(() => {
    const press = new LongPressGestureRecognizer()
    press.minimumPressDuration = 0
    press.allowableMovement = 30
    press.onLongPress = ({ state: phase }, view) => {
      const bar = fill.current
      if (!bar) return
      const s = state.current
      if (phase === GestureRecognizerState.Began) {
        s.startedAt = Date.now()
        spring(view, 0.15, 1, () => view.setScale(0.98, 0.98, 1))
        s.animator = timing(bar, HOLD_SECONDS, () => bar.setScale(1, 1, 1), AnimationCurve.Linear)
        s.timer = setTimeout(() => {
          s.timer = undefined
          done.current()
          // Completion beat: a short swell, then the bar resets behind the label.
          spring(view, 0.4, 0.55, () => view.setScale(1.03, 1.03, 1))
          setTimeout(() => {
            spring(view, 0.3, 1, () => view.setScale(1, 1, 1))
            timing(bar, 0.25, () => bar.setScale(0.0001, 1, 1), AnimationCurve.EaseIn)
          }, 260)
        }, HOLD_SECONDS * 1000)
      } else if (phase === GestureRecognizerState.Ended || phase === GestureRecognizerState.Cancelled) {
        if (s.timer === undefined) return
        clearTimeout(s.timer)
        s.timer = undefined
        // stopAnimation(true) goes straight to inactive and keeps the bar where it is.
        // The default (false) leaves UIKit's animator "stopped" and NitroUI 0.2.1 has no
        // finishAnimation(at:), so releasing it throws NSInternalInconsistencyException.
        s.animator?.stopAnimation(true)
        s.animator = undefined
        const held = (Date.now() - s.startedAt) / 1000
        spring(view, 0.3, 1, () => view.setScale(1, 1, 1))
        timing(bar, Math.max(0.12, (held / 2)), () => bar.setScale(0.0001, 1, 1), AnimationCurve.EaseOut)
      }
    }
    return [press]
  }, [])

  return (
    <View
      gestureRecognizers={gestures}
      layout={{ height: 52, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}
      style={{ background: theme.tintWash, cornerRadius: radius.control, cornerCurve: 'continuous' }}
    >
      {/* Scaled from its left edge: a full-width bar shifted by half its width, scaled in X. */}
      <View layout={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>
        <View
          ref={fill}
          layout={{ position: 'absolute', top: 0, bottom: 0, left: '-100%', width: '200%' }}
          style={{ background: theme.tint, scaleX: 0.0001 }}
        />
      </View>
      <T role="headline" tone="ink">
        Hold to archive
      </T>
    </View>
  )
}

/* ---------------------------------------------------------------- Fling */

const deck = specimenIds
const COMMIT_DISTANCE = 120
const COMMIT_VELOCITY = 800
const EXIT_SECONDS = 0.28

/**
 * Resting pose for each depth in the stack. 0 is the front card. Deeper cards are smaller and
 * sit lower, so the deck's edge peeks out below the front card.
 */
const poses = [
  { scale: 1, y: 0 },
  { scale: 0.94, y: 16 },
  { scale: 0.88, y: 32 },
] as const

function setPose(view: ViewRef, depth: number, progress = 0) {
  // progress 0 → resting at this depth, 1 → at the next depth up (the card above has left).
  const from = poses[Math.min(depth, poses.length - 1)]
  const to = poses[Math.max(0, Math.min(depth - 1, poses.length - 1))]
  const scale = from.scale + (to.scale - from.scale) * progress
  view.setScale(scale, scale, 1)
  view.setTranslation(0, from.y + (to.y - from.y) * progress, 0)
}

export function FlingScreen() {
  const theme = useTheme()
  const [top, setTop] = useState(0)
  const [verdicts, setVerdicts] = useState<string[]>([])
  // Native views by deck position. Each card keeps its own view and image for its whole life,
  // so nothing is re-bound (and no image reloads) when the deck advances.
  const cards = useRef(new Map<number, ViewRef>())
  const state = useRef({ top: 0, exiting: false })
  state.current.top = top

  const pan = useMemo(() => {
    const recognizer = new PanGestureRecognizer()
    // The recognizer sits on a stationary layer: reading translation in a view that
    // rotates would rotate the reading too and feed back into the drag.
    recognizer.onPan = (r, layer) => {
      const index = state.current.top
      const view = cards.current.get(index)
      if (!view || state.current.exiting) return
      const behind = [cards.current.get(index + 1), cards.current.get(index + 2)]
      const { x, y } = r.translation(layer)
      if (r.state === GestureRecognizerState.Changed) {
        // Vertical drag is resisted: the deck only decides left or right.
        view.setTranslation(x, rubberband(y, 300), 0)
        view.setRotation(clamp(x / 16, -16, 16))
        const progress = clamp(Math.abs(x) / COMMIT_DISTANCE, 0, 1)
        behind.forEach((card, i) => card && setPose(card, i + 1, progress))
      } else if (r.state === GestureRecognizerState.Ended || r.state === GestureRecognizerState.Cancelled) {
        const v = r.velocity(layer)
        const commit = r.state === GestureRecognizerState.Ended && (Math.abs(x) > COMMIT_DISTANCE || Math.abs(v.x) > COMMIT_VELOCITY)
        if (!commit) {
          spring(view, flickDuration(0.5, Math.hypot(v.x, v.y)), 0.7, () => {
            view.setTranslation(0, 0, 0)
            view.setRotation(0)
          })
          behind.forEach((card, i) => card && spring(card, 0.4, 1, () => setPose(card, i + 1)))
          return
        }
        state.current.exiting = true
        const direction = Math.sign(x || v.x)
        const duration = flickDuration(EXIT_SECONDS, v.x)
        // Exit is faster than entrance and accelerates away (ease-in). It ends fully off-stage,
        // so unmounting it afterwards is invisible.
        timing(view, duration, () => {
          view.setTranslation(direction * 560, y + v.y * 0.1, 0)
          view.setRotation(direction * 24)
        }, AnimationCurve.EaseIn)
        behind.forEach((card, i) => card && spring(card, motion.arrive.duration, 1, () => setPose(card, i)))
        const id = deck[index % deck.length]
        // Advance only after the exit has finished, never mid-flight.
        setTimeout(() => {
          setVerdicts((list) => [`${direction > 0 ? 'Kept' : 'Passed'} ${specimens[id].title}`, ...list].slice(0, 4))
          setTop(index + 1)
          state.current.exiting = false
        }, duration * 1000 + 40)
      }
    }
    return [recognizer]
  }, [])

  // Render back to front: the deepest card first, the front card last (on top).
  const visible = [top + 2, top + 1, top]
  return (
    <Screen>
      <Stage height={400} caption="Drag past 120 pt or flick faster than 800 pt/s to commit. Anything less springs home.">
        <View gestureRecognizers={pan} layout={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {visible.map((position) => (
            <Card
              key={position}
              id={deck[position % deck.length]}
              depth={position - top}
              ref={(view) => {
                if (!view) {
                  cards.current.delete(position)
                  return
                }
                const isNew = !cards.current.has(position)
                cards.current.set(position, view)
                // A card joining the back of the deck fades in rather than popping into view.
                if (isNew && position > 2) {
                  view.opacity = 0
                  timing(view, 0.3, () => (view.opacity = 1))
                }
              }}
            />
          ))}
        </View>
      </Stage>
      <Group title="Decisions">
        {verdicts.length === 0 ? <Row title="No decisions yet" detail="Right keeps, left passes." /> : verdicts.map((line, i) => <Row key={`${line}-${i}`} title={line} />)}
      </Group>
      <T role="footnote" tone="faint" layout={{ paddingHorizontal: space.xs }} color={theme.inkFaint}>
        animateSpring takes no initial velocity in 0.2.1, so release speed shortens the settle instead.
      </T>
    </Screen>
  )
}

function Card({ ref, id, depth }: { ref: React.Ref<ViewRef>; id: SpecimenId; depth: number }) {
  const theme = useTheme()
  const specimen = specimens[id]
  const pose = poses[Math.min(depth, poses.length - 1)]
  return (
    <View
      ref={ref}
      isUserInteractionEnabled={false}
      layout={{ position: 'absolute', width: 250, height: 320 }}
      style={{
        // The resting pose for this depth. Props only change when the deck advances, and by then
        // the animation has already moved the view here, so re-rendering causes no jump.
        scale: pose.scale,
        translateY: pose.y,
        background: theme.surface,
        cornerRadius: 20,
        cornerCurve: 'continuous',
        boxShadow: [{ offsetX: 0, offsetY: 10, blurRadius: 20, color: 0x00000040 }],
      }}
    >
      {/* Clip inside a child so the card's own shadow is not clipped away. */}
      <View layout={{ flex: 1, overflow: 'hidden' }} style={{ cornerRadius: 20, cornerCurve: 'continuous' }}>
        <Image image={specimen.image} layout={{ height: 230 }} isUserInteractionEnabled={false} />
        <View layout={{ padding: space.lg, gap: 4 }}>
          <T role="headline">{specimen.title}</T>
          <T role="footnote" tone="soft" numberOfLines={2}>
            {specimen.note}
          </T>
        </View>
      </View>
    </View>
  )
}

/* ---------------------------------------------------------------- Stagger */

const STAGGER_STEP = 0.04
const STAGGER_CAP = 8

export function StaggerScreen() {
  const rows = useRef<(ViewRef | null)[]>([])
  const items = useMemo(
    () => ['Heron', 'Kingfisher', 'Dipper', 'Grey wagtail', 'Sand martin', 'Little egret', 'Moorhen', 'Coot', 'Reed bunting', 'Sedge warbler'],
    [],
  )

  const replay = useCallback(() => {
    rows.current.forEach((view, i) => {
      if (!view) return
      // Content starts visible by default; replay hides it instantly, then brings it back.
      view.opacity = 0
      view.setTranslation(0, 18, 0)
      const delay = Math.min(i, STAGGER_CAP) * STAGGER_STEP * 1000
      setTimeout(() => {
        spring(view, motion.arrive.duration, 1, () => {
          view.opacity = 1
          view.setTranslation(0, 0, 0)
        })
      }, delay)
    })
  }, [])

  return (
    <Screen>
      <Button label="Replay arrival" onPress={replay} />
      <Group title="Waterside birds" footer={`40 ms per row, capped after ${STAGGER_CAP} rows so the tail never waits. Critically damped spring: no overshoot.`}>
        {items.map((name, i) => (
          <View key={name} ref={(view) => { rows.current[i] = view }}>
            <Row title={name} value={`${(i * 7 + 3) % 24} seen`} />
          </View>
        ))}
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Shared element gallery */

export function GalleryScreen() {
  const nav = useStack<MotionRoutes>()
  return (
    <Screen>
      <T role="subhead" tone="soft" layout={{ paddingHorizontal: space.xs }}>
        Tap a plate. On iOS 18+ UIKit zooms it into the detail screen; swipe down or back to return it to its slot.
      </T>
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {specimenIds.map((id) => (
          <Pressable key={id} onPress={() => nav.push('Specimen', { id })} layout={{ width: '47%', gap: 6 }}>
            <SharedElement id={id}>
              <Image image={specimens[id].image} layout={{ width: '100%', aspectRatio: 1 }} style={{ cornerRadius: radius.card }} />
            </SharedElement>
            <T role="footnote" tone="soft">
              {specimens[id].title}
            </T>
          </Pressable>
        ))}
      </View>
    </Screen>
  )
}

export function SpecimenScreen({ route }: { route: { params: MotionRoutes['Specimen'] } }) {
  const specimen = specimens[route.params.id]
  return (
    <Screen>
      <SharedElement id={route.params.id}>
        <Image image={specimen.image} layout={{ width: '100%', aspectRatio: 1 }} style={{ cornerRadius: radius.card }} />
      </SharedElement>
      <View layout={{ gap: space.sm, paddingHorizontal: space.xs }}>
        <T role="title">{specimen.title}</T>
        <T tone="soft">{specimen.note}</T>
      </View>
      <Group>
        <Row title="Transition" value="Zoom" />
        <Row title="Matched by" value={`SharedElement "${route.params.id}"`} />
      </Group>
    </Screen>
  )
}
