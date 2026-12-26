import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { Image, type ImageSourcePropType, Pressable, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { CheckIcon, ChevronRightIcon, ImageIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { useRowActions } from "@/components/ui/row-actions";
import { Text } from "@/components/ui/text";

/** 分割线从文字开始：前面没有东西用 inset，图标用 inset-icon，头像、小图和支付方式标志用 inset-avatar */
export type DividerInset = "full" | "inset" | "inset-icon" | "inset-avatar" | "inset-image";

const INSETS: Record<DividerInset, string> = {
  full: "",
  inset: "ml-4",
  "inset-icon": "ml-[50px]",
  "inset-avatar": "ml-[68px]",
  "inset-image": "ml-[100px]",
};

export type DividerProps =
  | { inset?: DividerInset; label?: undefined }
  /** 线中间的文字，用于切换方式，例如“或” */
  | { label: string; inset?: undefined };

/** 分割线 Divider */
export function Divider({ inset = "full", label }: DividerProps) {
  if (label === undefined) {
    return <View className={cx("h-px bg-ui-border-default", INSETS[inset])} />;
  }
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-ui-border-default" />
      <Text className="shrink text-center text-ui-sm text-ui-text-secondary">{label}</Text>
      <View className="h-px flex-1 bg-ui-border-default" />
    </View>
  );
}

/** 列表分组 ListGroup：固定的几条合成一张白卡片，条目之间自动插分割线。会继续加载的列表不要用它 */
export function ListGroup({
  title,
  footer,
  divider = "inset",
  className,
  children,
}: {
  title?: string;
  footer?: string;
  divider?: DividerInset;
  className?: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  return (
    <View className={cx("gap-2", className)}>
      {title && (
        <Text accessibilityRole="header" className="text-ui-sm text-ui-text-secondary">
          {title}
        </Text>
      )}
      {/* 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉 */}
      <View className="rounded-ui-2xl bg-ui-bg-surface shadow-ui-sm">
        <View className="overflow-hidden rounded-ui-2xl">
          {items.map((item, index) => (
            <Fragment key={isValidElement(item) ? item.key : index}>
              {index > 0 && <Divider inset={divider} />}
              {item}
            </Fragment>
          ))}
        </View>
      </View>
      {footer && <Text className="text-ui-xs text-ui-text-secondary">{footer}</Text>}
    </View>
  );
}

type Leading =
  | { icon?: IconComponent; avatar?: undefined; image?: undefined; leading?: undefined }
  /** 头像里的一个字；读屏不念它 */
  | { avatar: string; icon?: undefined; image?: undefined; leading?: undefined }
  /** 图片；传 null 显示占位 */
  | {
      image: ImageSourcePropType | null;
      icon?: undefined;
      avatar?: undefined;
      leading?: undefined;
    }
  /** 替换头像，例如放支付方式标志。和头像一样占 40 宽，居中；禁用时不会变淡 */
  | { leading: ReactNode; icon?: undefined; avatar?: undefined; image?: undefined };

export type ListItemProps = Leading & {
  title: string;
  description?: string;
  /** 右侧的文字，例如当前的选择 */
  value?: string;
  /** 未读：数字显示条数，true 只显示圆点 */
  unread?: number | boolean;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
  testID?: string;
};

/** 列表项 ListItem：自己没有底色，要放进 ListGroup 这类外框里 */
export function ListItem({
  icon: LeadingIcon,
  avatar,
  image,
  leading,
  title,
  description,
  value,
  unread,
  selected = false,
  disabled = false,
  onPress,
  trailing,
  testID,
}: ListItemProps) {
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const chevronColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const checkColor = useColor("brand-text");
  const rowActions = useRowActions();
  const hasUnread = unread === true || (typeof unread === "number" && unread > 0);
  const secondary = disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";

  const valueText = value !== undefined && !selected && (
    <Text numberOfLines={1} className={cx("max-w-[50%] shrink text-ui-md", secondary)}>
      {value}
    </Text>
  );

  const row = (pressed: boolean) => (
    <View
      className={cx(
        "flex-row items-center gap-3 px-4 py-2",
        description === undefined ? "min-h-14" : "min-h-20",
      )}
    >
      {onPress && <PressLayer pressed={pressed} />}
      {LeadingIcon && <LeadingIcon size={22} color={iconColor} />}
      {avatar !== undefined && (
        <View
          // 头像里的字只是装饰，是谁看标题。读屏跳过，不然每一行都要先念这个字
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={cx(
            "h-10 w-10 items-center justify-center rounded-ui-full",
            disabled ? "bg-ui-bg-disabled" : "bg-ui-brand-muted",
          )}
        >
          <Text
            className={cx(
              "text-ui-md font-semibold",
              disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
            )}
          >
            {avatar}
          </Text>
        </View>
      )}
      {image !== undefined && (
        <View
          className={cx(
            "h-10 w-10 items-center justify-center overflow-hidden rounded-ui-lg bg-ui-bg-sunken",
            disabled && "opacity-40",
          )}
        >
          {image ? (
            <Image source={image} style={{ width: 40, height: 40 }} />
          ) : (
            <ImageIcon size={20} color={chevronColor} />
          )}
        </View>
      )}
      {leading !== undefined && <View className="w-10 items-center">{leading}</View>}
      <View className="flex-1 gap-0.5">
        <Text
          numberOfLines={1}
          className={cx(
            "text-ui-lg",
            hasUnread && "font-semibold",
            disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
          )}
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text numberOfLines={1} className={cx("text-ui-sm", secondary)}>
            {description}
          </Text>
        )}
      </View>
      {valueText}
      {hasUnread && (
        <Badge
          count={typeof unread === "number" ? unread : undefined}
          accessibilityLabel={unread === true ? "未读" : `${unread} 条未读`}
        />
      )}
      {trailing !== undefined ? (
        trailing
      ) : selected ? (
        <CheckIcon size={20} color={checkColor} />
      ) : (
        onPress && <ChevronRightIcon size={20} color={chevronColor} />
      )}
    </View>
  );
  const state = { disabled, selected };

  if (!onPress) {
    // 右侧放了开关这类控件时，标题和控件分开念，不然读屏操作不到控件；其余的整行合成一句
    return (
      <View accessible={!trailing} accessibilityState={state} {...rowActions} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={state}
      {...rowActions}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
    >
      {({ pressed }) => row(pressed)}
    </Pressable>
  );
}
