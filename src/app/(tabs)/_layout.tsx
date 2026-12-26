import { useSegments } from "expo-router";
import { type BottomTabBarProps, type BottomTabNavigationOptions, Tabs } from "expo-router/js-tabs";
import { useState } from "react";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { TabBar } from "@/components/ui/tab-bar";
import { type SampleTab, TABS } from "../../layouts/tabs";

/** 一级页面。页面由导航库管，标签栏用组件，换页的过渡照 workspace 的动效表配 */
export default function SampleTabsLayout() {
  const still = useReducedMotion();
  const current = useCurrentTab();
  return (
    <Tabs
      tabBar={(props) => <SampleTabBar {...props} />}
      screenOptions={({ route, navigation }) => ({
        headerShown: false,
        transitionSpec: {
          animation: "timing",
          // 换页以后导航库才来读，那时才知道这一页是进来还是离开
          get config() {
            return navigation.isFocused() ? ENTER : EXIT;
          },
        },
        sceneStyleInterpolator: slide(still ? 0 : route.name === current ? 16 : 8),
      })}
    >
      {TABS.map(({ value }) => (
        <Tabs.Screen key={value} name={value} />
      ))}
    </Tabs>
  );
}

/** 正在看哪个标签。上面盖着别的页面时，还是原来那一个 */
function useCurrentTab() {
  // 样板在 app/sample/(tabs) 里，多一层目录，写的是 [, group, tab]。搬到最外层要少跳一段，类型检查查不出来
  const [group, tab = "index"] = useSegments() as string[];
  const [last, setLast] = useState(tab);
  const current = group === "(tabs)" ? tab : last;
  if (current !== last) setLast(current);
  return current;
}

// 和 motion.ts 里的 enter、exit 一致。导航库用的是 React Native 自带的动画，不能直接引用
const ENTER = { duration: 200, easing: Easing.bezier(0, 0, 0, 1) };
const EXIT = { duration: 100, easing: Easing.bezier(0.3, 0, 1, 1) };

/** 进来的一页从切换的方向移入 16 并淡入，离开的一页往反方向让开 8 并淡出。progress 在左边是 -1，正在看是 0，在右边是 1 */
const slide =
  (distance: number): BottomTabNavigationOptions["sceneStyleInterpolator"] =>
  ({ current: { progress } }) => ({
    sceneStyle: {
      opacity: progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [-distance, 0, distance],
          }),
        },
      ],
    },
  });

function SampleTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const current = state.routes[state.index];
  const press = (value: SampleTab) => {
    const route = state.routes.find(({ name }) => name === value);
    if (!route) return;
    // 页面里的 useScrollToTop 靠这个通知回到顶部
    const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (route !== current && !event.defaultPrevented) navigateToTab(route.key);
  };
  return (
    <TabBar
      items={TABS}
      value={current?.name as SampleTab}
      onValueChange={press}
      onReselect={press}
      className="absolute inset-x-0 bottom-0"
    />
  );
}
