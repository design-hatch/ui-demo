import { type ReactNode, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { CheckIcon, RefreshIcon } from "@/components/ui/icons";
import { cx, type IconComponent, spokenState, useColor } from "@/components/ui/lib";
import { DURATION, EASING } from "@/components/ui/motion";
import { PressLayer } from "@/components/ui/press-layer";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

export type ButtonVariant =
  "primary" | "secondary" | "elevated" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "lg" | "xl" | "sm";
/**
 * done、failed 只用于主要按钮：结果直接写在按钮上，failed 时再点就是重试。
 * done 留在页面上时，onPress 换成查看或取消，例如点“已报名”看凭证；没有可做的就不传 onPress，点了没有反应
 */
export type ButtonStatus = "idle" | "loading" | "done" | "failed";

type Look = {
  box: string;
  text: string;
  /** 图标颜色，和文字一致 */
  icon: string;
  spinner: string;
  onSolid?: boolean;
  /** 按下时换底色；没有就叠一层 bg-pressed */
  pressed?: string;
};

const LOOKS: Record<ButtonVariant | "disabled" | "disabled-ghost" | "done" | "failed", Look> = {
  primary: {
    box: "bg-ui-brand-solid",
    pressed: "bg-ui-brand-solid-pressed",
    text: "text-ui-brand-on-solid",
    icon: "brand-on-solid",
    spinner: "brand-on-solid",
    onSolid: true,
  },
  secondary: {
    box: "bg-ui-brand-muted",
    text: "text-ui-brand-text",
    icon: "brand-text",
    spinner: "border-selected",
  },
  elevated: {
    box: "bg-ui-bg-raised shadow-ui-sm",
    text: "text-ui-text-primary",
    icon: "text-primary",
    spinner: "text-secondary",
  },
  ghost: { box: "", text: "text-ui-brand-text", icon: "brand-text", spinner: "border-selected" },
  danger: {
    box: "bg-ui-error-muted",
    text: "text-ui-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
  "danger-solid": {
    box: "bg-ui-error-solid",
    pressed: "bg-ui-error-solid-pressed",
    text: "text-ui-error-on-solid",
    icon: "error-on-solid",
    spinner: "error-on-solid",
    onSolid: true,
  },
  disabled: {
    box: "bg-ui-bg-disabled",
    text: "text-ui-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  "disabled-ghost": {
    box: "",
    text: "text-ui-text-disabled",
    icon: "text-disabled",
    spinner: "text-disabled",
  },
  done: {
    box: "bg-ui-success-muted",
    text: "text-ui-success-text",
    icon: "success-text",
    spinner: "success-text",
  },
  failed: {
    box: "bg-ui-error-muted",
    text: "text-ui-error-text",
    icon: "error-text",
    spinner: "error-text",
  },
};

const SIZES = {
  lg: { box: "min-h-12", content: "px-5", text: "text-ui-lg", icon: 20 },
  xl: { box: "min-h-14", content: "px-6", text: "text-ui-lg", icon: 20 },
  sm: { box: "min-h-8", content: "px-3", text: "text-ui-sm", icon: 16 },
} as const;

export type ButtonProps = {
  /** 按钮文字。加载、完成、没成功时由调用方换成对应的话，例如“正在报名”“已报名” */
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  status?: ButtonStatus;
  disabled?: boolean;
  icon?: IconComponent;
  trailingIcon?: IconComponent;
  /** 左右留白收到 12。宽度由外面定死、又很窄时用，例如对话框里两个并排：加载时转圈和四个字才放得下 */
  tight?: boolean;
  /** 只用来排布，例如 flex-1、self-start */
  className?: string;
  testID?: string;
};

/** 按钮 Button */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  status = "idle",
  disabled = false,
  icon,
  trailingIcon: TrailingIcon,
  tight = false,
  className,
  testID,
}: ButtonProps) {
  const key = disabled
    ? variant === "ghost"
      ? "disabled-ghost"
      : "disabled"
    : status === "done" || status === "failed"
      ? status
      : variant;
  const look = LOOKS[key];
  const dimension = SIZES[size];
  const iconColor = useColor(look.icon);
  const spinnerColor = useColor(look.spinner);
  const LeadingIcon = status === "done" ? CheckIcon : status === "failed" ? RefreshIcon : icon;
  const inactive = disabled || status === "loading" || (status === "done" && !onPress);

  // 写在 Pressable 外面：按下时内容不变，不用跟着重新渲染
  const content = (
    <View
      className={cx(
        "flex-row items-center justify-center gap-2",
        tight ? "px-3" : dimension.content,
      )}
    >
      {status === "loading" && !disabled ? (
        <Spinner size={dimension.icon} color={spinnerColor} onSolid={look.onSolid} />
      ) : (
        LeadingIcon && <LeadingIcon size={dimension.icon} color={iconColor} />
      )}
      <Text className={cx("shrink py-1 text-center font-semibold", dimension.text, look.text)}>
        {label}
      </Text>
      {TrailingIcon && status === "idle" && (
        <TrailingIcon size={dimension.icon} color={iconColor} />
      )}
    </View>
  );

  return (
    <Pressable
      accessibilityRole="button"
      // 换内容时新旧两份文字会同时在，读屏只念新的
      accessibilityLabel={label}
      {...spokenState({ disabled: inactive, busy: status === "loading" })}
      disabled={inactive}
      // 32 高的按钮，点按区域扩大到 48
      hitSlop={size === "sm" ? 8 : undefined}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View className={cx("justify-center", dimension.box)}>
          {/* 底色单独一层，颜色和不透明度一起过渡，原因见 fade-layer.tsx */}
          <View
            pointerEvents="none"
            className={cx(
              "absolute inset-0 rounded-ui-full transition-[background-color,opacity]",
              // 按下和变回原样用 100，换成加载、完成、没成功用 200
              status === "idle" ? "duration-100" : "duration-200",
              // 没有底色的也要写一个颜色，只是看不见
              look.box ? "opacity-100" : "bg-ui-brand-muted opacity-0",
              pressed && look.pressed ? look.pressed : look.box,
              key !== "elevated" && "shadow-none",
            )}
          />
          {!look.pressed && <PressLayer pressed={pressed} className="rounded-ui-full" />}
          <Swap status={status}>{content}</Swap>
        </View>
      )}
    </Pressable>
  );
}

/** status 变了就原位换内容：旧的淡出，新的同时淡入，大小由新的决定 */
function Swap({ status, children }: { status: ButtonStatus; children: ReactNode }) {
  const [shown, setShown] = useState<{
    id: number;
    status: ButtonStatus;
    children: ReactNode;
    old?: { id: number; children: ReactNode };
  }>({ id: 0, status, children });
  if (children !== shown.children) {
    const { id, old } = shown;
    setShown(
      status === shown.status
        ? { id, status, children, old }
        : { id: id + 1, status, children, old: { id, children: shown.children } },
    );
  }
  const clear = () => setShown(({ old: _, ...rest }) => rest);

  return (
    <>
      {shown.old && (
        <Layer key={shown.old.id} leaving onGone={clear}>
          {shown.old.children}
        </Layer>
      )}
      <Layer key={shown.id} fadeIn={shown.id > 0}>
        {shown.children}
      </Layer>
    </>
  );
}

function Layer({
  fadeIn = false,
  leaving = false,
  onGone,
  children,
}: {
  fadeIn?: boolean;
  leaving?: boolean;
  onGone?: () => void;
  children: ReactNode;
}) {
  const progress = useSharedValue(fadeIn ? 0 : 1);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  useEffect(() => {
    if (leaving) {
      progress.set(
        withTiming(0, { duration: DURATION.fast, easing: EASING.exit }, (finished) => {
          if (finished && onGone) scheduleOnRN(onGone);
        }),
      );
    } else if (fadeIn) {
      progress.set(withTiming(1, { duration: DURATION.normal, easing: EASING.enter }));
    }
    // onGone 每次渲染都是新的，不能让它把淡出从头再放一遍
  }, [leaving, fadeIn, progress]);
  return <Animated.View style={[leaving && styles.leaving, fade]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  // 不占位置，在按钮正中间淡出
  leaving: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, justifyContent: "center" },
});
