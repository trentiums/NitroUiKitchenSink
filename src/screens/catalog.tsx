import { useMemo, useRef, useState } from 'react'
import { isLiquidGlassSupported, LiquidGlassContainerView, LiquidGlassView } from 'nitro-ui-glass'
import {
  Appearance,
  GestureRecognizerState,
  Image,
  Keyboard,
  LongPressGestureRecognizer,
  MaskedView,
  PanGestureRecognizer,
  ScrollView,
  ScrollViewContent,
  TapGestureRecognizer,
  TextInput,
  View,
  createListDataSource,
  List,
  useColorScheme,
  useKeyboardInset,
  useSafeAreaInsets,
  type ListRenderers,
  type ViewRef,
} from 'nitro-ui-renderer'
import { motion, spring, timing } from '../motion'
import { useStack, type CatalogRoutes } from '../routes'
import { specimenIds, specimens } from '../specimens'
import { radius, space, type, useTheme, type TypeRole } from '../theme'
import { Button, Code, Group, Row, Screen, Segmented, Stage, T, Toggle } from '../ui'

export function CatalogScreen() {
  const nav = useStack<CatalogRoutes>()
  return (
    <Screen>
      <T role="subhead" tone="soft" layout={{ paddingHorizontal: space.xs }}>
        Every view here is a real UIKit view, rendered synchronously from React. Each page leads with a live specimen.
      </T>
      <Group title="Foundations">
        <Row title="Typography" detail="Text styles, weights, truncation" onPress={() => nav.push('Typography')} />
        <Row title="Appearance" detail="Light, dark, and the app palette" onPress={() => nav.push('Appearance')} />
      </Group>
      <Group title="Components">
        <Row title="Text input" detail="Single line, multiline, keyboard inset" onPress={() => nav.push('Input')} />
        <Row title="Image" detail="Bundled SVG, resize modes, tint" onPress={() => nav.push('Images')} />
        <Row title="ScrollView" detail="Horizontal shelf, nested scrolling" onPress={() => nav.push('Scroll')} />
        <Row title="List" detail="Recycled cells, animated edits, refresh" onPress={() => nav.push('Lists')} />
        <Row title="Paint" detail="Gradients, masks, shadows, corners" onPress={() => nav.push('Paint')} />
        <Row title="Liquid Glass" detail={isLiquidGlassSupported ? 'iOS 26 material' : 'Falls back to a plain view'} onPress={() => nav.push('Glass')} />
      </Group>
      <Group title="Interaction">
        <Row title="Gestures" detail="Tap, double tap, long press, pan" onPress={() => nav.push('Gestures')} />
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Typography */

const roles: { role: TypeRole; label: string }[] = [
  { role: 'largeTitle', label: 'Large Title' },
  { role: 'title', label: 'Title' },
  { role: 'title2', label: 'Title 2' },
  { role: 'headline', label: 'Headline' },
  { role: 'body', label: 'Body' },
  { role: 'callout', label: 'Callout' },
  { role: 'subhead', label: 'Subhead' },
  { role: 'footnote', label: 'Footnote' },
  { role: 'caption', label: 'Caption' },
]

export function TypographyScreen() {
  const theme = useTheme()
  const [lines, setLines] = useState<'1' | '2' | 'all'>('2')
  const long =
    'Field guides earn trust through restraint: one voice, a strict scale, and labels that say exactly what they mean, even when the text runs longer than the space set aside for it.'
  return (
    <Screen>
      <Stage height={180} caption="San Francisco at 34 pt bold, tracked by the system.">
        <T role="largeTitle" color={0xf4f1eaff}>
          Specimen 34
        </T>
        <T role="subhead" color={0xbdb6a8ff} layout={{ marginTop: 6 }}>
          Body stays at 17 pt; nothing goes below 11.
        </T>
      </Stage>
      <Group title="Text styles">
        {roles.map(({ role, label }) => (
          <View key={role} layout={{ flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: space.lg, paddingVertical: 10, gap: space.md }}>
            <T role={role} layout={{ flex: 1 }} numberOfLines={1}>
              {label}
            </T>
            <T role="caption" tone="faint">{`${type[role].fontSize} pt · ${type[role].fontWeight}`}</T>
          </View>
        ))}
      </Group>
      <Group title="Line limit" footer="numberOfLines with ellipsizeMode='tail'.">
        <View layout={{ padding: space.lg, gap: space.md, alignItems: 'center' }}>
          <Segmented
            width={280}
            value={lines}
            onChange={setLines}
            options={[
              { key: '1', label: 'One line' },
              { key: '2', label: 'Two lines' },
              { key: 'all', label: 'All' },
            ]}
          />
          <T numberOfLines={lines === 'all' ? 0 : Number(lines)} ellipsizeMode="tail" layout={{ alignSelf: 'stretch' }}>
            {long}
          </T>
        </View>
      </Group>
      <Group title="Weights">
        <View layout={{ flexDirection: 'row', justifyContent: 'space-between', padding: space.lg }}>
          {(['regular', 'medium', 'semibold', 'bold'] as const).map((weight) => (
            <View key={weight} layout={{ alignItems: 'center', gap: 4 }}>
              <T role="title2" fontWeight={weight}>
                Aa
              </T>
              <T role="caption" tone="soft">
                {weight}
              </T>
            </View>
          ))}
        </View>
      </Group>
      <T role="footnote" tone="faint" layout={{ paddingHorizontal: space.xs }} color={theme.inkFaint}>
        NitroUI 0.2.1 has no Dynamic Type hook, so sizes here are fixed at the default content size.
      </T>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Appearance */

export function AppearanceScreen() {
  const theme = useTheme()
  const scheme = useColorScheme()
  const [mode, setMode] = useState<'auto' | 'light' | 'dark'>('auto')
  const swatches: { name: string; color: number }[] = [
    { name: 'ground', color: theme.ground },
    { name: 'surface', color: theme.surface },
    { name: 'sunken', color: theme.sunken },
    { name: 'stage', color: theme.stage },
    { name: 'ink', color: theme.ink },
    { name: 'ink soft', color: theme.inkSoft },
    { name: 'tint', color: theme.tint },
    { name: 'tint wash', color: theme.tintWash },
  ]
  return (
    <Screen>
      <Stage height={160} caption={`useColorScheme() reports "${scheme}".`}>
        <View layout={{ flexDirection: 'row', gap: 10 }}>
          {[theme.ground, theme.surface, theme.tint, theme.ink].map((color, i) => (
            <View key={i} layout={{ width: 44, height: 88 }} style={{ background: color, cornerRadius: 22 }} />
          ))}
        </View>
      </Stage>
      <Group title="Override" footer="Appearance.setColorScheme forces the whole app; Auto follows the system again.">
        <View layout={{ padding: space.lg, alignItems: 'center' }}>
          <Segmented
            value={mode}
            onChange={(next) => {
              setMode(next)
              Appearance.setColorScheme(next)
            }}
            options={[
              { key: 'auto', label: 'Auto' },
              { key: 'light', label: 'Light' },
              { key: 'dark', label: 'Dark' },
            ]}
          />
        </View>
      </Group>
      <Group title="Palette">
        {swatches.map((swatch) => (
          <Row
            key={swatch.name}
            title={swatch.name}
            value={`#${(swatch.color >>> 8).toString(16).padStart(6, '0').toUpperCase()}`}
            accessory={
              <View
                layout={{ width: 28, height: 28, borderWidth: 1 }}
                style={{ background: swatch.color, borderColor: theme.separator, cornerRadius: 8 }}
              />
            }
          />
        ))}
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Input */

export function InputScreen() {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const keyboard = useKeyboardInset()
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [caps, setCaps] = useState(false)
  const capsRef = useRef(caps)
  capsRef.current = caps
  const field = {
    layout: { paddingHorizontal: space.md, paddingVertical: space.md, minHeight: 44 },
    style: { background: theme.sunken, cornerRadius: radius.control },
  }
  const words = note.split(/\s+/).filter(Boolean).length
  // NitroUI 0.2.1 has no scrollTo and no focus events, so the screen avoids the keyboard by
  // layout instead: the scroll viewport ends at the composer, and the composer's bottom
  // padding grows by useKeyboardInset(), lifting it (and shrinking the viewport) as the keyboard rises.
  return (
    <View layout={{ flex: 1 }} style={{ background: theme.ground }}>
      <ScrollView layout={{ flex: 1 }}>
        <ScrollViewContent layout={{ padding: space.lg, gap: space.xl, paddingBottom: space.xl }}>
          <Stage height={150} caption="onTextChanged mirrors the native field into React state on every edit.">
            <T role="title2" color={0xf4f1eaff} numberOfLines={1} layout={{ paddingHorizontal: space.xl }}>
              {name.length > 0 ? `Hello, ${name}` : 'Type your name below'}
            </T>
            <T role="footnote" color={0xbdb6a8ff} layout={{ marginTop: 6 }}>
              {`${name.length} characters`}
            </T>
          </Stage>
          <Group title="Single line">
            <View layout={{ padding: space.lg, gap: space.md }}>
              <TextInput placeholder="Name" {...field} onTextChanged={(change) => setName(change.text)} />
              <View layout={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <T layout={{ flex: 1 }}>Force capitals</T>
                <Toggle value={caps} onChange={setCaps} />
              </View>
              <T role="footnote" tone="soft">
                With the toggle on, onBeforeTextChange rewrites every proposed edit before it lands.
              </T>
              <TextInput
                placeholder="Call sign"
                {...field}
                onBeforeTextChange={(edit) => (capsRef.current ? edit.proposedText.toUpperCase() : edit.proposedText)}
              />
            </View>
          </Group>
          <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.xs }}>
            {`The composer below is docked outside the ScrollView. useKeyboardInset() is ${Math.round(keyboard)} pt right now.`}
          </T>
        </ScrollViewContent>
      </ScrollView>
      <View layout={{ height: 1 }} style={{ background: theme.separator }} />
      <View
        layout={{ paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: insets.bottom + keyboard + space.md, gap: space.sm }}
        style={{ background: theme.surface }}
      >
        <TextInput
          multiline
          placeholder="Field notes…"
          layout={{ ...field.layout, minHeight: 88, maxHeight: 160 }}
          style={field.style}
          onTextChanged={(change) => setNote(change.text)}
        />
        <View layout={{ flexDirection: 'row', alignItems: 'center' }}>
          <T role="footnote" tone="soft" layout={{ flex: 1 }}>{`${words} ${words === 1 ? 'word' : 'words'}`}</T>
          <Button label="Done" kind="plain" layout={{ minHeight: 36, paddingHorizontal: space.md }} onPress={() => Keyboard.dismiss({ animated: true })} />
        </View>
      </View>
    </View>
  )
}

/* ---------------------------------------------------------------- Images */

export function ImagesScreen() {
  const theme = useTheme()
  const [mode, setMode] = useState<'cover' | 'contain' | 'center' | 'stretch'>('cover')
  return (
    <Screen>
      <Stage height={220} caption={`resizeMode="${mode}" in a 300 × 150 frame.`}>
        <View layout={{ width: 300, height: 150, overflow: 'hidden', borderWidth: 1 }} style={{ borderColor: 0xffffff40, cornerRadius: 10 }}>
          <Image image={specimens.dunes.image} resizeMode={mode} layout={{ flex: 1 }} />
        </View>
      </Stage>
      <View layout={{ alignItems: 'center' }}>
        <Segmented
          width={320}
          value={mode}
          onChange={setMode}
          options={[
            { key: 'cover', label: 'Cover' },
            { key: 'contain', label: 'Contain' },
            { key: 'center', label: 'Center' },
            { key: 'stretch', label: 'Stretch' },
          ]}
        />
      </View>
      <Group title="Tint and drop shadow" footer="style.tintColor paints every opaque pixel; style.filter adds a dropShadow.">
        <View layout={{ flexDirection: 'row', justifyContent: 'space-around', padding: space.lg }}>
          <Image image={specimens.grid.image} layout={{ width: 64, height: 64 }} style={{ cornerRadius: 12 }} />
          <Image image={specimens.grid.image} layout={{ width: 64, height: 64 }} style={{ tintColor: theme.tint }} />
          <Image
            image={specimens.orbit.image}
            layout={{ width: 64, height: 64 }}
            style={{ cornerRadius: 32, filter: [{ dropShadow: { offsetX: 0, offsetY: 6, standardDeviation: 6, color: 0x00000055 } }] }}
          />
        </View>
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Scroll */

export function ScrollScreen() {
  const theme = useTheme()
  return (
    <Screen>
      <Group title="Horizontal shelf" footer="ScrollView only scrolls vertically in 0.2.1, so the shelf is a horizontal List with recycled cells.">
        <Shelf />
      </Group>
      <Group title="Bounded viewport" footer="A 200 pt viewport with its own vertical scroll, nested inside the page. Drag inside the tinted box.">
        <ScrollView layout={{ height: 200, flex: 0 }} style={{ background: theme.sunken }}>
          <ScrollViewContent layout={{ padding: space.lg, gap: space.sm }}>
            {Array.from({ length: 16 }, (_, i) => (
              <T key={i} tone={i % 4 === 0 ? 'ink' : 'soft'}>{`Entry ${i + 1}: observed at ${6 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`}</T>
            ))}
          </ScrollViewContent>
        </ScrollView>
      </Group>
    </Screen>
  )
}

type ShelfRows = { plate: { id: (typeof specimenIds)[number]; n: number } }

const shelfRenderers: ListRenderers<ShelfRows> = {
  plate: ({ item }) => (
    <View layout={{ width: 132, paddingLeft: space.lg, gap: 6 }}>
      <Image image={specimens[item.data.id].image} recyclingKey={item.key} layout={{ width: 116, height: 116 }} style={{ cornerRadius: 12 }} />
      <T role="footnote" tone="soft">{`${specimens[item.data.id].title} ${item.data.n}`}</T>
    </View>
  ),
}

function createShelf() {
  const source = createListDataSource<ShelfRows>({
    isContentEqualByType: { plate: (a, b) => a.data.id === b.data.id && a.data.n === b.data.n },
  })
  source.replaceData(
    Array.from({ length: 12 }, (_, i) => ({ type: 'plate' as const, key: `p${i}`, width: 132, data: { id: specimenIds[i % specimenIds.length], n: Math.floor(i / specimenIds.length) + 1 } })),
  )
  return source
}

function Shelf() {
  const [shelf] = useState(createShelf)
  return (
    <List
      horizontal
      dataSource={shelf}
      renderers={shelfRenderers}
      estimatedItemSize={132}
      showsHorizontalScrollIndicator={false}
      contentPadding={{ right: space.lg }}
      layout={{ height: 160, flex: 0 }}
      style={{ background: 0x00000000 }}
    />
  )
}

/* ---------------------------------------------------------------- List */

type ListRows = {
  header: string
  entry: { title: string; time: string; starred: boolean }
}

let entrySeed = 0
const sampleTitles = ['Heron at the weir', 'First frost', 'Fox tracks', 'Low tide', 'Swifts return', 'Moth trap', 'Lichen bloom', 'Owl pellet']

function makeEntry(): { type: 'entry'; key: string; data: ListRows['entry'] } {
  entrySeed += 1
  const title = sampleTitles[entrySeed % sampleTitles.length]
  return {
    type: 'entry',
    key: `e${entrySeed}`,
    data: { title, time: `${5 + (entrySeed % 14)}:${entrySeed % 2 ? '15' : '45'}`, starred: entrySeed % 5 === 0 },
  }
}

function createJournal() {
  const source = createListDataSource<ListRows>({
    isContentEqualByType: {
      header: (a, b) => a.data === b.data,
      entry: (a, b) => a.data.title === b.data.title && a.data.starred === b.data.starred && a.data.time === b.data.time,
    },
  })
  source.replaceData([
    { type: 'header', key: 'today', data: 'Today' },
    ...Array.from({ length: 24 }, makeEntry),
  ])
  return source
}

export function ListsScreen() {
  const theme = useTheme()
  const [journal] = useState(createJournal)
  const [refreshing, setRefreshing] = useState(false)
  const [count, setCount] = useState(journal.itemCount)
  const insets = useSafeAreaInsets()

  const renderers: ListRenderers<ListRows> = useMemo(
    () => ({
      header: ({ item }) => (
        <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.lg + space.lg, paddingTop: space.lg, paddingBottom: 6 }}>
          {item.data}
        </T>
      ),
      entry: ({ item, index }) => (
        <EntryRow
          title={item.data.title}
          time={item.data.time}
          starred={item.data.starred}
          onToggle={() => {
            const current = journal.getItem(index)
            if (current.type === 'entry') journal.updateItem(index, { ...current, data: { ...current.data, starred: !current.data.starred } })
          }}
        />
      ),
    }),
    [journal],
  )

  const sync = () => setCount(journal.itemCount)
  return (
    <View layout={{ flex: 1 }} style={{ background: theme.ground }}>
      <View layout={{ flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, paddingTop: insets.top + space.md, paddingBottom: space.sm }}>
        <Button label="Insert" kind="tinted" layout={{ flex: 1, minHeight: 44 }} onPress={() => { journal.insertItem(1, makeEntry()); sync() }} />
        <Button
          label="Move"
          kind="tinted"
          layout={{ flex: 1, minHeight: 44 }}
          onPress={() => { if (journal.itemCount > 3) journal.moveItem(1, Math.min(4, journal.itemCount - 1)) }}
        />
        <Button label="Remove" kind="tinted" layout={{ flex: 1, minHeight: 44 }} onPress={() => { if (journal.itemCount > 1) { journal.removeItem(1); sync() } }} />
      </View>
      <T role="footnote" tone="soft" layout={{ paddingHorizontal: space.xl, paddingBottom: space.xs }}>
        {`${count - 1} entries · tap the dot to star · pull to refresh`}
      </T>
      <List
        dataSource={journal}
        renderers={renderers}
        estimatedItemSize={60}
        layout={{ flex: 1 }}
        contentPadding={{ bottom: insets.bottom + 24 }}
        refreshControl={{
          refreshing,
          tintColor: theme.tint,
          onRefresh: () => {
            setRefreshing(true)
            setTimeout(() => {
              journal.replaceData([{ type: 'header', key: 'today', data: 'Today' }, ...Array.from({ length: 24 }, makeEntry)], true)
              setRefreshing(false)
              sync()
            }, 900)
          },
        }}
      />
    </View>
  )
}

function EntryRow({ title, time, starred, onToggle }: { title: string; time: string; starred: boolean; onToggle: () => void }) {
  const theme = useTheme()
  const latest = useRef(onToggle)
  latest.current = onToggle
  const tap = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = (_, view) => {
      timing(view, 0.08, () => view.setScale(1.35, 1.35, 1))
      setTimeout(() => spring(view, 0.3, 0.6, () => view.setScale(1, 1, 1)), 80)
      latest.current()
    }
    return [recognizer]
  }, [])
  return (
    <View layout={{ marginHorizontal: space.lg, paddingHorizontal: space.lg, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md }} style={{ background: theme.surface }}>
      <View layout={{ flex: 1, gap: 2, paddingVertical: 9 }}>
        <T>{title}</T>
        <T role="footnote" tone="soft">
          {time}
        </T>
      </View>
      <View gestureRecognizers={tap} layout={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <View
          layout={{ width: 14, height: 14, borderWidth: 2 }}
          style={{ background: starred ? theme.tint : undefined, borderColor: starred ? theme.tint : theme.inkFaint, cornerRadius: 7 }}
        />
      </View>
    </View>
  )
}

/* ---------------------------------------------------------------- Paint */

export function PaintScreen() {
  const theme = useTheme()
  return (
    <Screen>
      <Stage height={200} caption="A MaskedView reveals a linear gradient through bold text.">
        <MaskedView layout={{ width: 300, height: 80 }} maskElement={<T role="largeTitle" fontWeight="bold" textAlign="center" layout={{ marginTop: 18 }}>Field Guide</T>}>
          <View
            layout={{ flex: 1 }}
            style={{ background: { type: 'linear-gradient', colors: [0xffd7a8ff, 0xff7a45ff, 0xb02a06ff], start: { x: 0, y: 0.25 }, end: { x: 0, y: 0.85 } } }}
          />
        </MaskedView>
      </Stage>
      <Group title="Linear gradients" footer="Endpoints are fractions of the view, so the fill follows resizes.">
        <View layout={{ flexDirection: 'row', gap: space.md, padding: space.lg }}>
          {[
            { colors: [0x273c5aff, 0xf0b77aff], start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
            { colors: [0x2f6b3aff, 0xcfe8c4ff], start: { x: 0, y: 1 }, end: { x: 0, y: 0 } },
            { colors: [0x1b1a17ff, 0xc2410cff, 0xf9e1d4ff], locations: [0, 0.7, 1], start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
          ].map((gradient, i) => (
            <View key={i} layout={{ flex: 1, height: 88 }} style={{ cornerRadius: 12, background: { type: 'linear-gradient', ...gradient } }} />
          ))}
        </View>
      </Group>
      <Group title="Shadows" footer="Offset plus soft blur: elevation, never a halo.">
        <View layout={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: space.xl, paddingHorizontal: space.lg }} style={{ background: theme.sunken }}>
          {[
            [{ offsetX: 0, offsetY: 1, blurRadius: 3, color: 0x00000022 }],
            [{ offsetX: 0, offsetY: 6, blurRadius: 14, color: 0x0000002e }],
            [
              { offsetX: 0, offsetY: 2, blurRadius: 4, color: 0x0000001a },
              { offsetX: 0, offsetY: 18, blurRadius: 32, color: 0x00000033 },
            ],
          ].map((boxShadow, i) => (
            <View key={i} layout={{ width: 76, height: 76, alignItems: 'center', justifyContent: 'center' }} style={{ background: theme.surface, cornerRadius: 14, boxShadow }}>
              <T role="caption" tone="soft">{['Low', 'Mid', 'High'][i]}</T>
            </View>
          ))}
        </View>
      </Group>
      <Group title="Corners" footer="cornerCurve 'continuous' is the iOS squircle; maskedCorners rounds selected corners only.">
        <View layout={{ flexDirection: 'row', justifyContent: 'space-around', padding: space.lg }}>
          <View layout={{ width: 76, height: 76 }} style={{ background: theme.tint, cornerRadius: 24, cornerCurve: 'circular' }} />
          <View layout={{ width: 76, height: 76 }} style={{ background: theme.tint, cornerRadius: 24, cornerCurve: 'continuous' }} />
          <View layout={{ width: 76, height: 76 }} style={{ background: theme.tint, cornerRadius: 24, maskedCorners: ['topLeft', 'bottomRight'] }} />
        </View>
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Glass */

export function GlassScreen() {
  const [merged, setMerged] = useState(true)
  return (
    <Screen>
      <View layout={{ height: 320, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }} style={{ cornerRadius: radius.card }}>
        <Image image={specimens.orbit.image} layout={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <LiquidGlassContainerView spacing={merged ? 40 : 0} layout={{ flexDirection: 'row', gap: 14 }}>
          {[0, 1, 2].map((i) => (
            <LiquidGlassView
              key={i}
              interactive
              style={{ cornerRadius: 32, background: isLiquidGlassSupported ? undefined : 0xffffff55 }}
              layout={{ width: 64, height: 64 }}
            />
          ))}
        </LiquidGlassContainerView>
        <LiquidGlassView
          interactive
          style={{ cornerRadius: 22, background: isLiquidGlassSupported ? undefined : 0xffffff55 }}
          layout={{ position: 'absolute', bottom: 20, paddingHorizontal: 20, paddingVertical: 12 }}
        >
          <T role="headline" color={0xffffffff}>
            Press the glass
          </T>
        </LiquidGlassView>
      </View>
      <Group footer={isLiquidGlassSupported ? 'Material renders on this device.' : 'This device has no Liquid Glass; views fall back to a translucent fill.'}>
        <Row title="Merge nearby shapes" detail="LiquidGlassContainerView spacing" accessory={<Toggle value={merged} onChange={setMerged} />} />
      </Group>
    </Screen>
  )
}

/* ---------------------------------------------------------------- Gestures */

export function GesturesScreen() {
  const theme = useTheme()
  const [log, setLog] = useState<string[]>(['Touch the specimen.'])
  const puck = useRef<ViewRef>(null)
  const push = (line: string) => setLog((previous) => [line, ...previous].slice(0, 5))

  const gestures = useMemo(() => {
    const double = new TapGestureRecognizer()
    double.numberOfTapsRequired = 2
    double.onTap = (_, view) => {
      push('Double tap')
      timing(view, 0.12, () => view.setScale(1.15, 1.15, 1))
      setTimeout(() => spring(view, 0.4, 0.6, () => view.setScale(1, 1, 1)), 120)
    }
    const hold = new LongPressGestureRecognizer()
    hold.minimumPressDuration = 0.45
    hold.onLongPress = ({ state }, view) => {
      if (state === GestureRecognizerState.Began) {
        push('Long press began')
        spring(view, 0.3, 0.8, () => (view.opacity = 0.55))
      } else if (state === GestureRecognizerState.Ended || state === GestureRecognizerState.Cancelled) {
        push(state === GestureRecognizerState.Ended ? 'Long press ended' : 'Long press cancelled')
        spring(view, 0.3, 0.8, () => (view.opacity = 1))
      }
    }
    const pan = new PanGestureRecognizer()
    pan.onPan = (recognizer, view) => {
      const parent = view
      const { x, y } = recognizer.translation(parent)
      if (recognizer.state === GestureRecognizerState.Began) push('Pan began')
      if (recognizer.state === GestureRecognizerState.Changed) {
        // Translation is read in the puck's own space, so the puck must not rotate while dragging.
        view.setTranslation(x, y, 0)
      } else if (recognizer.state === GestureRecognizerState.Ended || recognizer.state === GestureRecognizerState.Cancelled) {
        const v = recognizer.velocity(parent)
        push(`Pan ended · ${Math.round(Math.hypot(v.x, v.y))} pt/s`)
        spring(view, motion.arrive.duration + 0.1, 0.62, () => view.setTranslation(0, 0, 0))
      }
    }
    return [double, hold, pan]
  }, [])

  return (
    <Screen>
      <Stage height={300} caption="Drag, hold, or double tap. The puck springs home from wherever you let go.">
        <View
          ref={puck}
          gestureRecognizers={gestures}
          layout={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}
          style={{ background: theme.tint, cornerRadius: 56, boxShadow: [{ offsetX: 0, offsetY: 10, blurRadius: 24, color: 0x00000066 }] }}
        >
          <T role="headline" tone="onTint">
            Puck
          </T>
        </View>
      </Stage>
      <Group title="Event log">
        {log.map((line, i) => (
          <Row key={`${line}-${i}-${log.length}`} title={line} />
        ))}
      </Group>
      <Code>{'new PanGestureRecognizer() · translation(view) · velocity(view)'}</Code>
    </Screen>
  )
}
