import { View } from "react-native";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

export type TagVariant = "subtle" | "outline";
export type TagTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const TONES: Record<TagTone, { subtle: string; outline: string; text: string; icon: string }> = {
  neutral: {
    subtle: "bg-ui-bg-disabled",
    outline: "border-ui-border-strong",
    text: "text-ui-text-secondary",
    icon: "text-secondary",
  },
  brand: {
    subtle: "bg-ui-brand-muted",
    outline: "border-ui-brand-text",
    text: "text-ui-brand-text",
    icon: "brand-text",
  },
  success: {
    subtle: "bg-ui-success-muted",
    outline: "border-ui-success-text",
    text: "text-ui-success-text",
    icon: "success-text",
  },
  warning: {
    subtle: "bg-ui-warning-muted",
    outline: "border-ui-warning-text",
    text: "text-ui-warning-text",
    icon: "warning-text",
  },
  error: {
    subtle: "bg-ui-error-muted",
    outline: "border-ui-error-text",
    text: "text-ui-error-text",
    icon: "error-text",
  },
  info: {
    subtle: "bg-ui-info-muted",
    outline: "border-ui-info-text",
    text: "text-ui-info-text",
    icon: "info-text",
  },
};

export type TagProps = {
  label: string;
  /** subtle 是浅底，outline 是描边 */
  variant?: TagVariant;
  tone?: TagTone;
  icon?: IconComponent;
  /** 只用来排布，例如 self-center */
  className?: string;
};

/** 标签 Tag：只用来标注状态或分类，不可点击。可点击的筛选用筛选标签 */
export function Tag({
  label,
  variant = "subtle",
  tone = "neutral",
  icon: Icon,
  className,
}: TagProps) {
  const look = TONES[tone];
  const iconColor = useColor(look.icon);
  return (
    // 外面套一层：容器把这一层拉宽、拉高时，里面的标签还是自己的大小；放不下时文字末尾变省略号
    <View className={cx("flex-row items-start", className)}>
      <View
        className={cx(
          "min-h-6 shrink flex-row items-center gap-1 rounded-ui-full",
          // 描边画在里面，左右各让出 1，两种样式一样宽
          variant === "outline" ? cx("border px-[7px]", look.outline) : cx("px-2", look.subtle),
        )}
      >
        {Icon && <Icon size={12} color={iconColor} />}
        <Text numberOfLines={1} className={cx("shrink text-ui-xs font-medium", look.text)}>
          {label}
        </Text>
      </View>
    </View>
  );
}
