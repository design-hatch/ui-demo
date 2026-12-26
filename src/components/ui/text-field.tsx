import { Pressable, View } from "react-native";
import { InputField, type InputFieldProps } from "@/components/ui/field";
import { CheckIcon, CloseIcon, ExpandIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

export type TextFieldProps = InputFieldProps & {
  /** 已通过校验，右侧显示勾 */
  ok?: boolean;
  icon?: IconComponent;
  /** 填手机号时左边的区号，例如“+86”，点按时打开选择器 */
  areaCode?: { value: string; onPress: () => void };
  /** 右侧的文字操作，例如“获取验证码” */
  action?: { label: string; onPress: () => void; disabled?: boolean };
};

/** 文本框 TextField：没填时标签在中间，填写后缩到上方 */
export function TextField({
  ok = false,
  icon: LeadingIcon,
  areaCode,
  action,
  ...field
}: TextFieldProps) {
  const { label, value, onChangeText, error, disabled = false, readOnly = false } = field;
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const successColor = useColor("success-text");

  return (
    <InputField
      {...field}
      leading={
        <>
          {LeadingIcon && <LeadingIcon size={20} color={iconColor} />}
          {areaCode && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`区号 ${areaCode.value}`}
              accessibilityState={{ disabled: disabled || readOnly }}
              disabled={disabled || readOnly}
              hitSlop={{ top: 18, bottom: 18, left: 16, right: 6 }}
              onPress={areaCode.onPress}
            >
              {({ pressed }) => (
                <View className="flex-row items-center gap-1.5">
                  <View
                    className={cx(
                      "flex-row items-center gap-1.5 transition-opacity duration-100",
                      pressed ? "opacity-60" : "opacity-100",
                    )}
                  >
                    <Text
                      className={cx(
                        "text-ui-lg",
                        disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
                      )}
                    >
                      {areaCode.value}
                    </Text>
                    <ExpandIcon size={16} color={iconColor} />
                  </View>
                  <View className="h-5 w-px bg-ui-border-default" />
                </View>
              )}
            </Pressable>
          )}
        </>
      }
      trailing={(focused) => (
        <>
          {focused && value !== "" && !disabled && !readOnly ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`清空${label}`}
              hitSlop={14}
              onPress={() => onChangeText?.("")}
            >
              <CloseIcon size={20} color={iconColor} />
            </Pressable>
          ) : (
            ok && !error && <CheckIcon size={20} color={successColor} />
          )}
          {action && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: disabled || action.disabled }}
              disabled={disabled || action.disabled}
              hitSlop={14}
              onPress={action.onPress}
            >
              {({ pressed }) => (
                <Text
                  className={cx(
                    "text-ui-md transition-opacity duration-100",
                    disabled
                      ? "font-medium text-ui-text-disabled"
                      : action.disabled
                        ? "text-ui-text-secondary"
                        : "font-medium text-ui-brand-text",
                    pressed ? "opacity-60" : "opacity-100",
                  )}
                >
                  {action.label}
                </Text>
              )}
            </Pressable>
          )}
        </>
      )}
    />
  );
}
