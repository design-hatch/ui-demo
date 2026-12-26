import { Field, type FieldProps, isCollapsed } from "@/components/ui/field";
import { CollapseIcon, ExpandIcon } from "@/components/ui/icons";
import { cx, type IconComponent, spokenState, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

export type SelectFieldProps = FieldProps & {
  /** 选好的内容，直接显示出来；没选时传空字符串 */
  value: string;
  /** 点按时调用，由使用方打开选择器或日历 */
  onPress?: () => void;
  /** 选择器正开着 */
  open?: boolean;
  placeholder?: string;
  /** 代替箭头的图标，例如日期用日历、地点用定位 */
  icon?: IconComponent;
  testID?: string;
};

/** 选择框 SelectField：样子和文本框一样，点按后从底部弹出选择器，不弹出键盘 */
export function SelectField({
  value,
  onPress,
  open = false,
  placeholder = "请选择",
  icon,
  ...field
}: SelectFieldProps) {
  const { label, helper, error, disabled = false } = field;
  const empty = value === "";
  const collapsed = isCollapsed({ empty, active: open, error, disabled, placeholder });
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const Icon = icon ?? (open ? CollapseIcon : ExpandIcon);

  return (
    <Field
      {...field}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={error ?? helper}
      {...spokenState({ disabled, expanded: open }, value || placeholder)}
      onPress={onPress}
      collapsed={collapsed}
      active={open}
      trailing={<Icon size={20} color={iconColor} />}
    >
      {!collapsed && (
        <Text
          className={cx(
            "text-ui-lg",
            disabled
              ? "text-ui-text-disabled"
              : empty
                ? "text-ui-text-tertiary"
                : "text-ui-text-primary",
          )}
        >
          {value || placeholder}
        </Text>
      )}
    </Field>
  );
}
