import { type ImageSourcePropType, Pressable, View } from "react-native";
import { cx } from "@/components/ui/lib";
import { Photo } from "@/components/ui/parts/photo";
import { PressLayer } from "@/components/ui/press-layer";
import { useRowActions } from "@/components/ui/row-actions";
import { Tag, type TagTone } from "@/components/ui/tag";
import { Text } from "@/components/ui/text";

export type PhotoCardProps = {
  /** 传 null 显示占位 */
  image: ImageSourcePropType | null;
  /** 只显示一行 */
  title: string;
  /** 最多两行 */
  description?: string;
  tag?: string;
  tagTone?: TagTone;
  /** 标签右边的补充信息，例如时间 */
  meta?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** 只用来排布，例如 mx-4 */
  className?: string;
  testID?: string;
};

/** 图文卡片 PhotoCard：一条内容一张卡片，要读标题和说明再决定点不点。卡片之间空 12，不放进 ListGroup */
export function PhotoCard({
  image,
  title,
  description,
  tag,
  tagTone = "brand",
  meta,
  selected = false,
  disabled = false,
  onPress,
  className,
  testID,
}: PhotoCardProps) {
  const rowActions = useRowActions();
  const secondary = disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";

  const card = (pressed: boolean) => (
    <View className="min-h-32 flex-row gap-3 rounded-ui-2xl bg-ui-bg-surface p-4 shadow-ui-sm">
      <PressLayer pressed={pressed} className="rounded-ui-2xl" />
      <Photo source={image} size={96} disabled={disabled} />
      <View className="flex-1 justify-between gap-2">
        <View>
          <Text
            numberOfLines={1}
            className={cx(
              "text-ui-lg font-semibold",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            )}
          >
            {title}
          </Text>
          {description !== undefined && (
            <Text numberOfLines={2} className={cx("text-ui-sm", secondary)}>
              {description}
            </Text>
          )}
        </View>
        {(tag !== undefined || meta !== undefined) && (
          // 没有标签时也占一样高，补充信息的位置不变
          <View className="min-h-6 flex-row items-center gap-2">
            {tag !== undefined && (
              <Tag
                label={tag}
                tone={tagTone}
                className={cx("max-w-[50%]", disabled && "opacity-50")}
              />
            )}
            {meta !== undefined && (
              <Text
                numberOfLines={1}
                className={cx(
                  "shrink text-ui-xs transition-colors duration-100",
                  // 按下时底色变深，文字也深一级才看得清
                  disabled || pressed ? secondary : "text-ui-text-tertiary",
                )}
              >
                {meta}
              </Text>
            )}
          </View>
        )}
      </View>
      {/* 选中的描边画在里面，内容不会跟着挪 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 rounded-ui-2xl border-2 border-ui-border-selected transition-opacity duration-100",
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );
  const state = { disabled, selected };

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityState={state}
        {...rowActions}
        className={className}
        testID={testID}
      >
        {card(false)}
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
      className={className}
      testID={testID}
    >
      {({ pressed }) => card(pressed)}
    </Pressable>
  );
}
