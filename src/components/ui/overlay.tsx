import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { KeyboardReady } from "@/components/ui/keyboard";
import { cx } from "@/components/ui/lib";
import { DURATION, usePresence } from "@/components/ui/motion";
import {
  cancelLeaving,
  finishLeaving,
  startLeaving,
  whenClear,
} from "@/components/ui/parts/overlay-queue";

/** 外面那层浮层：外层关了，里面的跟着关；里面的撤完了，外层才能撤 */
const Outer = createContext<{
  open: boolean;
  /** 里面还有几个没撤完的 */
  setInner: (update: (count: number) => number) => void;
}>({ open: true, setInner: () => {} });

/** 等系统撤完窗口：先等 React 把改动交出去，再等界面线程画完两帧。返回的函数用来取消 */
function afterWindowGone(run: () => void): () => void {
  let canceled = false;
  const finish = () => {
    if (!canceled) run();
  };
  setTimeout(() => {
    scheduleOnUI(() => {
      "worklet";
      requestAnimationFrame(() => requestAnimationFrame(() => scheduleOnRN(finish)));
    });
  });
  return () => {
    canceled = true;
  };
}

/**
 * 放在 Modal 里面，Modal 不再渲染内容时通知。
 * 不用 Modal 的 onDismiss：Android 没有；iOS 上原生视图会复用，上一个窗口的通知可能发给下一个，自己的反而收不到
 */
function WindowEnd({ onEnd }: { onEnd: () => void }) {
  useEffect(() => onEnd, [onEnd]);
  return null;
}

/**
 * 浮层：盖住整个屏幕的一层，默认带遮罩。弹层、对话框、抽屉、菜单都放在它里面，出现和离开的动画由它计时。
 * 别的浮层正在离开时，等它撤完再出现。要叠在一个开着的浮层上面，就写在那个浮层里面
 */
export function Overlay({
  visible,
  onDismiss,
  onBack = onDismiss,
  speed = "normal",
  avoidKeyboard = false,
  dim = true,
  children,
}: {
  visible: boolean;
  /** 点遮罩、按 Android 返回键时调用。不传就是都不响应 */
  onDismiss?: () => void;
  /** 返回键要和点遮罩不一样时才传，例如对话框点遮罩不关闭。读屏的返回手势也算返回键 */
  onBack?: () => void;
  /** 从屏幕边缘滑入的用 slow，淡入的用 normal */
  speed?: "normal" | "slow";
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 遮罩要不要变暗。关掉后看不见遮罩，点别处照样关闭，例如气泡提示 */
  dim?: boolean;
  /** progress 从 0 到 1 是出现，回到 0 是离开 */
  children: (progress: SharedValue<number>) => ReactNode;
}) {
  const [key] = useState(() => ({}));
  const outer = useContext(Outer);
  const wanted = visible && outer.open;
  // 轮到它了没有：前面的还在离开时，先不打开
  const [turn, setTurn] = useState(false);
  const open = wanted && turn;
  // Modal 显示出来以后才开始动画，不然开头几帧看不到
  const [shown, setShown] = useState(false);
  const { mounted, progress } = usePresence(open, { speed, ready: shown });
  // Android 的窗口显示出来以后还要几十毫秒才能弹键盘，系统不通知，等一次滑入的时间，留足余量
  const [keyboardReady, setKeyboardReady] = useState(Platform.OS !== "android");
  useEffect(() => {
    if (Platform.OS !== "android" || !shown) return;
    const timer = setTimeout(() => setKeyboardReady(true), DURATION.slow);
    return () => {
      clearTimeout(timer);
      setKeyboardReady(false);
    };
  }, [shown]);
  // iOS 上先撤外层的话，系统撤掉的是它上面的那个，外层会留在屏幕上挡住操作
  const [inner, setInner] = useState(0);
  const needed = mounted || inner > 0;
  if (turn && !wanted && !needed) setTurn(false);
  // 窗口还占着屏幕：从要显示开始，到系统撤完为止
  const [up, setUp] = useState(false);
  if (needed && !up) setUp(true);
  if (shown && !up) setShown(false);
  const [onEnd] = useState(() => () => {
    afterWindowGone(() => setUp(false));
  });

  useEffect(() => {
    if (!open) return;
    cancelLeaving(key);
    return () => startLeaving(key);
  }, [open, key]);
  useEffect(() => {
    if (!up) finishLeaving(key);
  }, [up, key]);
  // 从没显示出来过的，系统不会通知撤完，自己放行
  useEffect(() => {
    if (!up || needed || shown) return;
    return afterWindowGone(() => setUp(false));
  }, [up, needed, shown]);
  const setOuterInner = outer.setInner;
  useEffect(() => {
    if (!up) return;
    setOuterInner((count) => count + 1);
    return () => {
      afterWindowGone(() => setOuterInner((count) => count - 1));
    };
  }, [up, setOuterInner]);
  // 整个组件被卸载时 up 不再变化，自己放行
  useEffect(
    () => () => {
      afterWindowGone(() => finishLeaving(key));
    },
    [key],
  );
  useEffect(() => {
    if (!wanted) return;
    return whenClear(() => setTurn(true));
  }, [wanted]);

  // 离开的动画里沿用最后一次打开时的内容：使用方关闭时常会同时清掉数据
  const [content, setContent] = useState(() => children);
  if (open && content !== children) setContent(() => children);

  const context = useMemo(() => ({ open, setInner }), [open]);
  const backdrop = useAnimatedStyle(() => ({ opacity: progress.get() }));
  // 离开完就看不见。弹层只滑到键盘后面，窗口撤掉时键盘先收，不藏起来会露出一下
  const inside = useAnimatedStyle(() => ({ opacity: progress.get() === 0 ? 0 : 1 }));

  return (
    <Modal
      visible={needed}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => setShown(true)}
      onRequestClose={onBack}
    >
      {/* Modal 是单独的窗口，Android 上里面的手势要有自己的根 */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <WindowEnd onEnd={onEnd} />
        <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
          {/* 读屏用关闭按钮或返回手势离开，不念遮罩 */}
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={onDismiss}
            className={cx("flex-1", dim && "bg-ui-bg-overlay")}
          />
        </Animated.View>
        <KeyboardAvoidingView
          enabled={avoidKeyboard}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          pointerEvents="box-none"
          style={{ flex: 1 }}
        >
          <Animated.View
            accessibilityViewIsModal
            onAccessibilityEscape={onBack}
            pointerEvents="box-none"
            style={[{ flex: 1 }, inside]}
          >
            <KeyboardReady value={keyboardReady}>
              <Outer value={context}>{content(progress)}</Outer>
            </KeyboardReady>
          </Animated.View>
        </KeyboardAvoidingView>
        {/* 离开时盖住内容，免得按钮点两次。不用 pointerEvents：iOS 上会让输入框马上失焦，键盘一收内容就跳。
            不写 collapsable，这个空的 View 会被省掉，挡不住 */}
        {!open && <View collapsable={false} style={StyleSheet.absoluteFill} />}
      </GestureHandlerRootView>
    </Modal>
  );
}
