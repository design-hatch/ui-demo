import { useEffect, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Keyboard, Platform } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingPanel } from "@/components/ui/parts/floating-panel";
import { isKeyboardOpen } from "@/components/ui/keyboard";
import { cx, useColor } from "@/components/ui/lib";
import { move, usePresence } from "@/components/ui/motion";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text } from "@/components/ui/text";

/** 停多久，单位毫秒；进行中的不计时 */
const STAY = 3000;

export type ToastType = "text" | "success" | "error" | "loading";
type Item = { id: number; type: ToastType; message: string };

// 同时只显示一条：新的说明顶掉旧的。进行中的任务单独记着，说明停完以后还没结束的会再出现
let lastId = 0;
let notice: Item | undefined;
let tasks: readonly Item[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const current = () => notice ?? tasks.at(-1);
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const update = () => listeners.forEach((listener) => listener());

function create(type: ToastType, message: string): Item {
  // 等读屏把刚点的按钮念完再念
  AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
  return { id: ++lastId, type, message };
}

function show(type: Exclude<ToastType, "loading">, message: string) {
  clearTimeout(timer);
  notice = create(type, message);
  timer = setTimeout(() => {
    notice = undefined;
    update();
  }, STAY);
  update();
}

export type ToastTask = {
  /** 任务成功，换成结果 */
  success: (message: string) => void;
  /** 任务失败，换成结果 */
  error: (message: string) => void;
  /** 直接收起，不说明结果 */
  dismiss: () => void;
};

/**
 * 在任意页面触发轻提示，应用最外层要放一个 <Toaster />。
 * 只说明结果，一行放下，最多 18 个字；必须处理的事情不要用它。
 * 底部弹层、对话框这些开着时会盖住它，看不见：先关掉它们再触发，或者把结果写在弹层里面
 */
export const toast = {
  /** 纯文字，例如“已复制” */
  text: (message: string) => show("text", message),
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
  /** 一直显示到任务结束：const task = toast.loading("正在上传…")，结束时调用 task.success("已上传") */
  loading: (message: string): ToastTask => {
    const task = create("loading", message);
    tasks = [...tasks, task];
    update();
    const end = () => {
      tasks = tasks.filter((item) => item !== task);
      update();
    };
    return {
      success: (result) => {
        end();
        show("success", result);
      },
      error: (result) => {
        end();
        show("error", result);
      },
      dismiss: end,
    };
  },
};

/** 轻提示显示的地方，放在应用最外层、SafeAreaProvider 里面的最后，整个应用只放一个 */
export function Toaster() {
  const item = useSyncExternalStore(subscribe, current);
  // 离开的那条还在淡出，和新的一条叠在一起
  const [items, setItems] = useState<readonly Item[]>([]);
  if (item && !items.includes(item)) setItems([...items, item]);

  const insets = useSafeAreaInsets();
  // 底部标签栏和操作栏高 72，再往上留 24；每个页面都停在同一处，换页时不会跳
  const rest = insets.bottom + 96;
  const raise = useSharedValue(0);
  useEffect(() => {
    // 弹出键盘时停在键盘上面 24
    const shown = Keyboard.addListener("keyboardDidShow", ({ endCoordinates }) => {
      const height = isKeyboardOpen(endCoordinates) ? endCoordinates.height : 0;
      const keyboard = Platform.OS === "ios" ? height : height + insets.bottom;
      raise.set(move(Math.max(0, keyboard + 24 - rest)));
    });
    const hidden = Keyboard.addListener("keyboardDidHide", () => raise.set(move(0)));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, [insets.bottom, rest, raise]);
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -raise.get() }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", left: 16, right: 16, bottom: rest, height: 0 }, lift]}
    >
      {items.map((each) => (
        <Pill
          key={each.id}
          item={each}
          visible={each === item}
          onGone={() => setItems((all) => all.filter((other) => other !== each))}
        />
      ))}
    </Animated.View>
  );
}

function Pill({ item, visible, onGone }: { item: Item; visible: boolean; onGone: () => void }) {
  const spinnerColor = useColor("border-selected");
  const { mounted, progress } = usePresence(visible);
  useEffect(() => {
    if (!mounted) onGone();
  });
  const rise = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 8 }],
  }));
  return (
    <Animated.View
      style={[{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" }, rise]}
    >
      <FloatingPanel
        rounded="rounded-ui-full"
        className={cx(
          "min-h-12 flex-row items-center gap-2 bg-ui-bg-raised py-3",
          item.type === "text" ? "px-6" : "pl-3 pr-5",
        )}
      >
        {item.type === "loading" ? (
          <Spinner size={24} color={spinnerColor} />
        ) : (
          item.type !== "text" && <StatusIcon tone={item.type} size={24} />
        )}
        <Text className="shrink text-ui-md font-medium text-ui-text-primary">{item.message}</Text>
      </FloatingPanel>
    </Animated.View>
  );
}
