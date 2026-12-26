import { Pressable, View } from "react-native";
import { cx } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

export type QuickDateProps = {
  /** 今天、明天，或者星期几 */
  label: string;
  /** 几号，例如“26日” */
  date: string;
  selected?: boolean;
  /** 这一天不可选 */
  disabled?: boolean;
  onPress?: () => void;
  /** 只用来排布。一排放 4 个，每个写 flex-1 平分宽度 */
  className?: string;
  testID?: string;
};

/** 快选日期 QuickDate：放在日历上面，点一下就选好；和下面日历里选中的日子保持一致 */
export function QuickDate({
  label,
  date,
  selected = false,
  disabled = false,
  onPress,
  className,
  testID,
}: QuickDateProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "min-h-14 items-center justify-center rounded-ui-xl transition-colors duration-100",
            // 没有影子时也要写 shadow-none：去掉影子类会重新挂载，颜色就没有过渡了
            disabled
              ? "bg-ui-bg-disabled shadow-none"
              : selected
                ? "bg-ui-brand-muted shadow-none"
                : "bg-ui-bg-surface shadow-ui-sm",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-ui-xl" />
          <Text
            className={cx(
              "text-ui-md font-semibold",
              disabled
                ? "text-ui-text-disabled"
                : selected
                  ? "text-ui-brand-text"
                  : "text-ui-text-primary",
            )}
          >
            {label}
          </Text>
          <Text
            className={cx(
              "text-ui-xs",
              disabled
                ? "text-ui-text-disabled"
                : selected
                  ? "text-ui-brand-text"
                  : "text-ui-text-tertiary",
            )}
          >
            {date}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
