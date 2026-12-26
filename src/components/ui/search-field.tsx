import { type ComponentRef, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { fieldBackground, FieldOutline, type InputProps } from "@/components/ui/field";
import { CircleXIcon, SearchIcon } from "@/components/ui/icons";
import { useAutoFocus } from "@/components/ui/keyboard";
import { cx, useColor } from "@/components/ui/lib";
import { usePresence } from "@/components/ui/motion";
import { Text, TextInput } from "@/components/ui/text";

/** 按键盘上的“搜索”时调用 onSubmitEditing */
export type SearchFieldProps = InputProps & {
  value: string;
  onChangeText?: (value: string) => void;
  /** 点“取消”时先清空文字、收起键盘，再调用它，用来退出搜索 */
  onCancel?: () => void;
  /** 旁边已经有返回时关掉，不再显示“取消” */
  cancelable?: boolean;
  disabled?: boolean;
  /** 放在白色页面上：改用凹陷底色，不加影子 */
  sunken?: boolean;
  className?: string;
};

/** 搜索框 SearchField：输入时右侧显示清除和取消 */
export function SearchField({
  value,
  onChangeText,
  onCancel,
  cancelable = true,
  disabled = false,
  sunken,
  className,
  placeholder = "搜索",
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  ...input
}: SearchFieldProps) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const autoFocus = useAutoFocus(ref, wantsFocus);
  const [focused, setFocused] = useState(false);
  const cancel = usePresence(focused && cancelable);
  const cancelWidth = useSharedValue(0);
  const reveal = useAnimatedStyle(() => ({
    width: cancel.progress.get() * cancelWidth.get(),
    opacity: cancel.progress.get(),
  }));
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const placeholderColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const caretColor = useColor("border-focus");

  return (
    <View className={cx("flex-row", className)}>
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={() => ref.current?.focus()}
        className={cx(
          "min-h-12 flex-1 flex-row items-center gap-2 rounded-ui-full px-4",
          fieldBackground({ disabled, sunken }),
        )}
      >
        <SearchIcon size={20} color={iconColor} />
        <TextInput
          accessibilityRole="search"
          accessibilityLabel={placeholder}
          returnKeyType="search"
          autoCapitalize="none"
          {...input}
          ref={ref}
          autoFocus={autoFocus}
          accessibilityState={{ disabled }}
          editable={!disabled}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor}
          selectionColor={caretColor}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className={cx(
            "min-h-12 flex-1 p-0 text-ui-lg",
            disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
          )}
        />
        {value !== "" && !disabled && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="清除"
            hitSlop={14}
            onPress={() => {
              onChangeText?.("");
              ref.current?.focus();
            }}
          >
            <CircleXIcon size={20} color={iconColor} />
          </Pressable>
        )}
        <FieldOutline active={focused} className="rounded-ui-full" />
      </Pressable>
      {cancel.mounted && (
        <Animated.View style={[{ flexDirection: "row", overflow: "hidden" }, reveal]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="取消"
            onLayout={(event) => cancelWidth.set(event.nativeEvent.layout.width)}
            onPress={() => {
              onChangeText?.("");
              ref.current?.blur();
              onCancel?.();
            }}
            className="absolute inset-y-0 left-0 justify-center pl-3"
          >
            {({ pressed }) => (
              <Text
                numberOfLines={1}
                className={cx(
                  "text-ui-lg text-ui-brand-text transition-opacity duration-100",
                  pressed ? "opacity-60" : "opacity-100",
                )}
              >
                取消
              </Text>
            )}
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}
