import { type ImageSourcePropType, View } from "react-native";
import { ImageIcon } from "@/components/ui/icons";
import { ImageFill } from "@/components/ui/image-fill";
import { cx, useColor } from "@/components/ui/lib";

/** 条目左边的方图，图文列表项和图文卡片共用。没有图片时显示占位；加载不出来时点图重试 */
export function Photo({
  source,
  size,
  disabled = false,
}: {
  source: ImageSourcePropType | null;
  size: number;
  disabled?: boolean;
}) {
  const color = useColor("text-tertiary");
  return (
    <View
      className={cx("overflow-hidden rounded-ui-lg bg-ui-bg-sunken", disabled && "opacity-50")}
      style={{ width: size, height: size }}
    >
      {source ? (
        <ImageFill source={source} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ImageIcon size={24} color={color} />
        </View>
      )}
    </View>
  );
}
