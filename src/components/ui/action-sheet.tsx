import { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { Button } from "@/components/ui/button";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Sheet } from "@/components/ui/parts/sheet";
import { Text } from "@/components/ui/text";

export type ActionSheetItemProps = {
  label: string;
  /** 在操作菜单里，等菜单收起以后才调用，可以接着弹对话框、系统的相册或分享面板 */
  onPress: () => void;
  icon?: IconComponent;
  /** 删除这类危险操作，用红色，放在最后一项 */
  danger?: boolean;
  disabled?: boolean;
};

export type ActionSheetProps = {
  visible: boolean;
  /** 点取消、点遮罩、下拉、选了一项和 Android 返回键都会调用 */
  onClose: () => void;
  /** 对着哪个内容操作，例如文件名 */
  title?: string;
  /** 标题下面的一行说明，有标题时才显示 */
  message?: string;
  items: ActionSheetItemProps[];
  testID?: string;
};

/** 操作菜单 ActionSheet：列出对当前内容能做的操作，选了一项就收起 */
export function ActionSheet({ visible, onClose, title, message, items, testID }: ActionSheetProps) {
  const [box, setBox] = useState(0);
  const [content, setContent] = useState(0);
  // 选项多到要滚动时，手指上下滑留给滚动，不再拖动面板
  const scrolls = content > box + 1;
  // 选中的操作等菜单收完再执行：它可能要弹系统的相册、分享面板，那些不会自己排队
  const chosen = useRef<(() => void) | null>(null);

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      draggable={!scrolls}
      testID={testID}
      onClosed={() => {
        const run = chosen.current;
        chosen.current = null;
        run?.();
      }}
    >
      {(pan) => (
        <GestureDetector gesture={pan}>
          <View collapsable={false} className="shrink pt-2">
            {title !== undefined && (
              <View className="border-b border-ui-border-default px-4 pb-3 pt-2">
                <Text
                  accessibilityRole="header"
                  className="text-ui-lg font-semibold text-ui-text-primary"
                >
                  {title}
                </Text>
                {message !== undefined && (
                  <Text className="text-ui-sm text-ui-text-secondary">{message}</Text>
                )}
              </View>
            )}
            <ScrollView
              bounces={false}
              scrollEnabled={scrolls}
              onLayout={(event) => setBox(event.nativeEvent.layout.height)}
              onContentSizeChange={(_, height) => setContent(height)}
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {items.map((item) => (
                <ActionSheetItem
                  key={item.label}
                  {...item}
                  onPress={() => {
                    // 正在收起时又点了别的，只算第一次
                    if (chosen.current) return;
                    chosen.current = item.onPress;
                    onClose();
                  }}
                />
              ))}
            </ScrollView>
            <View className="px-4 py-2">
              <Button variant="secondary" label="取消" onPress={onClose} />
            </View>
          </View>
        </GestureDetector>
      )}
    </Sheet>
  );
}

/** 操作菜单里的一项 ActionSheetItem */
export function ActionSheetItem({
  label,
  onPress,
  icon: Icon,
  danger = false,
  disabled = false,
}: ActionSheetItemProps) {
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-secondary");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-2">
          <PressLayer pressed={pressed} />
          {Icon && <Icon size={24} color={iconColor} />}
          <Text
            className={cx(
              "flex-1 text-ui-lg",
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
