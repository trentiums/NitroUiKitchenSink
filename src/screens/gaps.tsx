import { useState } from 'react'
import { space } from '../theme'
import { Group, Row, Screen, Segmented, T, Toggle } from '../ui'

/**
 * What this kitchen sink needed and NitroUI 0.2.1 does not ship yet, with what the app
 * does instead. Kept honest so the catalog doubles as a field report on the SDK.
 */
const gaps: { title: string; detail: string; workaround: string }[] = [
  { title: 'Drawer navigator', detail: 'Only stack and bottom tabs are exported.', workaround: 'Nesting shown as tabs and stacks inside sheets.' },
  { title: 'Switch, Slider, Segmented', detail: 'No native UISwitch / UISlider / UISegmentedControl.', workaround: 'Drawn stand-ins below, sized like the system controls.' },
  { title: 'Pressable', detail: 'No press-state component.', workaround: 'Short-delay long press for scale feedback, plus a tap for quick touches.' },
  { title: 'Semantic colors', detail: 'No label / systemBackground colors.', workaround: 'Two palettes picked by useColorScheme().' },
  { title: 'Dynamic Type', detail: 'No content-size category or text styles.', workaround: 'iOS default text-style sizes, fixed.' },
  { title: 'Reduce Motion', detail: 'No accessibility preference API.', workaround: 'Motion kept short and critically damped.' },
  { title: 'Haptics', detail: 'No feedback generator.', workaround: 'None; would need a Nitro module.' },
  { title: 'Animator stop crashes', detail: 'stopAnimation() leaves UIKit\'s animator stopped; no finishAnimation(at:) is exposed, so releasing it throws.', workaround: 'Always call stopAnimation(true).' },
  { title: 'Spring velocity', detail: 'animateSpring takes no initial velocity.', workaround: 'Release speed shortens the settle duration.' },
  { title: 'ScrollView basics', detail: 'Vertical only, no scrollTo, no focus events or keyboard avoidance. It also defaults to flex: 1, which collapses it inside auto-height parents.', workaround: 'Horizontal List for shelves; flex: 0 with a fixed height; composer docked above useKeyboardInset().' },
  { title: 'TextInput styling', detail: 'No font, color, keyboard type or secure entry props.', workaround: 'Default native field.' },
  { title: 'Large titles', detail: 'No prefersLargeTitles stack option.', workaround: 'Inline titles everywhere.' },
  { title: 'Icons in views', detail: 'SF Symbols only reach the tab bar.', workaround: 'Chevrons drawn from views; SVG assets elsewhere.' },
]

export function GapsScreen() {
  const [on, setOn] = useState(true)
  const [pick, setPick] = useState<'a' | 'b' | 'c'>('a')
  return (
    <Screen>
      <T role="subhead" tone="soft" layout={{ paddingHorizontal: space.xs }}>
        NitroUI 0.2.1 is days old. These are the pieces this app reached for and had to build or skip.
      </T>
      <Group title="Stand-in controls" footer="Drawn from views and springs. Replace with native controls when the SDK exposes them.">
        <Row title="Toggle" detail={on ? 'On' : 'Off'} accessory={<Toggle value={on} onChange={setOn} />} />
        <Row
          title="Segmented"
          accessory={
            <Segmented
              width={170}
              value={pick}
              onChange={setPick}
              options={[
                { key: 'a', label: 'Day' },
                { key: 'b', label: 'Week' },
                { key: 'c', label: 'Year' },
              ]}
            />
          }
        />
      </Group>
      <Group title={`Missing in 0.2.1 (${gaps.length})`}>
        {gaps.map((gap) => (
          <Row key={gap.title} title={gap.title} detail={`${gap.detail} ${gap.workaround}`} />
        ))}
      </Group>
    </Screen>
  )
}
