import { Pressable, View } from "react-native";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";

export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary" | "media";
export type IconButtonSize = "lg" | "sm";

/** pressed 是按下时叠在底色上面的一层 */
const LOOKS: Record<IconButtonVariant, { box: string; icon: string; pressed: string }> = {
  ghost: { box: "", icon: "text-primary", pressed: "bg-ui-bg-pressed" },
  subtle: { box: "bg-ui-brand-muted", icon: "brand-text", pressed: "bg-ui-bg-pressed" },
  elevated: {
    box: "bg-ui-bg-raised shadow-ui-sm",
    icon: "text-primary",
    pressed: "bg-ui-bg-pressed",
  },
  primary: {
    box: "bg-ui-brand-solid",
    icon: "brand-on-solid",
    pressed: "bg-ui-brand-solid-pressed",
  },
  // 画面上：盖在照片和相机画面上，按下时再压暗一层
  media: {
    box: "bg-ui-bg-media-overlay",
    icon: "text-on-media",
    pressed: "bg-ui-bg-media-overlay",
  },
};

export type IconButtonProps = {
  icon: IconComponent;
  /** 无障碍名称，说清这个按钮做什么。带红点时把红点的意思也写进去，例如“通知，有新消息” */
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  /** 只用来排布，例如 self-end */
  className?: string;
  testID?: string;
} & (
  | {
      variant?: "ghost";
      size?: "lg";
      /** 红点：有新消息时用，不写数量。只有 48 的透明按钮可以带 */
      dot?: boolean;
    }
  | { variant?: IconButtonVariant; size?: IconButtonSize; dot?: false }
);

/** 图标按钮 IconButton：只在图标含义明确时使用。lg 是 48，sm 是 32 */
export function IconButton({
  icon: Icon,
  label,
  onPress,
  variant = "ghost",
  size = "lg",
  disabled = false,
  dot = false,
  className,
  testID,
}: IconButtonProps) {
  const look = LOOKS[variant];
  // 画面上的按钮禁用时底色不变，只把图标变淡
  const faded = disabled && variant === "media";
  const greyed = disabled && !faded;
  const color = useColor(greyed ? "text-disabled" : look.icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      // 32 的按钮，点按区域扩大到 48
      hitSlop={size === "sm" ? 8 : undefined}
      onPress={onPress}
      testID={testID}
      className={cx(size === "lg" ? "h-12 w-12" : "h-8 w-8", className)}
    >
      {({ pressed }) => (
        <View
          // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
          collapsable={false}
          className={cx(
            "flex-1 items-center justify-center rounded-ui-full",
            greyed ? variant !== "ghost" && "bg-ui-bg-disabled" : look.box,
            (greyed || variant !== "elevated") && "shadow-none",
          )}
        >
          <View
            pointerEvents="none"
            className={cx(
              "absolute inset-0 rounded-ui-full transition-opacity duration-100",
              look.pressed,
              pressed ? "opacity-100" : "opacity-0",
            )}
          />
          <View className={cx(faded && "opacity-40")}>
            <Icon size={size === "lg" ? 24 : 20} color={color} />
            {dot && (
              <View className="absolute -top-[3px] left-3 h-3.5 w-3.5 rounded-ui-full border-2 border-ui-bg-page bg-ui-error-solid" />
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}
