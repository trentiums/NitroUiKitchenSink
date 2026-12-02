import { Children, isValidElement, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  GestureRecognizerState,
  LongPressGestureRecognizer,
  ScrollView,
  ScrollViewContent,
  Text,
  TapGestureRecognizer,
  View,
  type ColorValue,
  type TextProps,
  type ViewProps,
  type ViewRef,
} from 'nitro-ui-renderer'
import { motion, spring } from './motion'
import { radius, space, type as typeScale, useTheme, type TypeRole } from './theme'

type LayoutProp = TextProps['layout']
type PressTarget = Parameters<NonNullable<TapGestureRecognizer['onTap']>>[1]

/** Themed text. `role` maps to an iOS text style, `tone` to an ink level. */
export function T({
  role = 'body',
  tone = 'ink',
  color,
  fontWeight: weightOverride,
  ...props
}: Omit<TextProps, 'fontSize'> & {
  role?: TypeRole
  tone?: 'ink' | 'soft' | 'faint' | 'tint' | 'danger' | 'ok' | 'onTint'
}) {
  const theme = useTheme()
  const tones = {
    ink: theme.ink,
    soft: theme.inkSoft,
    faint: theme.inkFaint,
    tint: theme.tint,
    danger: theme.danger,
    ok: theme.ok,
    onTint: theme.tintInk,
  }
  const { fontSize, fontWeight } = typeScale[role]
  return <Text fontSize={fontSize} fontWeight={weightOverride ?? fontWeight} color={color ?? tones[tone]} {...props} />
}

/**
 * A press target. Native NitroUI has no Pressable, so this pairs two recognizers.
 * A short-delay long press scales down while held and fires on Ended. The delay lets a swipe
 * fail it, so an enclosing ScrollView can scroll. A tap covers touches shorter than the delay.
 */
export function Pressable({
  onPress,
  children,
  layout,
  style,
  pressedScale = 0.97,
  disabled = false,
}: {
  onPress?: () => void
  children: ReactNode
  layout?: LayoutProp
  style?: ViewProps['style']
  pressedScale?: number
  disabled?: boolean
}) {
  const latest = useRef(onPress)
  latest.current = onPress
  const gestures = useMemo(() => {
    if (disabled) return []
    const press = new LongPressGestureRecognizer()
    press.minimumPressDuration = 0.12
    press.allowableMovement = 12
    const down = (view: PressTarget) =>
      spring(view, motion.press.duration, motion.press.damping, () => {
        view.setScale(pressedScale, pressedScale, 1)
        view.opacity = 0.86
      })
    const up = (view: PressTarget) =>
      spring(view, motion.release.duration, motion.release.damping, () => {
        view.setScale(1, 1, 1)
        view.opacity = 1
      })
    press.onLongPress = ({ state }, view) => {
      if (state === GestureRecognizerState.Began) {
        down(view)
      } else if (state === GestureRecognizerState.Ended || state === GestureRecognizerState.Cancelled) {
        up(view)
        if (state === GestureRecognizerState.Ended) latest.current?.()
      }
    }
    const tap = new TapGestureRecognizer()
    tap.onTap = (_, view) => {
      down(view)
      setTimeout(() => up(view), motion.press.duration * 1000)
      latest.current?.()
    }
    return [press, tap]
  }, [disabled, pressedScale])

  return (
    <View layout={layout} style={{ ...style, opacity: disabled ? 0.4 : style?.opacity }} gestureRecognizers={gestures}>
      {children}
    </View>
  )
}

/** A page inside a navigation stack: scrolls, paints the ground, pads the bottom. */
export function Screen({ children, gap = space.xl }: { children: ReactNode; gap?: number }) {
  const theme = useTheme()
  return (
    <ScrollView layout={{ flex: 1 }} style={{ background: theme.ground }}>
      <ScrollViewContent layout={{ paddingTop: space.lg, paddingBottom: 48, paddingHorizontal: space.lg, gap }}>
        {children}
      </ScrollViewContent>
    </ScrollView>
  )
}

/** The specimen: a dark stage where the live component sits. The app's signature surface. */
export function Stage({
  children,
  height = 220,
  caption,
  layout,
}: {
  children: ReactNode
  height?: number
  caption?: string
  layout?: LayoutProp
}) {
  const theme = useTheme()
  return (
    <View layout={{ gap: space.sm }}>
      <View
        layout={{ height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...layout }}
        style={{ background: theme.stage, cornerRadius: radius.card, cornerCurve: 'continuous' }}
      >
        {children}
      </View>
      {caption ? (
        <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.xs }}>
          {caption}
        </T>
      ) : null}
    </View>
  )
}

/** iOS grouped-inset section: a sentence-case header, rows on a surface, an optional footer. */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const theme = useTheme()
  const rows = Children.toArray(children).filter(isValidElement)
  return (
    <View layout={{ gap: 6 }}>
      {title ? (
        <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.lg }}>
          {title}
        </T>
      ) : null}
      <View layout={{ overflow: 'hidden' }} style={{ background: theme.surface, cornerRadius: radius.card, cornerCurve: 'continuous' }}>
        {rows.map((row, index) => (
          <View key={row.key ?? index}>
            {index > 0 ? (
              <View layout={{ height: 1, marginLeft: space.lg }} style={{ background: theme.separator }} />
            ) : null}
            {row}
          </View>
        ))}
      </View>
      {footer ? (
        <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.lg }}>
          {footer}
        </T>
      ) : null}
    </View>
  )
}

/** A chevron drawn from two hairline bars (no glyphs standing in for icons). */
export function Chevron({ color }: { color?: ColorValue }) {
  const theme = useTheme()
  const ink = color ?? theme.inkFaint
  return (
    <View layout={{ width: 10, height: 14 }}>
      <View
        layout={{ position: 'absolute', width: 8, height: 2, top: 3, left: 1 }}
        style={{ background: ink, rotate: 45, cornerRadius: 1 }}
      />
      <View
        layout={{ position: 'absolute', width: 8, height: 2, top: 8, left: 1 }}
        style={{ background: ink, rotate: -45, cornerRadius: 1 }}
      />
    </View>
  )
}

export function Row({
  title,
  detail,
  value,
  onPress,
  accessory,
  destructive,
}: {
  title: string
  detail?: string
  value?: string
  onPress?: () => void
  accessory?: ReactNode
  destructive?: boolean
}) {
  const body = (
    <View layout={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: space.lg, paddingVertical: 11, gap: space.md }}>
      <View layout={{ flex: 1, gap: 2 }}>
        <T tone={destructive ? 'danger' : 'ink'}>{title}</T>
        {detail ? (
          <T role="footnote" tone="soft">
            {detail}
          </T>
        ) : null}
      </View>
      {value ? <T tone="soft">{value}</T> : null}
      {accessory}
      {onPress && !accessory ? <Chevron /> : null}
    </View>
  )
  return onPress ? (
    <Pressable onPress={onPress} pressedScale={0.985}>
      {body}
    </Pressable>
  ) : (
    body
  )
}

export function Button({
  label,
  onPress,
  kind = 'filled',
  layout,
}: {
  label: string
  onPress: () => void
  kind?: 'filled' | 'tinted' | 'plain'
  layout?: LayoutProp
}) {
  const theme = useTheme()
  const background = kind === 'filled' ? theme.tint : kind === 'tinted' ? theme.tintWash : undefined
  return (
    <Pressable
      onPress={onPress}
      layout={{ minHeight: 48, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', ...layout }}
      style={{ background, cornerRadius: radius.control, cornerCurve: 'continuous' }}
    >
      <T role="headline" tone={kind === 'filled' ? 'onTint' : 'tint'}>
        {label}
      </T>
    </Pressable>
  )
}

/**
 * Stand-in for UISwitch (NitroUI 0.2.1 ships no Switch). 51×31 like the system control;
 * the thumb springs across and the track crossfades its color.
 */
export function Toggle({ value, onChange }: { value: boolean; onChange: (next: boolean) => void }) {
  const theme = useTheme()
  const track = useRef<ViewRef>(null)
  const thumb = useRef<ViewRef>(null)
  const latest = useRef({ value, onChange })
  latest.current = { value, onChange }
  const tap = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => {
      const next = !latest.current.value
      if (thumb.current) {
        const view = thumb.current
        spring(view, motion.state.duration + 0.06, 0.78, () => view.setTranslation(next ? 20 : 0, 0, 0))
      }
      latest.current.onChange(next)
    }
    return [recognizer]
  }, [])
  return (
    <View
      ref={track}
      gestureRecognizers={tap}
      layout={{ width: 51, height: 31, padding: 2 }}
      style={{ background: value ? theme.tint : theme.sunken, cornerRadius: 15.5 }}
    >
      <View
        ref={thumb}
        layout={{ width: 27, height: 27 }}
        style={{
          background: 0xffffffff,
          cornerRadius: 13.5,
          translateX: value ? 20 : 0,
          boxShadow: [{ offsetX: 0, offsetY: 2, blurRadius: 6, color: 0x00000033 }],
        }}
      />
    </View>
  )
}

/**
 * Stand-in for UISegmentedControl. Equal segments; the selection plate slides with a
 * critically damped spring so it never overshoots into a neighbour.
 */
export function Segmented<K extends string>({
  options,
  value,
  onChange,
  width = 300,
}: {
  options: readonly { key: K; label: string }[]
  value: K
  onChange: (next: K) => void
  width?: number
}) {
  const theme = useTheme()
  const plate = useRef<ViewRef>(null)
  const segment = (width - 4) / options.length
  const index = Math.max(0, options.findIndex((option) => option.key === value))
  const [initial] = useState(index)
  return (
    <View layout={{ width, height: 36, padding: 2, flexDirection: 'row' }} style={{ background: theme.sunken, cornerRadius: 9 }}>
      <View
        ref={plate}
        layout={{ position: 'absolute', top: 2, left: 2, width: segment, height: 32 }}
        style={{
          background: theme.surface,
          cornerRadius: 7,
          translateX: initial * segment,
          boxShadow: [{ offsetX: 0, offsetY: 1, blurRadius: 4, color: 0x0000001f }],
        }}
      />
      {options.map((option, i) => (
        <SegmentButton
          key={option.key}
          label={option.label}
          selected={i === index}
          width={segment}
          onPress={() => {
            const view = plate.current
            if (view) spring(view, motion.state.duration + 0.08, 1, () => view.setTranslation(i * segment, 0, 0))
            onChange(option.key)
          }}
        />
      ))}
    </View>
  )
}

function SegmentButton({ label, selected, width, onPress }: { label: string; selected: boolean; width: number; onPress: () => void }) {
  const latest = useRef(onPress)
  latest.current = onPress
  const tap = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => latest.current()
    return [recognizer]
  }, [])
  return (
    <View gestureRecognizers={tap} layout={{ width, height: 32, alignItems: 'center', justifyContent: 'center' }}>
      <T role="footnote" fontWeight={selected ? 'semibold' : 'medium'} tone={selected ? 'ink' : 'soft'} numberOfLines={1}>
        {label}
      </T>
    </View>
  )
}

/** A compact code/API line. Monospace is earned here: it is literal code. */
export function Code({ children }: { children: string }) {
  const theme = useTheme()
  return (
    <View layout={{ paddingHorizontal: space.md, paddingVertical: space.sm }} style={{ background: theme.sunken, cornerRadius: 8 }}>
      <T role="footnote" tone="soft">
        {children}
      </T>
    </View>
  )
}
