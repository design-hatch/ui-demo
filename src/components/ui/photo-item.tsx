import { type ImageSourcePropType, Pressable, View } from "react-native";
import { CheckIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { Photo } from "@/components/ui/parts/photo";
import { PressLayer } from "@/components/ui/press-layer";
import { useRowActions } from "@/components/ui/row-actions";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";

export type PhotoItemProps = {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
  title: string;
  /** 标题右边的状态标签，例如“名额少” */
  tag?: string;
  tagTone?: TagTone;
  /** 只显示一行，写不下时改用图文卡片 */
  description?: string;
  /** 最下面的补充信息，例如时间 */
  meta?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  testID?: string;
};

/**
 * 图文列表项 PhotoItem：带一张方图的条目，用来快速扫过很多条。
 * 自己没有底色，要放进 FlatList 或 ListGroup，中间用 inset-image 的分割线
 */
export function PhotoItem({
  image,
  title,
  tag,
  tagTone = "brand",
  description,
  meta,
  selected = false,
  disabled = false,
  onPress,
  testID,
}: PhotoItemProps) {
  const checkColor = useColor("brand-text");
  const rowActions = useRowActions();
  const secondary = disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";

  const row = (pressed: boolean) => (
    <View className="min-h-26 flex-row items-center gap-3 p-4">
      <PressLayer pressed={pressed} />
      <Photo source={image} size={72} disabled={disabled} />
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className={cx(
              "flex-1 text-ui-lg font-semibold",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            )}
          >
            {title}
          </Text>
          {tag !== undefined && (
            <Tag
              label={tag}
              tone={tagTone}
              className={cx("max-w-[50%]", disabled && "opacity-50")}
            />
          )}
        </View>
        {description !== undefined && (
          <Text numberOfLines={1} className={cx("text-ui-sm", secondary)}>
            {description}
          </Text>
        )}
        {meta !== undefined && (
          <Text
            numberOfLines={1}
            className={cx(
              "text-ui-xs transition-colors duration-100",
              // 按下时底色变深，文字也深一级才看得清
              disabled || pressed ? secondary : "text-ui-text-tertiary",
            )}
          >
            {meta}
          </Text>
        )}
      </View>
      {selected && <CheckIcon size={20} color={checkColor} />}
    </View>
  );
  const state = { disabled, selected };

  if (!onPress) {
    return (
      <View accessible accessibilityState={state} {...rowActions} testID={testID}>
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
