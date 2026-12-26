import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useColor } from "@/components/ui/lib";

/**
 * 品牌标志 BrandLogo：放在登录方式页和关于页，宽高 72，下面隔 12 写应用名称。
 * 现在画的是共享库默认的商标，照 workspace 的 foundations/logos/brand/symbol.svg。
 * 项目换成自己的商标时改这个文件，用到它的地方会一起变
 */
export function BrandLogo() {
  const color = useColor("brand-on-solid");
  return (
    <View
      // 下面写着名称，标志只是装饰，读屏跳过
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="h-18 w-18 items-center justify-center rounded-ui-2xl bg-ui-brand-solid"
    >
      <Svg width={40} height={40} viewBox="0 0 100 100">
        <Path
          fill={color}
          d="M22 0H38A8 8 0 0 1 46 8V46A8 8 0 0 0 54 54H92A8 8 0 0 1 100 62V78A22 22 0 0 1 78 100H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0Z"
        />
        <Circle cx={77} cy={23} r={23} fill={color} />
      </Svg>
    </View>
  );
}
