import { View } from "react-native";
import { cx } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

/** 分割线从文字开始：前面没有东西用 inset，图标用 inset-icon，头像、小图和支付方式标志用 inset-avatar */
export type DividerInset = "full" | "inset" | "inset-icon" | "inset-avatar" | "inset-image";

const INSETS: Record<DividerInset, string> = {
  full: "",
  inset: "ml-4",
  "inset-icon": "ml-[50px]",
  "inset-avatar": "ml-[68px]",
  "inset-image": "ml-[100px]",
};

export type DividerProps =
  | { inset?: DividerInset; label?: undefined }
  /** 线中间的文字，用于切换方式，例如“或” */
  | { label: string; inset?: undefined };

/** 分割线 Divider */
export function Divider({ inset = "full", label }: DividerProps) {
  if (label === undefined) {
    return <View className={cx("h-px bg-ui-border-default", INSETS[inset])} />;
  }
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-ui-border-default" />
      <Text className="shrink text-center text-ui-sm text-ui-text-secondary">{label}</Text>
      <View className="h-px flex-1 bg-ui-border-default" />
    </View>
  );
}
