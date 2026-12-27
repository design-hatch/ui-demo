import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, type ButtonProps } from "@/components/ui/button";
import { FadeLayer } from "@/components/ui/fade-layer";
import { FloatingBar } from "@/components/ui/parts/floating-bar";
import { useKeyboardOverlap } from "@/components/ui/keyboard";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { usePresence } from "@/components/ui/motion";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";
import { useSides } from "@/components/ui/use-sides";

/** 和 Button 一样写，大小、宽度和左右留白由操作栏决定 */
type PrimaryAction = Omit<ButtonProps, "size" | "tight" | "className">;
/** 主要按钮在加载时，它跟着禁用 */
type SecondaryAction = Omit<PrimaryAction, "variant" | "status">;

export type BottomBarItemProps = {
  icon: IconComponent;
  /** 始终显示，尽量两个字 */
  label: string;
  onPress?: () => void;
  /** 删除这类危险操作，用红色，放在最后一项 */
  danger?: boolean;
  disabled?: boolean;
};

type Confirm = {
  /** 写明删几项，例如“删除这 3 项？” */
  title: string;
  /** 能不能恢复 */
  description?: string;
  /** 默认是实心红的确认按钮 */
  primary: PrimaryAction;
  onCancel: () => void;
};

export type BottomBarProps = {
  /** 内容会滚到它下面：加上底色和上边缘的影子。说明加按钮、批量选择本来就有底色，不用传 */
  covering?: boolean;
  /** 放在白色页面上：遮住内容时底色跟着换成白色 */
  surface?: boolean;
  /** 弹出键盘时停在键盘上面。要让键盘盖住，或者外面已经让开了键盘，就关掉 */
  avoidKeyboard?: boolean;
  /** 只用来排布。盖在内容上面：absolute inset-x-0 bottom-0 */
  className?: string;
  testID?: string;
} & (
  | { variant?: "single"; primary: PrimaryAction }
  /** double 是左右两个，stacked 是上下两个 */
  | { variant: "double" | "stacked"; primary: PrimaryAction; secondary: SecondaryAction }
  /** 图标加按钮：左边最多两个图标 */
  | { variant: "tools"; items: readonly BottomBarItemProps[]; primary: PrimaryAction }
  /** 说明加按钮：价格、名额、已选的日期这类做决定要看的信息 */
  | { variant: "info"; title: string; description?: string; primary: PrimaryAction }
  /** 批量选择：悬浮的一条，代替底部标签栏。传了 confirm 就原位换成确认 */
  | { variant: "select"; items: readonly BottomBarItemProps[]; confirm?: Confirm }
);

/** 操作栏自己在按钮下面留的空 */
const PADDING = { single: 4, double: 4, stacked: 4, tools: 4, info: 14, select: 8 } as const;

/** 底部操作栏 BottomBar：固定在页面底部，放当前页面的主要操作，一级页面不用。自己让出底部安全区 */
export function BottomBar(props: BottomBarProps) {
  const { covering = false, surface = false, avoidKeyboard = true, className, testID } = props;
  const variant = props.variant ?? "single";
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(ref, avoidKeyboard);
  // 按钮下面至少留 16：没有底部安全区的机型，或者停在键盘上面时
  const rest = 16 - PADDING[variant];
  // 批量选择的底色在悬浮的那一条上
  const filled = variant === "info" || (covering && variant !== "select");

  return (
    <View
      ref={ref}
      testID={testID}
      // 批量选择是悬浮的，两边和下面的空处留给内容
      pointerEvents={variant === "select" ? "box-none" : "auto"}
      style={{
        ...sides,
        paddingBottom: keyboard > 0 ? keyboard + rest : Math.max(insets.bottom, rest),
      }}
      className={className}
    >
      <FadeLayer
        visible={filled}
        // 影子朝上，主题里没有朝上的，只取它的颜色和模糊
        className={
          variant === "info"
            ? "rounded-t-ui-3xl bg-ui-bg-surface shadow-[0_-4px_16px_var(--ui-shadow-sm-color)]"
            : cx(
                "shadow-[0_0_10px_var(--ui-shadow-sm-color)]",
                surface ? "bg-ui-bg-surface" : "bg-ui-bg-page",
              )
        }
      />
      <Content {...props} />
    </View>
  );
}

function Content(props: BottomBarProps) {
  switch (props.variant) {
    case "double":
      return (
        <View className="flex-row items-center gap-3 px-4 pb-1 pt-3">
          <Button
            {...props.secondary}
            variant="elevated"
            disabled={props.secondary.disabled || props.primary.status === "loading"}
            tight
            className="max-w-28 shrink-0 grow-[1000]"
          />
          {/* 和别的东西并排的都用 tight。“没成功，点这里重试”放进一行要 198：左边宽 112，
              320 宽的手机上不够时先缩左边 */}
          <Button {...props.primary} tight className="shrink grow basis-[198px]" />
        </View>
      );
    case "stacked":
      return (
        <View className="gap-2 px-4 pb-1 pt-3">
          <Button {...props.primary} size="xl" />
          <Button
            {...props.secondary}
            variant="ghost"
            disabled={props.secondary.disabled || props.primary.status === "loading"}
          />
        </View>
      );
    case "tools":
      return (
        <View className="flex-row items-center gap-3 px-4 pb-1 pt-2">
          <View className="flex-row gap-1">
            {props.items.map((item) => (
              <BottomBarItem key={item.label} {...item} className="w-13" />
            ))}
          </View>
          <Button {...props.primary} tight className="flex-1" />
        </View>
      );
    case "info":
      return (
        <View className="flex-row items-center gap-4 px-4 py-3.5">
          <View className="shrink grow">
            <Text numberOfLines={1} className="text-ui-xl font-semibold text-ui-text-primary">
              {props.title}
            </Text>
            {props.description !== undefined && (
              <Text numberOfLines={1} className="text-ui-xs text-ui-text-secondary">
                {props.description}
              </Text>
            )}
          </View>
          {/* 按钮宽 200。说明放不下时先缩按钮，缩到 128 才缩说明 */}
          <Button {...props.primary} tight className="w-50 min-w-32 shrink-[1000]" />
        </View>
      );
    case "select":
      return <Select items={props.items} confirm={props.confirm} />;
    default:
      return (
        <View className="px-4 pb-1 pt-3">
          <Button {...props.primary} size="xl" />
        </View>
      );
  }
}

/** 批量选择和它的确认：在原位一个淡出、一个淡入，都贴着底边 */
function Select({ items, confirm }: { items: readonly BottomBarItemProps[]; confirm?: Confirm }) {
  const bar = usePresence(!confirm);
  const card = usePresence(confirm !== undefined);
  // 淡出时沿用最后一次的内容：使用方关掉确认时会同时清掉它
  const [content, setContent] = useState(confirm);
  if (confirm && content !== confirm) setContent(confirm);

  return (
    <View pointerEvents="box-none" className="px-4 pb-2">
      <View pointerEvents="box-none">
        {bar.mounted && (
          <Layer leaving={confirm !== undefined} progress={bar.progress}>
            <FloatingBar>
              {items.map((item) => (
                <BottomBarItem key={item.label} {...item} className="flex-1" />
              ))}
            </FloatingBar>
          </Layer>
        )}
        {card.mounted && content && (
          <Layer leaving={!confirm} progress={card.progress}>
            <View className="gap-3 rounded-ui-3xl bg-ui-bg-raised p-4 shadow-ui-lg">
              <View>
                <Text
                  accessibilityRole="header"
                  className="text-ui-lg font-semibold text-ui-text-primary"
                >
                  {content.title}
                </Text>
                {content.description !== undefined && (
                  <Text className="text-ui-sm text-ui-text-secondary">{content.description}</Text>
                )}
              </View>
              <View className="flex-row gap-3">
                <Button
                  variant="secondary"
                  label="取消"
                  onPress={content.onCancel}
                  disabled={content.primary.status === "loading"}
                  className="flex-1"
                />
                <Button variant="danger-solid" {...content.primary} className="flex-1" />
              </View>
            </View>
          </Layer>
        )}
      </View>
    </View>
  );
}

function Layer({
  leaving,
  progress,
  children,
}: {
  leaving: boolean;
  progress: SharedValue<number>;
  children: ReactNode;
}) {
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <Animated.View
      // 正在离开的不占位置，也不能再点
      pointerEvents={leaving ? "none" : "auto"}
      style={[leaving && { position: "absolute", left: 0, right: 0, bottom: 0 }, fade]}
    >
      {children}
    </Animated.View>
  );
}

/** 操作栏里的一项 BottomBarItem */
function BottomBarItem({
  icon: Icon,
  label,
  onPress,
  danger = false,
  disabled = false,
  className,
}: BottomBarItemProps & { className: string }) {
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-primary");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={className}
    >
      {({ pressed }) => (
        <View className="min-h-13 items-center justify-center gap-0.5">
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          <Icon size={24} color={iconColor} />
          <Text
            numberOfLines={1}
            className={cx(
              "text-ui-2xs font-medium",
              disabled
                ? "text-ui-text-disabled"
                : danger
                  ? "text-ui-error-text"
                  : "text-ui-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
