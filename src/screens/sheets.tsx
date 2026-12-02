import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Platform } from 'nitro-ui-core'
import { createBottomTabNavigator, createStackNavigator } from 'nitro-ui-navigation'
import {
  AnimationCurve,
  GestureRecognizerState,
  Image,
  PanGestureRecognizer,
  ScrollView,
  ScrollViewContent,
  TapGestureRecognizer,
  View,
  useSafeAreaInsets,
  type ViewRef,
} from 'nitro-ui-renderer'
import exploreIcon from '../assets/icons/explore.svg'
import homeIcon from '../assets/icons/home.svg'
import { clamp, flickDuration, motion, rubberband, spring, timing } from '../motion'
import { useStack, type SheetRoutes } from '../routes'
import { specimenIds, specimens } from '../specimens'
import { radius, space, useTheme } from '../theme'
import { Button, Group, Row, Screen, Segmented, T } from '../ui'

export function SheetsScreen() {
  const nav = useStack<SheetRoutes>()
  return (
    <Screen>
      <T role="subhead" tone="soft" layout={{ paddingHorizontal: space.xs }}>
        Native sheets are UIKit page sheets presented by the stack (presentation: 'modal'). The last one is drawn in React instead, for a sheet that lives inside a screen.
      </T>
      <Group title="Native sheets" footer="Swipe down to dismiss any of them.">
        <Row title="Peek" detail="One detent at 30%, grabber" onPress={() => nav.push('Peek')} />
        <Row title="Detents" detail="30% · 60% · full, opens at 60%" onPress={() => nav.push('Detents')} />
      </Group>
      <Group title="Nested navigation" footer="NitroUI 0.2.1 has no drawer navigator, so nesting is shown with stacks and tabs inside sheets.">
        <Row title="Stack in a sheet" detail="Push screens inside the sheet" onPress={() => nav.push('SheetStack')} />
        <Row title="Tabs in a sheet" detail="Tab bar → stack → push, inside a sheet" onPress={() => nav.push('SheetTabs')} />
      </Group>
      <Group title="Drawn in React">
        <Row title="In-place bottom sheet" detail="Pan to snap: peek, half, full" onPress={() => nav.push('InPlaceSheet')} />
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Native sheets */

export function PeekSheet() {
  const nav = useStack<SheetRoutes>()
  return (
    <SheetBody>
      <T role="title2">Low tide at 14:12</T>
      <T tone="soft">A peek sheet holds one glanceable fact and one action.</T>
      <Button label="Done" onPress={() => nav.goBack()} layout={{ marginTop: space.sm }} />
    </SheetBody>
  )
}

export function DetentsSheet() {
  const nav = useStack<SheetRoutes>()
  return (
    <SheetBody>
      <T role="title2">Three resting heights</T>
      <T tone="soft">Drag the grabber between 30%, 60% and full. Content below scrolls at full height.</T>
      <Group>
        {specimenIds.map((id) => (
          <Row key={id} title={specimens[id].title} detail={specimens[id].note} />
        ))}
      </Group>
      <Button label="Close" kind="tinted" onPress={() => nav.goBack()} />
    </SheetBody>
  )
}

function SheetBody({ children }: { children: React.ReactNode }) {
  const theme = useTheme()
  return (
    <ScrollView layout={{ flex: 1 }} style={{ background: theme.ground }}>
      <ScrollViewContent layout={{ padding: space.xl, paddingTop: 28, gap: space.md }}>{children}</ScrollViewContent>
    </ScrollView>
  )
}

/* ---------------------------------------------------------------- Stack in a sheet */

type InnerRoutes = { Field: undefined; Plot: { n: number } }
const Inner = createStackNavigator<InnerRoutes>()

function FieldScreen() {
  const nav = useStack<InnerRoutes>()
  return (
    <Screen>
      <T tone="soft">This stack lives inside the sheet. Its navigation bar and back gesture are native.</T>
      <Group title="Plots">
        {[1, 2, 3].map((n) => (
          <Row key={n} title={`Plot ${n}`} detail="Push inside the sheet" onPress={() => nav.push('Plot', { n })} />
        ))}
      </Group>
    </Screen>
  )
}

function PlotScreen({ route }: { route: { params: InnerRoutes['Plot'] } }) {
  const nav = useStack<InnerRoutes>()
  return (
    <Screen>
      <T role="title2">{`Plot ${route.params.n}`}</T>
      <T tone="soft">{`Depth ${route.params.n} of the nested stack.`}</T>
      <Button label="Push deeper" onPress={() => nav.push('Plot', { n: route.params.n + 1 })} />
      <Button label="Back to top" kind="tinted" onPress={() => nav.popToTop()} />
    </Screen>
  )
}

export function SheetStack() {
  return (
    <Inner.Navigator initialRouteName="Field">
      <Inner.Screen name="Field" component={FieldScreen} options={{ title: 'Field survey' }} />
      <Inner.Screen name="Plot" component={PlotScreen} options={({ route }) => ({ title: `Plot ${route.params.n}` })} />
    </Inner.Navigator>
  )
}

/* ---------------------------------------------------------------- Tabs in a sheet */

type TabRoutes = { Today: undefined; Archive: undefined }
const SheetTab = createBottomTabNavigator<TabRoutes>()
type DayRoutes = { Day: undefined; Entry: { title: string } }
const DayStack = createStackNavigator<DayRoutes>()

function DayScreen() {
  const nav = useStack<DayRoutes>()
  return (
    <Screen>
      <T tone="soft">Sheet → tabs → stack. Each tab keeps its own history.</T>
      <Group>
        {specimenIds.map((id) => (
          <Row key={id} title={specimens[id].title} onPress={() => nav.push('Entry', { title: specimens[id].title })} />
        ))}
      </Group>
    </Screen>
  )
}

function EntryScreen({ route }: { route: { params: DayRoutes['Entry'] } }) {
  return (
    <Screen>
      <T role="title2">{route.params.title}</T>
      <T tone="soft">Switch tabs and come back: this screen is still here.</T>
    </Screen>
  )
}

function TodayTab() {
  return (
    <DayStack.Navigator initialRouteName="Day">
      <DayStack.Screen name="Day" component={DayScreen} options={{ title: 'Today' }} />
      <DayStack.Screen name="Entry" component={EntryScreen} options={({ route }) => ({ title: route.params.title })} />
    </DayStack.Navigator>
  )
}

function ArchiveTab() {
  const [range, setRange] = useState<'week' | 'month' | 'year'>('week')
  const insets = useSafeAreaInsets()
  return (
    <View layout={{ flex: 1, paddingTop: insets.top }}>
      <Screen>
        <T role="title2">Archive</T>
        <View layout={{ alignItems: 'center' }}>
          <Segmented
            value={range}
            onChange={setRange}
            options={[
              { key: 'week', label: 'Week' },
              { key: 'month', label: 'Month' },
              { key: 'year', label: 'Year' },
            ]}
          />
        </View>
        <Group>
          <Row title="Entries" value={range === 'week' ? '12' : range === 'month' ? '48' : '511'} />
          <Row title="Species" value={range === 'week' ? '9' : range === 'month' ? '23' : '104'} />
        </Group>
      </Screen>
    </View>
  )
}

export function SheetTabs() {
  return (
    <SheetTab.Navigator>
      <SheetTab.Screen
        name="Today"
        component={TodayTab}
        options={{ tabBarIcon: Platform.select({ ios: { sfSymbol: 'sun.max' }, android: homeIcon }) }}
      />
      <SheetTab.Screen
        name="Archive"
        component={ArchiveTab}
        options={{ tabBarIcon: Platform.select({ ios: { sfSymbol: 'archivebox' }, android: exploreIcon }), tabBarBadge: 3 }}
      />
    </SheetTab.Navigator>
  )
}

/* ---------------------------------------------------------------- In-place sheet */

type Snap = 'peek' | 'half' | 'full'
const PEEK = 132
const TOP_GAP = 12

function offsetsFor(h: number): Record<Snap, number> {
  const { top, bottom } = sheetInsets
  const sh = h - TOP_GAP - top
  return { peek: sh - PEEK - bottom, half: sh - (h - top - bottom) * 0.5 - bottom, full: 0 }
}
const sheetInsets = { top: 0, bottom: 0 }

export function InPlaceSheetScreen() {
  const theme = useTheme()
  const container = useRef<ViewRef>(null)
  const sheet = useRef<ViewRef>(null)
  const scrim = useRef<ViewRef>(null)
  const [height, setHeight] = useState(640)
  const [snap, setSnap] = useState<Snap>('peek')
  const insets = useSafeAreaInsets()
  const geometry = useRef({ height: 640, offset: 0, snap: 'peek' as Snap })

  // The screen extends under the navigation bar and tab bar; snaps live between them.
  geometry.current.height = height
  sheetInsets.top = insets.top
  sheetInsets.bottom = insets.bottom
  const sheetHeight = height - TOP_GAP - insets.top
  const offsets = offsetsFor(height)

  useLayoutEffect(() => {
    const frame = container.current?.getFrame()
    if (frame && frame.height > 200 && Math.abs(frame.height - height) > 1) setHeight(frame.height)
  })


  const moveTo = (target: Snap, velocity = 0) => {
    const view = sheet.current
    const shade = scrim.current
    if (!view) return
    const o = offsetsFor(geometry.current.height)
    geometry.current.offset = o[target]
    geometry.current.snap = target
    spring(view, flickDuration(motion.arrive.duration, velocity), 0.9, () => view.setTranslation(0, o[target], 0))
    if (shade) {
      const progress = 1 - o[target] / o.peek
      timing(shade, 0.3, () => (shade.opacity = 0.45 * progress), AnimationCurve.EaseOut)
      shade.isUserInteractionEnabled = target !== 'peek'
    }
    setSnap(target)
  }
  const moveRef = useRef(moveTo)
  moveRef.current = moveTo

  const pan = useMemo(() => {
    const recognizer = new PanGestureRecognizer()
    let start = 0
    recognizer.onPan = (r, handle) => {
      const view = sheet.current
      const shade = scrim.current
      if (!view) return
      const o = offsetsFor(geometry.current.height)
      if (r.state === GestureRecognizerState.Began) start = geometry.current.offset
      const { y } = r.translation(handle)
      if (r.state === GestureRecognizerState.Changed) {
        let next = start + y
        if (next < 0) next = rubberband(next, geometry.current.height)
        if (next > o.peek) next = o.peek + rubberband(next - o.peek, 200)
        view.setTranslation(0, next, 0)
        if (shade) shade.opacity = 0.45 * clamp(1 - next / o.peek, 0, 1)
      } else if (r.state === GestureRecognizerState.Ended || r.state === GestureRecognizerState.Cancelled) {
        const vy = r.velocity(handle).y
        // Project where a flick would carry the sheet, then pick the nearest snap.
        const projected = start + y + vy * 0.18
        const order: Snap[] = ['full', 'half', 'peek']
        const target = order.reduce((best, s) => (Math.abs(o[s] - projected) < Math.abs(o[best] - projected) ? s : best), 'peek' as Snap)
        moveRef.current(target, vy)
      }
    }
    return [recognizer]
  }, [])

  const tapScrim = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = () => moveRef.current('peek')
    return [tap]
  }, [])
  const tapHandle = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = () => moveRef.current(geometry.current.snap === 'peek' ? 'half' : 'peek')
    return [tap]
  }, [])

  return (
    <View ref={container} layout={{ flex: 1 }} style={{ background: theme.ground }}>
      <Screen>
        <T role="title2">Survey map</T>
        <T tone="soft">The sheet below is plain NitroUI views. Drag its handle, flick it, or tap it. Snaps project the release velocity before choosing a resting height.</T>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {specimenIds.map((id) => (
            <Image key={id} image={specimens[id].image} layout={{ width: '47%', aspectRatio: 1 }} style={{ cornerRadius: radius.card }} />
          ))}
        </View>
        <View layout={{ height: PEEK + 24 }} />
      </Screen>

      <View
        ref={scrim}
        gestureRecognizers={tapScrim}
        isUserInteractionEnabled={false}
        layout={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        style={{ background: 0x000000ff, opacity: 0 }}
      />

      <View
        ref={sheet}
        layout={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: sheetHeight, overflow: 'hidden' }}
        style={{
          background: theme.surface,
          cornerRadius: 22,
          cornerCurve: 'continuous',
          maskedCorners: ['topLeft', 'topRight'],
          translateY: offsets[geometry.current.snap],
          boxShadow: [{ offsetX: 0, offsetY: -4, blurRadius: 24, color: 0x00000033 }],
        }}
      >
        <View gestureRecognizers={[...pan, ...tapHandle]} layout={{ paddingTop: 8, paddingBottom: space.md, paddingHorizontal: space.xl, gap: space.md }}>
          <View layout={{ width: 36, height: 5, alignSelf: 'center' }} style={{ background: theme.separator, cornerRadius: 2.5 }} />
          <View layout={{ flexDirection: 'row', alignItems: 'center' }}>
            <View layout={{ flex: 1, gap: 2 }}>
              <T role="headline">4 plates nearby</T>
              <T role="footnote" tone="soft">{`Resting at ${snap}`}</T>
            </View>
            <Button label={snap === 'full' ? 'Collapse' : 'Expand'} kind="tinted" layout={{ minHeight: 36, paddingHorizontal: 14 }} onPress={() => moveRef.current(snap === 'full' ? 'peek' : 'full')} />
          </View>
        </View>
        <ScrollView layout={{ flex: 1 }}>
          <ScrollViewContent layout={{ paddingHorizontal: space.lg, paddingBottom: insets.bottom + 24, gap: space.md }}>
            {[...specimenIds, ...specimenIds].map((id, i) => (
              <View key={`${id}-${i}`} layout={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                <Image image={specimens[id].image} layout={{ width: 56, height: 56 }} style={{ cornerRadius: 10 }} />
                <View layout={{ flex: 1, gap: 2 }}>
                  <T>{specimens[id].title}</T>
                  <T role="footnote" tone="soft" numberOfLines={1}>
                    {`${(i + 1) * 140} m · ${specimens[id].note}`}
                  </T>
                </View>
              </View>
            ))}
          </ScrollViewContent>
        </ScrollView>
      </View>
    </View>
  )
}
