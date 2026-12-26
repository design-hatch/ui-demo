import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { CloseIcon } from "@/components/ui/icons";
import { cx } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Sheet } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type BottomSheetProps = {
  visible: boolean;
  /** 点关闭、点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  primary?: SheetAction;
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带左右边距和间隔；自己控制边距时关掉，例如通栏的列表和滚轮 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  children: ReactNode;
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({
  visible,
  onClose,
  title,
  action,
  primary,
  secondary,
  padded = true,
  scrollable = true,
  children,
  testID,
}: BottomSheetProps) {
  const body = padded ? <View className="gap-4 px-4 pb-4 pt-2">{children}</View> : children;

  return (
    <Sheet visible={visible} onClose={onClose} avoidKeyboard testID={testID}>
      {(pan) => (
        <>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <View className="h-5 items-center justify-center">
                <View className="h-1 w-9 rounded-ui-full bg-ui-border-default" />
              </View>
              <View className="min-h-12 flex-row items-center pl-4 pr-1">
                <Text
                  accessibilityRole="header"
                  className="flex-1 text-ui-xl font-semibold text-ui-text-primary"
                >
                  {title}
                </Text>
                {action ? (
                  <TextAction {...action} />
                ) : (
                  <IconButton icon={CloseIcon} label="关闭" onPress={onClose} />
                )}
              </View>
            </View>
          </GestureDetector>
          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {(primary || secondary) && (
            <View className="flex-row gap-3 px-4 py-3">
              {secondary && (
                <Button
                  variant="secondary"
                  label={secondary.label}
                  onPress={secondary.onPress}
                  disabled={secondary.disabled || primary?.loading}
                  className="flex-1"
                />
              )}
              {primary && (
                <Button
                  label={primary.label}
                  onPress={primary.onPress}
                  status={primary.loading ? "loading" : "idle"}
                  disabled={primary.disabled}
                  className="flex-1"
                />
              )}
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}

/** 标题右边的文字操作：高 48，左右各留 12，比文字按钮窄，字也细一档 */
function TextAction({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-12 items-center justify-center px-3">
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          <Text
            className={cx(
              "text-ui-lg font-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
