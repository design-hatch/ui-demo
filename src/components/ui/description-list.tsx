import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { ChevronRightIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

/** 描述列表 DescriptionList：成对写出名称和内容，只看不改；能改的用列表项 */
export function DescriptionList({
  plain = false,
  className,
  children,
}: {
  /** 放进弹层时打开：去掉底色、影子和左右的留白 */
  plain?: boolean;
  /** 只用来排布 */
  className?: string;
  children: ReactNode;
}) {
  return (
    <View
      className={cx(
        "py-2",
        !plain && "rounded-ui-2xl bg-ui-bg-surface px-4 shadow-ui-sm",
        className,
      )}
    >
      {children}
    </View>
  );
}

export type DescriptionItemProps = {
  label: string;
  value: string;
  /** inline 左右排，内容最多两行；更长的用 stacked 上下排 */
  layout?: "inline" | "stacked";
  /** 能复制或能点开的才传：尾部多一个图标，整行都能点 */
  action?: {
    /** 点了会怎样，读屏会念，例如“复制” */
    label: string;
    onPress: () => void;
    /** 默认是向右的箭头，表示能点开；复制用 icons.tsx 里的 CopyIcon */
    icon?: IconComponent;
  };
  testID?: string;
};

/** 描述项 DescriptionItem：放进 DescriptionList */
export function DescriptionItem({
  label,
  value,
  layout = "inline",
  action,
  testID,
}: DescriptionItemProps) {
  const iconColor = useColor("text-secondary");
  const inline = layout === "inline";
  const Icon = action && (action.icon ?? ChevronRightIcon);

  const row = (pressed: boolean) => (
    <View className={cx("py-2", inline ? "flex-row gap-4" : "gap-1")}>
      <Text className={cx("text-ui-lg text-ui-text-secondary", inline && "max-w-[50%]")}>
        {label}
      </Text>
      <View
        className={cx(
          "flex-row items-center gap-2 transition-opacity duration-100",
          inline && "flex-1",
          pressed ? "opacity-60" : "opacity-100",
        )}
      >
        <Text
          numberOfLines={inline ? 2 : undefined}
          className={cx("flex-1 text-ui-lg text-ui-text-primary", inline && "text-right")}
        >
          {value}
        </Text>
        {Icon && <Icon size={20} color={iconColor} />}
      </View>
    </View>
  );
  const spoken = `${label}，${value}`;

  if (!action) {
    return (
      <View accessible accessibilityLabel={spoken} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint={action.label}
      // 一行高 40，点按区域扩大到 48
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={action.onPress}
      testID={testID}
    >
      {({ pressed }) => row(pressed)}
    </Pressable>
  );
}
