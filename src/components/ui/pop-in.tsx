import type { ReactNode } from "react";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";

/** 淡入，同时从 95% 放大；离开时反过来。对话框、气泡提示这类不从边缘滑入的浮层都这样出现 */
export function PopIn({
  progress,
  style,
  onLayout,
  children,
}: {
  /** 0 是没出现，1 是完全出现，来自 usePresence 或 Overlay */
  progress: SharedValue<number>;
  /** 只用来定位 */
  style?: StyleProp<ViewStyle>;
  onLayout?: ViewProps["onLayout"];
  children: ReactNode;
}) {
  const pop = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.95 + progress.get() * 0.05 }],
  }));
  return (
    <Animated.View onLayout={onLayout} style={[style, pop]}>
      {children}
    </Animated.View>
  );
}
