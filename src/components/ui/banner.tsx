import { useEffect } from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import { Collapse } from "@/components/ui/collapse";
import { CloseIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";
import { Text } from "@/components/ui/text";

const LOOKS: Record<StatusTone, { box: string; action: string }> = {
  info: { box: "bg-ui-info-muted", action: "text-ui-info-text" },
  success: { box: "bg-ui-success-muted", action: "text-ui-success-text" },
  warning: { box: "bg-ui-warning-muted", action: "text-ui-warning-text" },
  error: { box: "bg-ui-error-muted", action: "text-ui-error-text" },
};

export type BannerProps = {
  title: string;
  tone?: StatusTone;
  message?: string;
  /** 写具体动作，例如“立即更新” */
  action?: { label: string; onPress: () => void };
  /** 点关闭时调用，由使用方把 visible 改成 false。不传就没有关闭按钮，一直显示到问题解决 */
  onClose?: () => void;
  visible?: boolean;
  /** 只用来排布，例如 mx-4 */
  className?: string;
};

/** 横幅 Banner：放在页面顶部或相关内容上方，一直显示到问题解决或用户关闭 */
export function Banner({
  title,
  tone = "info",
  message,
  action,
  onClose,
  visible = true,
  className,
}: BannerProps) {
  const look = LOOKS[tone];
  const closeColor = useColor("text-secondary");
  const detailed = message !== undefined || action !== undefined;

  // 出现时念一遍，等读屏把手头的念完再念
  const spoken = message === undefined ? title : `${title}，${message}`;
  useEffect(() => {
    if (visible) AccessibilityInfo.announceForAccessibilityWithOptions(spoken, { queue: true });
  }, [visible, spoken]);

  return (
    <Collapse visible={visible}>
      <View className={cx("flex-row gap-2 rounded-ui-2xl p-4", look.box, className)}>
        <View className="h-[21px] justify-center">
          <StatusIcon tone={tone} size={20} />
        </View>
        <View className="flex-1 gap-1">
          <Text className={cx("text-ui-md text-ui-text-primary", detailed && "font-semibold")}>
            {title}
          </Text>
          {message !== undefined && (
            <Text className="text-ui-md text-ui-text-secondary">{message}</Text>
          )}
          {action && (
            <Pressable
              accessibilityRole="button"
              // 一行字高 21，点按区域扩大到 48
              hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }}
              onPress={action.onPress}
              className="self-start"
            >
              {({ pressed }) => (
                <Text
                  className={cx(
                    "text-ui-md font-semibold transition-opacity duration-100",
                    look.action,
                    pressed ? "opacity-60" : "opacity-100",
                  )}
                >
                  {action.label}
                </Text>
              )}
            </Pressable>
          )}
        </View>
        {onClose && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="关闭"
            // 24 宽、21 高，点按区域扩大到 48
            hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }}
            onPress={onClose}
            className="h-[21px] w-6 items-center justify-center"
          >
            {({ pressed }) => (
              <View className={cx("transition-opacity duration-100", pressed ? "opacity-60" : "")}>
                <CloseIcon size={20} color={closeColor} />
              </View>
            )}
          </Pressable>
        )}
      </View>
    </Collapse>
  );
}
