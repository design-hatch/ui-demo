import { type ReactNode, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { usePresence } from "@/components/ui/motion";

/** 向下展开、向上收起，下面的内容跟着让位。横幅、折叠面板用它。一开始就展开的直接显示，不放动画 */
export function Collapse({ visible, children }: { visible: boolean; children: ReactNode }) {
  const [still, setStill] = useState(visible);
  if (still && !visible) setStill(false);
  const { mounted, progress } = usePresence(visible);
  const height = useSharedValue(0);
  // 一开始就展开的，第一次收起前量到的高度。动画样式接上去的第一帧还是 0，靠它顶住，不然内容会闪一下
  const [measured, setMeasured] = useState<number>();
  const grow = useAnimatedStyle(() => ({ height: progress.get() * height.get() }));
  if (!mounted && measured !== undefined) setMeasured(undefined);
  if (!mounted) return null;

  return (
    <Animated.View style={still ? undefined : [grow, { overflow: "hidden", height: measured }]}>
      {/* 收起时内容保持原来的高度，靠外面这层裁掉 */}
      <View
        onLayout={(event) => {
          height.set(event.nativeEvent.layout.height);
          if (still) setMeasured(event.nativeEvent.layout.height);
        }}
        className={still ? undefined : "absolute inset-x-0 top-0"}
      >
        {children}
      </View>
    </Animated.View>
  );
}
