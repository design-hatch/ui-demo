import {
  type ComponentRef,
  createContext,
  type RefObject,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  type KeyboardMetrics,
  LayoutAnimation,
  Platform,
  type TextInput,
  type View,
} from "react-native";

/**
 * 键盘是不是真的开着。iOS 上没开也会报“出现”：转屏、折叠时报的是原来的位置，没贴着屏幕底边；
 * 打开“首选交叉淡出过渡效果”以后，位置会报成 0
 */
export function isKeyboardOpen({ screenY, height }: KeyboardMetrics): boolean {
  if (Platform.OS !== "ios") return true;
  return screenY > 0 && screenY + height >= Dimensions.get("window").height - 1;
}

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
    const ios = Platform.OS === "ios";
    const cover = (keyboard: KeyboardMetrics, duration?: number) => {
      ref.current?.measureInWindow((_x, y, _width, height) => {
        const over = isKeyboardOpen(keyboard) ? y + height - keyboard.screenY : 0;
        change(Math.max(0, over), duration);
      });
    };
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
