import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { useWindowDimensions, View } from "react-native";
import { type PanGesture, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { move } from "@/components/ui/motion";
import { Overlay } from "@/components/ui/overlay";
import { useSheetSides, WIDEST } from "@/components/ui/use-sides";

type SheetProps = {
  visible: boolean;
  /** 点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  /**
   * 完全收起以后调用。要接着弹系统的相册、分享面板时放在这里，iOS 上弹层没收完它们弹不出来。
   * 接着弹别的浮层不用等，Overlay 会自己排队
   */
  onClosed?: () => void;
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 不能拖动时关掉，例如内容正在自己滚动 */
  draggable?: boolean;
  /** 参数是下拉关闭的手势，用 GestureDetector 接在能拖的那一块上 */
  children: (pan: PanGesture) => ReactNode;
  testID?: string;
};

/** 从屏幕底部滑入的面板，能往下拖着关闭。底部弹层和操作菜单共用，里面放什么由它们决定 */
export function Sheet({ visible, onClose, onClosed, avoidKeyboard, ...panel }: SheetProps) {
  // 面板离开时不再更新，要用最新的值就从这里读
  const latest = useRef({ visible, onClosed });
  useEffect(() => {
    latest.current = { visible, onClosed };
  }, [visible, onClosed]);
  return (
    <Overlay visible={visible} onDismiss={onClose} speed="slow" avoidKeyboard={avoidKeyboard}>
      {(progress) => <Panel {...panel} latest={latest} onClose={onClose} progress={progress} />}
    </Overlay>
  );
}

function Panel({
  latest,
  onClose,
  draggable = true,
  progress,
  children,
  testID,
}: Pick<SheetProps, "onClose" | "draggable" | "children" | "testID"> & {
  latest: RefObject<Pick<SheetProps, "visible" | "onClosed">>;
  progress: SharedValue<number>;
}) {
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  const sides = useSheetSides();
  // 量出高度之前当作一整屏，先停在屏幕外面
  const height = useSharedValue(screen);
  const drag = useSharedValue(0);
  // 弹窗收完才会卸载里面的内容
  useEffect(() => () => latest.current.onClosed?.(), [latest]);

  const release = () => {
    onClose();
    // 使用方可能先问一句“要离开吗”而没有关掉，这时回到原位
    requestAnimationFrame(() => {
      if (latest.current.visible) drag.set(move(0));
    });
  };
  const pan = usePanGesture({
    enabled: draggable,
    activeOffsetY: [-10, 10],
    onUpdate: (event) => {
      "worklet";
      drag.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      "worklet";
      const far = event.translationY > height.get() / 3 || event.velocityY > 800;
      if (far && event.translationY > 0) scheduleOnRN(release);
      else drag.set(move(0));
    },
  });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height.get() + drag.get() }],
  }));

  return (
    <View
      pointerEvents="box-none"
      className="flex-1 items-center justify-end"
      style={{ paddingTop: insets.top }}
    >
      {/* 键盘弹出、屏幕又矮时跟着变矮，标题和关闭按钮不会顶到屏幕外面 */}
      <Animated.View
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}
        style={[{ width: "100%", maxWidth: WIDEST, maxHeight: screen * 0.9, flexShrink: 1 }, slide]}
        testID={testID}
      >
        <View className="shrink overflow-hidden rounded-t-ui-3xl bg-ui-bg-raised" style={sides}>
          {children(pan)}
          <View style={{ height: insets.bottom }} />
        </View>
      </Animated.View>
    </View>
  );
}
