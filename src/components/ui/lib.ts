import { useUnstableNativeVariable } from "nativewind";
import type { ComponentType } from "react";
import { type AccessibilityProps, type AccessibilityState, Platform } from "react-native";

/** 拼接类名，忽略空值。不做去重：传进组件的 className 只用来排布，例如 flex-1、mt-4 */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** 类型声明按网页端写成无参函数，原生端实际接收变量名 */
const useNativeVariable = useUnstableNativeVariable as unknown as (
  name: string,
) => string | undefined;

/** 取当前明暗下的色值，给 SVG、占位文字这类不能写类名的地方用，例如 useColor("brand-text") */
export function useColor(token: string): string {
  return useNativeVariable(`--color-ui-${token}`) ?? "transparent";
}

/** 图标组件，lucide-react-native 的图标可以直接传 */
export type IconComponent = ComponentType<{ size?: number; color?: string }>;

/**
 * 按钮这类控件的读屏状态，value 是它当前的内容。
 * iOS 上 React Native 会把“忙碌”和“展开”念成英文，改成自己写的中文；其他状态和 Android 由系统念
 */
export function spokenState(
  { busy, expanded, ...state }: AccessibilityState,
  value?: string,
): Pick<AccessibilityProps, "accessibilityState" | "accessibilityValue"> {
  const ios = Platform.OS === "ios";
  const text = [
    value,
    ios && busy && "进行中",
    ios && expanded !== undefined && (expanded ? "已展开" : "已收起"),
  ]
    .filter(Boolean)
    .join("，");
  return {
    accessibilityState: ios ? state : { ...state, busy, expanded },
    accessibilityValue: text ? { text } : undefined,
  };
}
