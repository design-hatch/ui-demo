import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Pressable, type PressableProps, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useAutoFocus } from "@/components/ui/keyboard";
import { cx, useColor } from "@/components/ui/lib";
import { move } from "@/components/ui/motion";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text, TextInput } from "@/components/ui/text";

// 几种输入框共用的部分：框、标签、描边、说明。文本框、密码框、选择框用 Field，
// 多行文本、搜索框、验证码的结构不同，只取其中的几样。

/** 系统输入框的属性原样传下去；这里列出的由组件自己管 */
export type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

/** 几种框都有的属性 */
export type FieldProps = {
  label: string;
  /** 框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  error?: string;
  disabled?: boolean;
  /** 没填时右侧的要求，例如“必填” */
  requirement?: string;
  /** 放在白色面板或对话框里：改用凹陷底色，不加影子 */
  sunken?: boolean;
  className?: string;
};

type FieldState = {
  /** 正在填或正在选 */
  active: boolean;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** 在凹陷底色上：字深一档才看得清 */
  sunken?: boolean;
};

/**
 * 框的底色。只读用凹陷底色，和 sunken 一样。
 * 没有阴影时也要写 shadow-none：阴影类带变量，去掉它会让里面的输入框重新挂载、丢掉焦点
 */
export function fieldBackground({ disabled, sunken }: { disabled?: boolean; sunken?: boolean }) {
  return disabled
    ? "bg-ui-bg-disabled shadow-none"
    : sunken
      ? "bg-ui-bg-sunken shadow-none"
      : "bg-ui-bg-surface shadow-ui-sm";
}

/** 没填时标签当作提示文字，留在原位。出错和禁用时，如果有提示文字就让出位置给它 */
export function isCollapsed({
  empty,
  active,
  error,
  disabled,
  placeholder,
}: FieldState & { empty: boolean; placeholder?: string }) {
  return empty && !active && !((error || disabled) && placeholder);
}

/** 描边画在框里面，变粗时内容不会跟着动。放在内容后面，圆角和框一致 */
export function FieldOutline({
  active,
  error = false,
  className = "rounded-ui-xl",
}: {
  active: boolean;
  error?: boolean;
  className?: string;
}) {
  // 两种描边各画一层，淡入淡出时颜色不会变脏
  const layer = (visible: boolean, border: string) => (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 transition-opacity duration-100",
        visible ? "opacity-100" : "opacity-0",
        border,
        className,
      )}
    />
  );
  return (
    <>
      {layer(active && !error, "border-2 border-ui-border-focus")}
      {layer(error, "border-[1.5px] border-ui-error-text")}
    </>
  );
}

/** 大字是 16，缩小后是 12 */
const SMALL = 12 / 16;

/**
 * 会缩到上面的标签。移动时缩放大字，停下来换成真正的 12 号字，所以有两份，同一时刻只看得到一份。
 * offset 是标签留在原位时离顶部多远
 */
export function FieldLabel({
  label,
  collapsed,
  offset = 0,
  active,
  error,
  disabled,
  readOnly,
  sunken,
}: FieldState & { label: string; collapsed: boolean; offset?: number }) {
  const progress = useSharedValue(collapsed ? 0 : 1);
  useEffect(() => {
    progress.set(move(collapsed ? 0 : 1, "fast"));
  }, [collapsed, progress]);

  const small = useAnimatedStyle(() => ({ opacity: progress.get() === 1 ? 1 : 0 }));
  const large = useAnimatedStyle(() => ({
    opacity: progress.get() === 1 ? 0 : 1,
    transform: [
      { translateY: (1 - progress.get()) * offset },
      { scale: 1 - (1 - SMALL) * progress.get() },
    ],
  }));

  const color = disabled
    ? "text-ui-text-disabled"
    : error
      ? "text-ui-error-text"
      : active
        ? "text-ui-brand-text"
        : readOnly || sunken
          ? "text-ui-text-secondary"
          : "text-ui-text-tertiary";
  const text = (size: string, numberOfLines?: number) => (
    <Text
      accessible={false}
      importantForAccessibility="no"
      numberOfLines={numberOfLines}
      className={cx("transition-colors duration-100", size, color)}
    >
      {label}
    </Text>
  );
  return (
    <>
      <Animated.View style={small}>{text("text-ui-xs", collapsed ? 1 : undefined)}</Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, transformOrigin: "left top" },
          large,
        ]}
      >
        {text("text-ui-lg", 1)}
      </Animated.View>
    </>
  );
}

/** 没填时右侧的“必填”“选填” */
export function FieldRequirement({ sunken, children }: { sunken?: boolean; children: string }) {
  return (
    <Text className={cx("text-ui-xs", sunken ? "text-ui-text-secondary" : "text-ui-text-tertiary")}>
      {children}
    </Text>
  );
}

/** 框下面的一行：说明，出错时换成错误文字 */
export function FieldNote({
  helper,
  error,
  disabled = false,
  className = "px-1",
}: Pick<FieldProps, "helper" | "error" | "disabled" | "className">) {
  const note = error ?? helper;
  if (!note) return null;
  return (
    <View className={cx("flex-row gap-1", className)} accessibilityLiveRegion="polite">
      {error && (
        <View className="pt-0.5">
          <StatusIcon tone="error" size={16} />
        </View>
      )}
      <Text
        className={cx(
          "flex-1 text-ui-sm",
          disabled
            ? "text-ui-text-disabled"
            : error
              ? "text-ui-error-text"
              : "text-ui-text-secondary",
        )}
      >
        {note}
      </Text>
    </View>
  );
}

/** 高 60 的框：左边 leading，中间标签和内容，右边填写要求和 trailing。其余属性传给可点的那一块 */
export function Field({
  label,
  hideLabel = false,
  collapsed,
  active,
  helper,
  error,
  disabled = false,
  readOnly = false,
  requirement,
  sunken = false,
  leading,
  trailing,
  children,
  className,
  ...pressable
}: FieldProps &
  FieldState & {
    collapsed: boolean;
    hideLabel?: boolean;
    leading?: ReactNode;
    trailing?: ReactNode;
    children: ReactNode;
  } & Omit<PressableProps, "children" | "className" | "style" | "disabled">) {
  return (
    <View className={cx("gap-1.5", className)}>
      <Pressable
        {...pressable}
        disabled={disabled || readOnly}
        className={cx(
          "min-h-[60px] flex-row items-center gap-3 rounded-ui-xl px-4 py-2",
          fieldBackground({ disabled, sunken: sunken || readOnly }),
        )}
      >
        {leading}
        {/* 有标签时固定留出两行的高度，标签在 42 里上移，框不会跟着动 */}
        <View className={cx("flex-1 justify-center", !hideLabel && "min-h-[42px]")}>
          {!hideLabel && (
            <FieldLabel
              label={label}
              collapsed={collapsed}
              offset={9}
              active={active}
              error={error}
              disabled={disabled}
              readOnly={readOnly}
              sunken={sunken}
            />
          )}
          {children}
        </View>
        {requirement && collapsed && (
          <FieldRequirement sunken={sunken}>{requirement}</FieldRequirement>
        )}
        {trailing}
        <FieldOutline active={active} error={Boolean(error)} />
      </Pressable>
      <FieldNote helper={helper} error={error} disabled={disabled} />
    </View>
  );
}

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type FieldRef = { focus: () => void };

export type InputFieldProps = InputProps &
  FieldProps & {
    ref?: Ref<FieldRef>;
    value: string;
    onChangeText?: (value: string) => void;
    readOnly?: boolean;
    /** 不显示标签，例如对话框里标题已经说明了要填什么；读屏仍会念出来 */
    hideLabel?: boolean;
  };

/** 单行输入：文本框和密码框都是它，只有左右两边放的东西不同 */
export function InputField({
  ref: outerRef,
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled = false,
  readOnly = false,
  requirement,
  sunken,
  hideLabel = false,
  className,
  leading,
  trailing,
  placeholder,
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  ...input
}: InputFieldProps & {
  leading?: ReactNode;
  trailing?: (focused: boolean) => ReactNode;
}) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(outerRef, () => ({ focus: () => ref.current?.focus() }), []);
  const autoFocus = useAutoFocus(ref, wantsFocus);
  const [focused, setFocused] = useState(false);
  const editable = !disabled && !readOnly;
  const collapsed = isCollapsed({
    empty: value === "",
    active: focused,
    error,
    disabled,
    placeholder,
  });
  const placeholderColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const caretColor = useColor("border-focus");

  return (
    <Field
      accessible={false}
      onPress={() => ref.current?.focus()}
      label={label}
      hideLabel={hideLabel}
      collapsed={collapsed}
      active={focused}
      helper={helper}
      error={error}
      disabled={disabled}
      readOnly={readOnly}
      requirement={requirement}
      sunken={sunken}
      leading={leading}
      trailing={trailing?.(focused)}
      className={className}
    >
      {/* 标签在中间时，输入框透明地盖在上面，点按、自动填充和读屏都照常 */}
      <TextInput
        {...input}
        ref={ref}
        autoFocus={autoFocus}
        accessibilityLabel={label}
        accessibilityState={{ disabled: !editable }}
        accessibilityHint={error ?? helper}
        editable={editable}
        value={value}
        onChangeText={onChangeText}
        placeholder={collapsed && !hideLabel ? undefined : placeholder}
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
          "p-0 text-ui-lg",
          collapsed && !hideLabel ? "absolute inset-0" : "min-h-6",
          disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
        )}
      />
    </Field>
  );
}
