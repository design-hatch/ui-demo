import type { ComponentPropsWithRef } from "react";
import { Platform, Text as RNText, TextInput as RNTextInput } from "react-native";

/** 组件里的文字都从这里引入。项目有自己的 Text、TextInput 时，把本文件改成转发即可。字号固定，不跟随系统的字号设置 */
export function Text(props: ComponentPropsWithRef<typeof RNText>) {
  return <RNText allowFontScaling={false} {...props} />;
}

export function TextInput(props: ComponentPropsWithRef<typeof RNTextInput>) {
  // iOS 的单行输入框会按行高把文字压到底部，行高设为 0 即不限制
  const singleLineOnIos = Platform.OS === "ios" && !props.multiline;
  return (
    <RNTextInput
      allowFontScaling={false}
      {...props}
      style={singleLineOnIos ? [props.style, { lineHeight: 0 }] : props.style}
    />
  );
}
