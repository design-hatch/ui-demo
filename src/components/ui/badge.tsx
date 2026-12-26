import { Platform, View } from "react-native";
import { cx } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

export type BadgeProps = {
  /** 数字。超过 99 显示 99+，0 和负数不显示 */
  count?: number;
  /** 文字，例如“新”。count 和 text 都不传就是圆点 */
  text?: string;
  /** 读屏念的话，例如“3 条未读”；圆点没有文字，要靠它说明 */
  accessibilityLabel?: string;
  /** 只用来排布，例如 absolute -right-1 -top-1 */
  className?: string;
};

/** 徽标 Badge：放在图标或头像右上角，也用作列表项的未读标记 */
export function Badge({ count, text, accessibilityLabel, className }: BadgeProps) {
  if (count !== undefined && count <= 0) return null;
  const content = count === undefined ? text || undefined : count > 99 ? "99+" : String(count);
  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的徽标还是自己的大小
    <View className={cx("flex-row items-start", className)}>
      {content === undefined ? (
        <View
          // 和文字一样：iOS 上带了说明才会被读屏单独念到。Android 不用设，设了在列表项里会变成单独一站
          accessible={Platform.OS === "ios" && accessibilityLabel !== undefined}
          accessibilityLabel={accessibilityLabel}
          className="h-2 w-2 rounded-ui-full bg-ui-error-solid"
        />
      ) : (
        <View className="min-h-[18px] min-w-[18px] items-center justify-center rounded-ui-full bg-ui-error-solid px-1.5">
          <Text
            accessibilityLabel={accessibilityLabel}
            className="text-ui-2xs font-semibold text-ui-error-on-solid"
          >
            {content}
          </Text>
        </View>
      )}
    </View>
  );
}
