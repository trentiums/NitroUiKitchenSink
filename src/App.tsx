import { useEffect, useRef } from 'react'
import { Platform } from 'nitro-ui-core'
import { createBottomTabNavigator, createStackNavigator, NavigationContainer } from 'nitro-ui-navigation'
import exploreIcon from './assets/icons/explore.svg'
import homeIcon from './assets/icons/home.svg'
import type { CatalogRoutes, GapRoutes, MotionRoutes, SheetRoutes } from './routes'
import {
  AppearanceScreen,
  CatalogScreen,
  GesturesScreen,
  GlassScreen,
  ImagesScreen,
  InputScreen,
  ListsScreen,
  PaintScreen,
  ScrollScreen,
  TypographyScreen,
} from './screens/catalog'
import { GapsScreen } from './screens/gaps'
import { FlingScreen, GalleryScreen, MotionScreen, PressScreen, SpecimenScreen, StaggerScreen } from './screens/motion'
import { DetentsSheet, InPlaceSheetScreen, PeekSheet, SheetsScreen, SheetStack, SheetTabs } from './screens/sheets'
import { devTour } from './devTour'

type TabRoutes = { CatalogTab: undefined; MotionTab: undefined; SheetsTab: undefined; GapsTab: undefined }

const Tab = createBottomTabNavigator<TabRoutes>()
const Catalog = createStackNavigator<CatalogRoutes>()
const Motion = createStackNavigator<MotionRoutes>()
const Sheets = createStackNavigator<SheetRoutes>()
const Gaps = createStackNavigator<GapRoutes>()

function CatalogStack() {
  return (
    <Catalog.Navigator initialRouteName="Catalog">
      <Catalog.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catalog' }} />
      <Catalog.Screen name="Typography" component={TypographyScreen} />
      <Catalog.Screen name="Appearance" component={AppearanceScreen} />
      <Catalog.Screen name="Input" component={InputScreen} options={{ title: 'Text input' }} />
      <Catalog.Screen name="Images" component={ImagesScreen} options={{ title: 'Image' }} />
      <Catalog.Screen name="Scroll" component={ScrollScreen} options={{ title: 'ScrollView' }} />
      <Catalog.Screen name="Lists" component={ListsScreen} options={{ title: 'List' }} />
      <Catalog.Screen name="Paint" component={PaintScreen} />
      <Catalog.Screen name="Glass" component={GlassScreen} options={{ title: 'Liquid Glass' }} />
      <Catalog.Screen name="Gestures" component={GesturesScreen} />
    </Catalog.Navigator>
  )
}

function MotionStack() {
  return (
    <Motion.Navigator initialRouteName="Motion">
      <Motion.Screen name="Motion" component={MotionScreen} />
      <Motion.Screen name="Press" component={PressScreen} options={{ title: 'Press and hold' }} />
      <Motion.Screen name="Fling" component={FlingScreen} options={{ title: 'Fling deck' }} />
      <Motion.Screen name="Stagger" component={StaggerScreen} options={{ title: 'Staggered list' }} />
      <Motion.Screen name="Gallery" component={GalleryScreen} options={{ title: 'Shared element' }} />
      <Motion.Screen
        name="Specimen"
        component={SpecimenScreen}
        options={({ route }) => ({ title: route.params.id, sharedElementId: route.params.id })}
      />
    </Motion.Navigator>
  )
}

function SheetsStack() {
  return (
    <Sheets.Navigator initialRouteName="Sheets">
      <Sheets.Screen name="Sheets" component={SheetsScreen} />
      <Sheets.Screen
        name="Peek"
        component={PeekSheet}
        options={{ presentation: 'modal', headerShown: false, sheetAllowedDetents: [0.3], sheetGrabberVisible: true, sheetCornerRadius: 24 }}
      />
      <Sheets.Screen
        name="Detents"
        component={DetentsSheet}
        options={{
          presentation: 'modal',
          headerShown: false,
          sheetAllowedDetents: [0.3, 0.6, 1],
          sheetInitialDetentIndex: 1,
          sheetGrabberVisible: true,
          sheetCornerRadius: 24,
        }}
      />
      <Sheets.Screen name="SheetStack" component={SheetStack} options={{ presentation: 'modal', headerShown: false }} />
      <Sheets.Screen name="SheetTabs" component={SheetTabs} options={{ presentation: 'modal', headerShown: false }} />
      <Sheets.Screen name="InPlaceSheet" component={InPlaceSheetScreen} options={{ title: 'In-place sheet' }} />
    </Sheets.Navigator>
  )
}

function GapsStack() {
  return (
    <Gaps.Navigator initialRouteName="Gaps">
      <Gaps.Screen name="Gaps" component={GapsScreen} options={{ title: 'SDK gaps' }} />
    </Gaps.Navigator>
  )
}

export function App() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nav = useRef<any>(null)
  useEffect(() => {
    if (!devTour) return
    const [tab, screen, params] = devTour
    setTimeout(() => nav.current?.navigate(tab, screen ? { screen, params } : undefined), 300)
  })
  return (
    <NavigationContainer ref={nav}>
      <Tab.Navigator>
        <Tab.Screen
          name="CatalogTab"
          component={CatalogStack}
          options={{ title: 'Catalog', tabBarIcon: Platform.select({ ios: { sfSymbol: 'square.grid.2x2' }, android: homeIcon }) }}
        />
        <Tab.Screen
          name="MotionTab"
          component={MotionStack}
          options={{ title: 'Motion', tabBarIcon: Platform.select({ ios: { sfSymbol: 'wind' }, android: exploreIcon }) }}
        />
        <Tab.Screen
          name="SheetsTab"
          component={SheetsStack}
          options={{ title: 'Sheets', tabBarIcon: Platform.select({ ios: { sfSymbol: 'rectangle.bottomhalf.filled' }, android: exploreIcon }) }}
        />
        <Tab.Screen
          name="GapsTab"
          component={GapsStack}
          options={{ title: 'Gaps', tabBarIcon: Platform.select({ ios: { sfSymbol: 'puzzlepiece.extension' }, android: exploreIcon }), tabBarBadge: 13 }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  )
}
