import type { ReactNode } from "react";
import { View } from "react-native";
import { cx } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

const TONES = {
  secondary: "text-ui-text-secondary",
  tertiary: "text-ui-text-tertiary",
  brand: "text-ui-brand-text",
  success: "text-ui-success-text",
  error: "text-ui-error-text",
} as const;

/** 列表头尾的一行状态：图标加一句话，居中，高 56。下拉刷新和上拉加载共用 */
export function ListStatus({
  icon,
  label,
  tone = "secondary",
  children,
}: {
  /** 大小是 20 */
  icon?: ReactNode;
  label: string;
  tone?: keyof typeof TONES;
  /** 文字后面的操作，例如“重试” */
  children?: ReactNode;
}) {
  return (
    <View className="min-h-14 flex-row items-center justify-center gap-2 px-4">
      {icon}
      <Text className={cx("shrink text-ui-md", TONES[tone])}>{label}</Text>
      {children}
    </View>
  );
}
