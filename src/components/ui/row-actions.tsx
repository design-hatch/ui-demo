import { createContext, type ReactNode, useContext } from "react";
import type { ViewProps } from "react-native";

export type RowAction = {
  /** 同一行里不能重复。长按用 longpress，Android 读屏有专门的手势；其余的写文字就行 */
  name: string;
  label: string;
  onPress: () => void;
};

const Actions = createContext<readonly RowAction[]>([]);

/** 左滑、长按这些手势，读屏时做不了。用它包住条目，等价的操作就会出现在条目的读屏操作里；几层会合在一起 */
export function RowActions({
  actions,
  children,
}: {
  actions: readonly RowAction[];
  children: ReactNode;
}) {
  const outer = useContext(Actions);
  return <Actions value={[...outer, ...actions]}>{children}</Actions>;
}

/** 条目用它接住外面的操作，展开写在读屏会念的那个元素上。自己写的条目要放进左滑操作、长按菜单时也要用 */
export function useRowActions(): Pick<ViewProps, "accessibilityActions" | "onAccessibilityAction"> {
  const actions = useContext(Actions);
  if (actions.length === 0) return {};
  return {
    accessibilityActions: actions.map(({ name, label }) => ({ name, label })),
    onAccessibilityAction: ({ nativeEvent }) =>
      actions.find(({ name }) => name === nativeEvent.actionName)?.onPress(),
  };
}
