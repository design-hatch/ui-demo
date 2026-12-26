import { type ReactNode, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { FloatingBar } from "@/components/ui/floating-bar";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { DURATION, EASING, move } from "@/components/ui/motion";
import { Text } from "@/components/ui/text";
import { type Unread, UnreadBadge, unreadText } from "@/components/ui/unread-badge";

export type TabBarItem<Value extends string = string> = {
  value: Value;
  /** 始终显示，尽量两个字 */
  label: string;
  icon: IconComponent;
  /** 未读：数字显示条数，true 只显示圆点 */
  unread?: Unread;
};

export type TabBarProps<Value extends string> = {
  /** 3 到 5 个一级入口 */
  items: readonly TabBarItem<Value>[];
  value: Value;
  /** 松手时调用。没有跟着改 value 的话，选中的底色会滑回原处 */
  onValueChange?: (value: Value) => void;
  /** 再点一次当前这一项，用来回到顶部 */
  onReselect?: (value: Value) => void;
  /** 只用来排布。悬浮在内容上方：absolute inset-x-0 bottom-0 */
  className?: string;
  testID?: string;
};

/**
 * 底部标签栏 TabBar：切换一级页面。悬浮在内容上方，自己让出底部安全区；最后一条内容要停在它上方 16。
 * 选中的底色滑到新的一项上，手指按下就出发，松手才换页；换页的过渡用下面的 TabPages
 */
export function TabBar<Value extends string>({
  items,
  value,
  onValueChange,
  onReselect,
  className,
  testID,
}: TabBarProps<Value>) {
  const insets = useSafeAreaInsets();
  const active = items.findIndex((item) => item.value === value);

  // 底色在第几项上，滑动途中是小数
  const position = useSharedValue(active);
  // 已经在往哪一项滑。同一个目标不重新出发，不然按下和松手各起一次，后半程会慢下来
  const target = useRef(active);
  const slideTo = (index: number) => {
    if (target.current === index) return;
    // 原来没有选中的，直接放好
    position.set(target.current < 0 || index < 0 ? index : move(index));
    target.current = index;
  };
  // 手指离开以后和 value 对一次：没松在这一项上，或者外面没有改 value，底色滑回去
  const [released, setReleased] = useState(0);
  const release = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(release.current), []);
  useEffect(() => {
    slideTo(active);
    // 只在选中项变了、手指离开时对一次，slideTo 每次渲染都是新的，不放进依赖
  }, [active, released]);

  // 百分比按自己的宽度算，自己的宽度正好是一项加一个间隔
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${position.get() * 100}%` }],
  }));

  return (
    <View
      testID={testID}
      // 两边和下面的空处留给内容
      pointerEvents="box-none"
      // 没有底部安全区的机型，离屏幕底部也留 16
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      className={className}
    >
      <View pointerEvents="box-none" className="px-4 pb-2">
        <FloatingBar>
          {active >= 0 && (
            // 四周的留白是 6，右边只让 4，另外 2 是最后一项后面的间隔
            <View pointerEvents="none" className="absolute inset-y-1.5 left-1.5 right-1">
              <Animated.View style={[{ flex: 1, width: `${100 / items.length}%` }, slide]}>
                <View className="mr-0.5 flex-1 rounded-ui-full bg-ui-brand-muted" />
              </Animated.View>
            </View>
          )}
          {items.map((item, index) => {
            const selected = item.value === value;
            return (
              <Item
                key={item.value}
                {...item}
                index={index}
                position={position}
                selected={selected}
                onPressIn={() => {
                  clearTimeout(release.current);
                  slideTo(index);
                }}
                // 松手时 onPress 可能排在后面，等它先改完 value 再对
                onPressOut={() => {
                  release.current = setTimeout(() => setReleased((count) => count + 1), 0);
                }}
                onPress={() => (selected ? onReselect?.(value) : onValueChange?.(item.value))}
              />
            );
          })}
        </FloatingBar>
      </View>
    </View>
  );
}

/** 底色盖住这一项多少，0 到 1：底色的中心离开 0.9 项的宽度，就完全没盖住 */
function coverage(position: number, index: number) {
  "worklet";
  return Math.max(0, 1 - Math.abs(position - index) / 0.9);
}

function Item({
  label,
  icon,
  unread,
  index,
  position,
  selected,
  onPressIn,
  onPressOut,
  onPress,
}: TabBarItem & {
  index: number;
  position: SharedValue<number>;
  selected: boolean;
  onPressIn: () => void;
  onPressOut: () => void;
  onPress: () => void;
}) {
  // 颜色跟着底色走：选中和未选中的各画一层，底色盖住多少，选中的那层就露出多少
  const covered = useAnimatedStyle(() => ({ opacity: coverage(position.get(), index) }));
  const uncovered = useAnimatedStyle(() => ({ opacity: 1 - coverage(position.get(), index) }));
  return (
    <Pressable
      // 不用 tab：iOS 上读屏念不出它能点
      accessibilityRole="button"
      accessibilityState={{ selected }}
      // 文字画了两层，自己写一遍，读屏才不会念两次
      accessibilityLabel={unread ? `${label}，${unreadText(unread)}` : label}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      className="flex-1"
    >
      <View className="min-h-13">
        <Animated.View style={[{ flexGrow: 1, justifyContent: "center" }, uncovered]}>
          <Face label={label} icon={icon} selected={false} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { justifyContent: "center" }, covered]}>
          <Face label={label} icon={icon} selected />
        </Animated.View>
        {unread ? (
          <View
            className={cx(
              "absolute left-1/2 p-0.5",
              unread === true ? "top-1 ml-1.5" : "-top-0.5 ml-0.5",
            )}
          >
            {/* 选中时描一圈 2 的底色，把标记和图标分开 */}
            <Animated.View style={[StyleSheet.absoluteFill, covered]}>
              <View className="flex-1 rounded-ui-full bg-ui-brand-muted" />
            </Animated.View>
            <UnreadBadge unread={unread} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function Face({
  label,
  icon: Icon,
  selected,
}: Pick<TabBarItem, "label" | "icon"> & { selected: boolean }) {
  const color = useColor(selected ? "brand-text" : "text-secondary");
  return (
    <View className="items-center gap-0.5">
      <View className="h-[26px] items-center justify-center">
        <Icon size={24} color={color} />
      </View>
      <Text
        numberOfLines={1}
        className={cx(
          "text-ui-2xs",
          selected ? "font-semibold text-ui-brand-text" : "font-medium text-ui-text-secondary",
        )}
      >
        {label}
      </Text>
    </View>
  );
}

export type TabPagesProps<Value extends string> = {
  /** 各页的顺序，和标签栏的 items 一致，用来判断新页面从哪边进来 */
  values: readonly Value[];
  value: Value;
  /** 画出一页。打开过的页面一直留着，滚动位置和填了一半的内容不丢 */
  children: (value: Value) => ReactNode;
  /** 只用来排布，要占满标签栏后面的区域：flex-1 */
  className?: string;
  testID?: string;
};

/**
 * 标签栏换页的过渡：换到右边的一项，新页面从右边移入 16 并淡入，旧页面往左让开 8 并淡出；换到左边的反过来。
 * 自己管页面时用它；用导航库管页面的，在导航库里按同样的数值配
 */
export function TabPages<Value extends string>({
  values,
  value,
  children,
  className,
  testID,
}: TabPagesProps<Value>) {
  const [opened, setOpened] = useState<readonly Value[]>([value]);
  if (!opened.includes(value)) setOpened([...opened, value]);
  // 一开始就在的那一页直接显示，换过一次以后才有过渡
  const [shown, setShown] = useState({ value, direction: 0, moved: false });
  if (shown.value !== value) {
    const direction = Math.sign(values.indexOf(value) - values.indexOf(shown.value));
    setShown({ value, direction, moved: true });
  }
  return (
    <View testID={testID} className={className}>
      {values
        .filter((page) => opened.includes(page))
        .map((page) => (
          <Scene
            key={page}
            active={page === value}
            direction={shown.direction}
            animated={shown.moved}
          >
            {children(page)}
          </Scene>
        ))}
    </View>
  );
}

function Scene({
  active,
  direction,
  animated,
  children,
}: {
  active: boolean;
  /** 1 是换到了右边的一项，-1 是左边 */
  direction: number;
  animated: boolean;
  children: ReactNode;
}) {
  // 减弱动态效果时只淡入淡出，不移动
  const still = useReducedMotion();
  const opacity = useSharedValue(active && !animated ? 1 : 0);
  const shift = useSharedValue(0);
  // 淡出放完才收起来；收起来的页面还留着，只是不画
  const [hidden, setHidden] = useState(!active);
  if (active && hidden) setHidden(false);

  useEffect(() => {
    if (!animated) return;
    // 透明度不跟随“减弱动态效果”：那时也要淡入淡出
    const fade = { reduceMotion: ReduceMotion.Never };
    if (active) {
      const enter = { duration: DURATION.normal, easing: EASING.enter };
      shift.set(still ? 0 : direction * 16);
      shift.set(withTiming(0, enter));
      opacity.set(withTiming(1, { ...enter, ...fade }));
    } else {
      const exit = { duration: DURATION.fast, easing: EASING.exit };
      if (!still) shift.set(withTiming(-direction * 8, exit));
      opacity.set(
        withTiming(0, { ...exit, ...fade }, (finished) => {
          if (finished) scheduleOnRN(setHidden, true);
        }),
      );
    }
  }, [active, animated, direction, still, opacity, shift]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: shift.get() }],
  }));
  return (
    <Animated.View
      pointerEvents={active ? "auto" : "none"}
      // 不写 zIndex：外层的 View 会被原生合并掉，页面会跑到标签栏上面
      style={[StyleSheet.absoluteFill, { display: hidden ? "none" : "flex" }, style]}
    >
      {children}
    </Animated.View>
  );
}
