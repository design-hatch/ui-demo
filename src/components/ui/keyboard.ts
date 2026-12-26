import {
  type ComponentRef,
  createContext,
  type RefObject,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Keyboard,
  type KeyboardEvent,
  type KeyboardMetrics,
  LayoutAnimation,
  Platform,
  type TextInput,
  type View,
} from "react-native";

/**
 * 键盘盖住这一块多高，没盖住是 0；变化时和键盘一起移动。固定在页面底部的栏用它让开键盘。
 * 按屏幕上的位置算。不用 KeyboardAvoidingView：它按父级里的位置算，父级不从屏幕顶部开始时会少让一截
 */
export function useKeyboardOverlap(
  ref: RefObject<ComponentRef<typeof View> | null>,
  enabled: boolean,
): number {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const change = (next: number, duration = 0) => {
      // Android 不给时长，键盘出来以后直接到位
      if (duration > 0) {
        LayoutAnimation.configureNext({ duration, update: { duration, type: "keyboard" } });
      }
      setOverlap(next);
    };
    const cover = ({ screenY }: KeyboardMetrics, duration?: number) => {
      ref.current?.measureInWindow((_x, y, _width, height) => {
        // iOS 打开“首选交叉淡出过渡效果”以后，键盘的位置会报成 0，当作没盖住
        change(screenY === 0 ? 0 : Math.max(0, y + height - screenY), duration);
      });
    };
    const ios = Platform.OS === "ios";
    const shown = Keyboard.addListener(
      ios ? "keyboardWillShow" : "keyboardDidShow",
      ({ endCoordinates, duration }: KeyboardEvent) => cover(endCoordinates, duration),
    );
    const hidden = Keyboard.addListener(
      ios ? "keyboardWillHide" : "keyboardDidHide",
      ({ duration }: KeyboardEvent) => change(0, duration),
    );
    // 出现时键盘已经开着
    const current = Keyboard.metrics();
    if (current) cover(current);
    return () => {
      shown.remove();
      hidden.remove();
      setOverlap(0);
    };
  }, [ref, enabled]);

  return overlap;
}

/** 所在的窗口能不能弹键盘了。只有浮层是单独的窗口，由 overlay.tsx 传；写在页面里的一直能 */
export const KeyboardReady = createContext(true);

/**
 * 一出现就开始输入。返回值传给 TextInput 的 autoFocus，不要直接传使用方给的那个：
 * Android 上浮层刚出现时系统不给它键盘，只有光标，要等能弹了再聚焦
 */
export function useAutoFocus(
  ref: RefObject<ComponentRef<typeof TextInput> | null>,
  autoFocus = false,
): boolean {
  const ready = useContext(KeyboardReady);
  // 只看刚出现的时候，和 autoFocus 一样
  const [late] = useState(autoFocus && !ready);
  useEffect(() => {
    if (late && ready) ref.current?.focus();
  }, [late, ready, ref]);
  return autoFocus && !late;
}
