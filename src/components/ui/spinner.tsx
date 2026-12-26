import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

/** 转一圈的时间，单位毫秒 */
const TURN = 1000;

const SHAPES = {
  16: {
    width: 2,
    track: "M8 1.8a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 1 1 0-12.4z",
    arc: "M8 1.8a6.2 6.2 0 0 1 5.826 8.321",
  },
  20: {
    width: 2.5,
    track: "M10 2.25a7.75 7.75 0 1 1 0 15.5 7.75 7.75 0 1 1 0-15.5z",
    arc: "M10 2.25a7.75 7.75 0 0 1 7.283 10.401",
  },
  24: {
    width: 3,
    track: "M12 2.7a9.3 9.3 0 1 1 0 18.6 9.3 9.3 0 1 1 0-18.6z",
    arc: "M12 2.7a9.3 9.3 0 0 1 8.739 12.481",
  },
  40: {
    width: 4,
    track: "M20 4a16 16 0 1 1 0 32 16 16 0 1 1 0-32z",
    arc: "M20 4a16 16 0 0 1 15.035 21.472",
  },
} as const;

/**
 * 加载图标 Spinner：转圈都用它，不另画。onSolid 用在品牌色、红色这类实色底上，轨道深一些。
 * 打开“减弱动态效果”时停住不转，所以旁边要有文字，例如“正在加载…”
 */
export function Spinner({
  size = 20,
  color,
  onSolid = false,
}: {
  size?: keyof typeof SHAPES;
  color: string;
  onSolid?: boolean;
}) {
  const still = useReducedMotion();
  const angle = useSharedValue(0);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  useEffect(() => {
    if (still) return;
    angle.set(0);
    angle.set(withRepeat(withTiming(360, { duration: TURN, easing: Easing.linear }), -1));
    return () => cancelAnimation(angle);
  }, [still, angle]);

  const shape = SHAPES[size];
  const stroke = {
    stroke: color,
    strokeWidth: shape.width,
    strokeLinecap: "round" as const,
    fill: "none",
  };
  return (
    <Animated.View style={[{ width: size, height: size }, spin]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Path d={shape.track} opacity={onSolid ? 0.3 : 0.2} {...stroke} />
        <Path d={shape.arc} {...stroke} />
      </Svg>
    </Animated.View>
  );
}
