import { View } from "react-native";
import { cx } from "@/components/ui/lib";

/** 按下时叠在底色上面的一层，淡入淡出。放在内容前面，父级是可点的那一块；圆角和父级一致 */
export function PressLayer({ pressed, className }: { pressed: boolean; className?: string }) {
  return (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 bg-ui-bg-pressed transition-opacity duration-100",
        pressed ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
