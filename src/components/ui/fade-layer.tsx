import { View } from "react-native";
import { cx } from "@/components/ui/lib";

/**
 * 时有时无的底色，单独一层淡入淡出，影子也写在这里。放在内容前面，圆角和父级一致。
 * 不在父级上用 transition-colors 从没有底色换过来：iOS 会从透明的黑色开始过渡，中间闪一下灰色
 */
export function FadeLayer({
  visible,
  className,
}: {
  visible: boolean;
  /** 底色、圆角和影子。看不见时也照写，颜色才不会变 */
  className: string;
}) {
  return (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 transition-opacity duration-100",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
