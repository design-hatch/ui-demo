import { type ReactNode, useEffect } from "react";
import { AccessibilityInfo, ScrollView, View } from "react-native";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/lib";
import { Overlay } from "@/components/ui/overlay";
import { PopIn } from "@/components/ui/parts/pop-in";
import { Text } from "@/components/ui/text";

type DialogAction = {
  /** 写具体动作，例如“删除”，不写“确定” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type DialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  primary: DialogAction;
  /** 不传就是只有一个按钮 */
  secondary?: Omit<DialogAction, "loading">;
  /** 删除这类不能恢复的操作，主要按钮用实心红 */
  danger?: boolean;
  /** 按钮上下排：主要按钮在上，次要按钮只有文字 */
  stacked?: boolean;
  /** Android 返回键。不传时等同次要按钮，没有次要按钮就不响应 */
  onRequestClose?: () => void;
  /** 标题下面的内容，例如 <TextField sunken hideLabel /> */
  children?: ReactNode;
  /** 没做成的原因，写在按钮上面，例如“没有删除成功，请再试一次”。对话框开着时轻提示会被盖住，不要用它说 */
  error?: string;
  testID?: string;
};

/**
 * 对话框 Dialog：点遮罩不关闭。
 * 要叠在一个开着的弹层上面，就写在那个弹层里面；写在外面的话，iOS 上不会出现
 */
export function Dialog({
  visible,
  title,
  message,
  primary,
  secondary,
  danger = false,
  stacked = false,
  onRequestClose,
  children,
  error,
  testID,
}: DialogProps) {
  const busy = primary.loading === true;

  const primaryButton = (
    <Button
      key="primary"
      label={primary.label}
      onPress={primary.onPress}
      variant={danger ? "danger-solid" : "primary"}
      status={busy ? "loading" : "idle"}
      disabled={primary.disabled}
      tight={!stacked}
      className={stacked ? undefined : "flex-1"}
      testID={testID && `${testID}-primary`}
    />
  );
  const secondaryButton = secondary && (
    <Button
      key="secondary"
      label={secondary.label}
      onPress={secondary.onPress}
      variant={stacked ? "ghost" : "secondary"}
      disabled={secondary.disabled || busy}
      tight={!stacked}
      className={stacked ? undefined : "flex-1"}
      testID={testID && `${testID}-secondary`}
    />
  );

  return (
    <Overlay
      visible={visible}
      onBack={busy ? undefined : (onRequestClose ?? secondary?.onPress)}
      avoidKeyboard
    >
      {(progress) => (
        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-12"
          testID={testID}
        >
          <PopIn progress={progress} style={{ width: "100%", maxWidth: 311, maxHeight: "100%" }}>
            <View className="shrink rounded-ui-3xl bg-ui-bg-raised shadow-ui-lg">
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={{ flexGrow: 0 }}
                contentContainerStyle={{
                  paddingTop: 24,
                  paddingHorizontal: 20,
                  paddingBottom: 20,
                  gap: 20,
                }}
              >
                <View className={children ? "gap-4" : "gap-2"}>
                  <Text
                    accessibilityRole="header"
                    className="text-center text-ui-xl font-semibold text-ui-text-primary"
                  >
                    {title}
                  </Text>
                  {message && (
                    <Text className="text-center text-ui-md text-ui-text-secondary">{message}</Text>
                  )}
                  {children}
                  {error !== undefined && <DialogError text={error} />}
                </View>
                <View className={cx(stacked ? "gap-2" : "flex-row gap-3")}>
                  {stacked ? [primaryButton, secondaryButton] : [secondaryButton, primaryButton]}
                </View>
              </ScrollView>
            </View>
          </PopIn>
        </View>
      )}
    </Overlay>
  );
}

function DialogError({ text }: { text: string }) {
  // 出现时念一遍，等读屏把手头的念完再念
  useEffect(() => {
    AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
  }, [text]);
  return <Text className="text-center text-ui-md text-ui-error-text">{text}</Text>;
}
