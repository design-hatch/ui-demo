import type { ReactNode } from "react";
import { View } from "react-native";

/** 悬浮在页面底部的胶囊条，里面每一项高 52。底部标签栏和底部操作栏的批量选择共用 */
export function FloatingBar({ children }: { children: ReactNode }) {
  return (
    <View className="min-h-16 flex-row items-center gap-0.5 rounded-ui-full bg-ui-bg-raised p-1.5 shadow-ui-lg">
      {children}
    </View>
  );
}
