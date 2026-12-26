import { useEffect, useState } from "react";
import { Easing, type SharedValue, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

// 数值和设计变量里的 duration-*、easing-* 一致，pnpm check 会核对。
// 只换颜色的（按下、选中）不用这里的，直接写类名 transition-colors duration-100。
// withTiming 默认跟随系统的“减弱动态效果”：打开以后直接到终点，不用另外处理；循环的动画要自己停。

/** 时长，单位毫秒 */
export const DURATION = { fast: 100, normal: 200, slow: 300 } as const;

/** 缓动：原地变化用 standard，出现用 enter，离开用 exit */
export const EASING = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  enter: Easing.bezier(0, 0, 0, 1),
  exit: Easing.bezier(0.3, 0, 1, 1),
} as const;

type Speed = keyof typeof DURATION;

/** 原地变化，例如开关的圆钮滑到新位置、松手后归位 */
export function move(to: number, speed: Speed = "normal") {
  "worklet";
  return withTiming(to, { duration: DURATION[speed], easing: EASING.standard });
}

export type Presence = {
  /** 要不要渲染：离开的动画放完才变成 false */
  mounted: boolean;
  /** 0 是没出现，1 是完全出现 */
  progress: SharedValue<number>;
};

/**
 * 出现和离开。离开比出现快一档：出现是 normal 时离开用 fast，出现是 slow 时离开用 normal。
 * ready 为 false 时先不开始，用来等 Modal 显示出来。
 */
export function usePresence(
  visible: boolean,
  { speed = "normal", ready = true }: { speed?: "normal" | "slow"; ready?: boolean } = {},
): Presence {
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      if (ready) progress.set(withTiming(1, { duration: DURATION[speed], easing: EASING.enter }));
      return;
    }
    const duration = DURATION[speed === "slow" ? "normal" : "fast"];
    progress.set(
      withTiming(0, { duration, easing: EASING.exit }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      }),
    );
  }, [visible, ready, speed, progress]);

  return { mounted, progress };
}
