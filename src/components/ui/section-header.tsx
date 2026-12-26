import { Pressable, View } from "react-native";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronRightIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

export type SectionHeaderProps = {
  title: string;
  /** 右侧最多一个操作。传 icon 就只显示图标，label 给读屏用；不传是文字加箭头，例如“全部” */
  action?: {
    label: string;
    onPress: () => void;
    icon?: IconComponent;
    /** 不是打开更多内容的，传 false 去掉箭头，例如“修改” */
    chevron?: boolean;
    /** 暂时不能点，例如正在提交时的“修改” */
    disabled?: boolean;
  };
  /** 只用来排布，例如 mx-4 */
  className?: string;
  testID?: string;
};

/** 区块标题 SectionHeader：放在一段内容的上面，说明这一段是什么。设置这类成组的列表用 ListGroup 的 title */
export function SectionHeader({ title, action, className, testID }: SectionHeaderProps) {
  const color = useColor(action?.disabled ? "text-disabled" : "text-secondary");
  return (
    <View testID={testID} className={cx("min-h-8 flex-row items-center gap-2", className)}>
      <Text
        accessibilityRole="header"
        className="flex-1 text-ui-xl font-semibold text-ui-text-primary"
      >
        {title}
      </Text>
      {action?.icon && (
        <IconButton
          size="sm"
          icon={action.icon}
          label={action.label}
          disabled={action.disabled}
          onPress={action.onPress}
        />
      )}
      {action && !action.icon && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}，${action.label}`}
          accessibilityState={{ disabled: action.disabled }}
          disabled={action.disabled}
          // 高 32，点按区域扩大到 48
          hitSlop={8}
          onPress={action.onPress}
        >
          {({ pressed }) => (
            <View className="min-h-8 flex-row items-center gap-0.5">
              {/* 文字要和内容的右边对齐，所以按下的底色往两边多出一点 */}
              <PressLayer pressed={pressed} className="-inset-x-2 rounded-ui-full" />
              <Text
                className={cx(
                  "text-ui-md",
                  action.disabled ? "text-ui-text-disabled" : "text-ui-text-secondary",
                )}
              >
                {action.label}
              </Text>
              {action.chevron !== false && <ChevronRightIcon size={16} color={color} />}
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}
