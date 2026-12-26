import { View } from "react-native";
import { Button } from "@/components/ui/button";
import {
  CloudAlertIcon,
  HourglassIcon,
  InboxIcon,
  LockIcon,
  WifiOffIcon,
} from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text } from "@/components/ui/text";

export type PageStateType =
  "empty" | "offline" | "error" | "forbidden" | "success" | "failed" | "processing";

const LOOKS: Record<PageStateType, { box: string; color: string; icon?: IconComponent }> = {
  empty: { box: "bg-ui-brand-muted", color: "brand-text", icon: InboxIcon },
  offline: { box: "bg-ui-bg-sunken", color: "text-secondary", icon: WifiOffIcon },
  error: { box: "bg-ui-bg-sunken", color: "text-secondary", icon: CloudAlertIcon },
  forbidden: { box: "bg-ui-bg-sunken", color: "text-secondary", icon: LockIcon },
  success: { box: "bg-ui-success-muted", color: "success-text" },
  failed: { box: "bg-ui-error-muted", color: "error-text" },
  processing: { box: "bg-ui-brand-muted", color: "brand-text", icon: HourglassIcon },
};

export type PageStateProps = {
  type: PageStateType;
  title: string;
  message?: string;
  /** 换成和内容有关的图标；成功和失败固定用状态图标 */
  icon?: IconComponent;
  primary?: { label: string; onPress: () => void; loading?: boolean };
  secondary?: { label: string; onPress: () => void };
  className?: string;
};

/** 整页状态 PageState：放在内容区中间偏上。列表里只有一部分加载失败时不用它 */
export function PageState({
  type,
  title,
  message,
  icon,
  primary,
  secondary,
  className,
}: PageStateProps) {
  const look = LOOKS[type];
  const color = useColor(look.color);
  const Icon = icon ?? look.icon;
  return (
    <View className={cx("items-center gap-6 px-4 py-6", className)}>
      <View className={cx("h-24 w-24 items-center justify-center rounded-ui-full", look.box)}>
        {type === "success" || type === "failed" ? (
          <StatusIcon tone={type === "success" ? "success" : "error"} size={56} />
        ) : (
          Icon && <Icon size={40} color={color} />
        )}
      </View>
      <View className="w-full gap-2 px-4" accessibilityLiveRegion="polite">
        <Text
          accessibilityRole="header"
          className="text-center text-ui-xl font-semibold text-ui-text-primary"
        >
          {title}
        </Text>
        {message && (
          <Text className="text-center text-ui-md text-ui-text-secondary">{message}</Text>
        )}
      </View>
      {(primary || secondary) && (
        <View className="min-w-[200px] gap-2">
          {primary && (
            <Button
              label={primary.label}
              onPress={primary.onPress}
              status={primary.loading ? "loading" : "idle"}
            />
          )}
          {secondary && (
            <Button label={secondary.label} onPress={secondary.onPress} variant="ghost" />
          )}
        </View>
      )}
    </View>
  );
}
