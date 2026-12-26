import { type ReactNode, useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { cx } from "@/components/ui/lib";

/** 1.5 秒明暗一次，暗下去和亮回来各一半 */
const HALF_CYCLE = 750;

/** 骨架屏的外框：里面的色块一起明暗。自己拼形状时用它包住若干个 SkeletonBlock */
export function SkeletonGroup({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const opacity = useSharedValue(1);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  useEffect(() => {
    // 从最亮开始。不先放回去的话，中途停过再开始，明暗的幅度会变小
    opacity.set(1);
    // 来回的无限循环在“减弱动态效果”打开时不会开始，停在最亮的样子
    opacity.set(
      withRepeat(withTiming(0.5, { duration: HALF_CYCLE, easing: Easing.linear }), -1, true),
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  return (
    // 不设 accessibilityState 的 busy：iOS 读屏会多念一个英文的“busy”
    <View accessible accessibilityLabel="正在加载" className={className}>
      <Animated.View style={pulse}>{children}</Animated.View>
    </View>
  );
}

/** 骨架屏里的一个色块，大小和圆角由 className 决定，照着真实内容写，例如 h-16 w-16 rounded-ui-lg */
export function SkeletonBlock({ className }: { className: string }) {
  return <View className={cx("max-w-full bg-ui-bg-pressed", className)} />;
}

export type SkeletonType = "text" | "list" | "card" | "grid" | "detail";

/** 列表每一行标题和说明的宽度，长短不一才像真实内容 */
const ROWS = [
  ["w-35", "w-55"],
  ["w-45", "w-50"],
  ["w-30", "w-60"],
] as const;

const SHAPES: Record<SkeletonType, ReactNode> = {
  text: (
    <View className="gap-3">
      <SkeletonBlock className="h-5 w-40 rounded-ui-sm" />
      <SkeletonBlock className="h-3.5 rounded-ui-sm" />
      <SkeletonBlock className="h-3.5 rounded-ui-sm" />
      <SkeletonBlock className="h-3.5 w-55 rounded-ui-sm" />
    </View>
  ),
  list: (
    <View className="gap-4">
      {ROWS.map(([title, description]) => (
        <View key={title} className="flex-row items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-ui-full" />
          <View className="flex-1 gap-2">
            <SkeletonBlock className={cx("h-4 rounded-ui-sm", title)} />
            <SkeletonBlock className={cx("h-3 rounded-ui-sm", description)} />
          </View>
        </View>
      ))}
    </View>
  ),
  card: (
    <View className="gap-4">
      <SkeletonBlock className="h-40 rounded-ui-2xl" />
      <SkeletonBlock className="h-4.5 w-50 rounded-ui-sm" />
      <SkeletonBlock className="h-3.5 rounded-ui-sm" />
    </View>
  ),
  grid: (
    <View className="gap-4">
      {[0, 1].map((row) => (
        <View key={row} className="flex-row gap-3">
          <SkeletonBlock className="h-26 flex-1 rounded-ui-2xl" />
          <SkeletonBlock className="h-26 flex-1 rounded-ui-2xl" />
        </View>
      ))}
    </View>
  ),
  // 照带头图的详情页：正文的圆角往上盖住图的一截
  detail: (
    <View>
      <SkeletonBlock className="h-80" />
      <View className="-mt-6 gap-6 rounded-t-ui-3xl bg-ui-bg-page px-4 pt-5">
        <View className="gap-3">
          <View className="flex-row gap-2">
            <SkeletonBlock className="h-6 w-10 rounded-ui-full" />
            <SkeletonBlock className="h-6 w-10 rounded-ui-full" />
          </View>
          <SkeletonBlock className="h-8 w-60 rounded-ui-sm" />
          <SkeletonBlock className="h-60 rounded-ui-2xl" />
        </View>
        <View className="gap-3">
          <SkeletonBlock className="h-5 w-20 rounded-ui-sm" />
          <SkeletonBlock className="h-3.5 rounded-ui-sm" />
          <SkeletonBlock className="h-3.5 rounded-ui-sm" />
          <SkeletonBlock className="h-3.5 w-55 rounded-ui-sm" />
        </View>
      </View>
    </View>
  ),
};

/**
 * 骨架屏 Skeleton：整页首次加载时用，内容到了直接替换。加载失败要换成错误提示，不要一直显示。
 * detail 自带头图和左右留白，外面不要再留边，顶部栏用 cover 盖在上面
 */
export function Skeleton({ type, className }: { type: SkeletonType; className?: string }) {
  return <SkeletonGroup className={className}>{SHAPES[type]}</SkeletonGroup>;
}
