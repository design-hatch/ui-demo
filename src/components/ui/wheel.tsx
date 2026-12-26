import { memo, useEffect, useRef, useState } from "react";
import { type AccessibilityActionEvent, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  interpolate,
  ReduceMotion,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { haptic } from "@/components/ui/haptics";
import { cx } from "@/components/ui/lib";
import { move } from "@/components/ui/motion";
import { Text } from "@/components/ui/text";

/** 滚轮的高度：选中的一行 52，上下各两行，44 和 36 */
const HEIGHT = 212;
/** 手指走这么远，滚过一行 */
const ROW = 44;
/** 单位占的宽度 */
const UNIT = 28;

/** 离中间几行 */
const STOPS = [0, 1, 2, 3];
/** 这一行的中间离滚轮中间多远。第 3 行已经在外面 */
const OFFSETS = [0, 48, 88, 124];
/** 字号 20、16、14，都用 20 的字缩小 */
const SCALES = [1, 0.8, 0.7, 0.7];
const OPACITIES = [1, 1, 0.6, 0];

/** 松手以后减速有多快，越大停得越快 */
const FRICTION = 4;
/** 快滚到头时最多刹这么急 */
const MAX_FRICTION = 12;
/** 滚到头以后，越拉越紧 */
const RESISTANCE = 0.3;
/** 手指挪动不到这么多算点按 */
const TAP = 4;

/**
 * 不管有多少项，只画这么几行，滚出去的从另一头再进来。
 * 看得见的只有 5 行，两头多备几行：换字要等 React，滚得快时来不及，会露出旧的字
 */
const SLOTS = 15;

/** 第 slot 行现在轮到哪一项 */
function itemAt(slot: number, position: number) {
  "worklet";
  return slot + SLOTS * Math.round((position - slot) / SLOTS);
}

function clamp(index: number, last: number) {
  "worklet";
  return Math.min(last, Math.max(0, index));
}

/** 松手后滚到 to。speed 是松手时每秒滚几行，开头接着这个速度，慢慢停下 */
function spin(from: number, to: number, speed: number) {
  "worklet";
  const distance = to - from;
  // 剩下不到一行，或者要往回走，直接归位
  if (Math.abs(distance) < 1 || distance * speed <= 0) return move(to);
  const friction = Math.min(MAX_FRICTION, Math.max(FRICTION, speed / distance));
  // 还差半个点时当作停下
  const seconds = Math.log(Math.abs(distance) * ROW * 2) / friction;
  const end = 1 - Math.exp(-friction * seconds);
  return withTiming(to, {
    duration: seconds * 1000,
    easing: (time) => {
      "worklet";
      return (1 - Math.exp(-friction * seconds * time)) / end;
    },
    // 接着手指的动作，和系统的滚动一样，不跟随“减弱动态效果”
    reduceMotion: ReduceMotion.Never,
  });
}

export type WheelProps = {
  /** 读屏念的名称，例如“小时” */
  label: string;
  items: readonly string[];
  /** 选中第几项 */
  index: number;
  /** 松手就调用，不等滚轮停下：这时已经知道会停在哪一项 */
  onChange: (index: number) => void;
  /** 写在选中行右边的单位，例如“时” */
  unit?: string;
  /** 文字的宽度，不含单位 */
  width: number;
  /** 靠边的一列，多出来的地方也能滑 */
  edge?: "left" | "right" | "both";
};

/** 滚轮的一列，选择器用。选中行的底色由选择器画，几列共用一条 */
export function Wheel({ label, items, index, onChange, unit, width, edge }: WheelProps) {
  const last = items.length - 1;
  /** 滚到了第几项，停下来是整数 */
  const position = useSharedValue(index);
  /** 离中间最近的一项 */
  const [center, setCenter] = useState(index);

  // 使用方换了值，或者没有采用刚滚到的，都回到它给的那一项
  const target = useRef(index);
  const [releases, setReleases] = useState(0);
  const touched = useSharedValue(false);
  useEffect(() => {
    if (target.current === index) return;
    target.current = index;
    touched.set(false);
    position.set(move(index));
  }, [index, releases, position, touched]);
  const choose = (next: number) => {
    target.current = next;
    setReleases((count) => count + 1);
    if (next !== index) onChange(next);
  };

  const pass = (next: number, byHand: boolean) => {
    setCenter(next);
    if (byHand) haptic("tick");
  };
  useAnimatedReaction(
    () => clamp(Math.round(position.get()), last),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(pass, now, touched.get());
    },
  );

  /** 按下时滚到了哪里、手指在哪一行上 */
  const grabbed = useSharedValue(0);
  const row = useSharedValue(0);
  const travel = useSharedValue(0);
  const speed = useSharedValue(0);
  const pan = usePanGesture({
    // 一按下就算，正在滚的马上停住
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      cancelAnimation(position);
      touched.set(true);
      grabbed.set(position.get());
      // 选中行高 52，旁边的一行高 44
      const away = event.y - HEIGHT / 2;
      row.set(Math.sign(away) * (Math.abs(away) < 26 ? 0 : Math.abs(away) < 70 ? 1 : 2));
      travel.set(0);
      speed.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      travel.set(Math.max(travel.get(), Math.abs(event.translationY)));
      const next = grabbed.get() - event.translationY / ROW;
      const inside = clamp(next, last);
      position.set(inside + (next - inside) * RESISTANCE);
    },
    onDeactivate: (event) => {
      "worklet";
      speed.set(-event.velocityY / ROW);
    },
    onFinalize: () => {
      "worklet";
      const from = position.get();
      // 没在滚的时候点一下，选中点到的那一行
      const tapped = travel.get() < TAP && Number.isInteger(grabbed.get());
      const landing = tapped ? grabbed.get() + row.get() : from + speed.get() / FRICTION;
      const to = clamp(Math.round(landing), last);
      position.set(tapped ? move(to) : spin(from, to, speed.get()));
      scheduleOnRN(choose, to);
    },
  });

  // 读屏上下轻扫，一次换一项
  const step = ({ nativeEvent }: AccessibilityActionEvent) => {
    const next = index + (nativeEvent.actionName === "increment" ? 1 : -1);
    if (next >= 0 && next <= last) onChange(next);
  };
  // “09”念成“9”
  const spoken = `${items[index]?.replace(/^0(?=\d)/, "") ?? ""}${unit ?? ""}`;

  return (
    <GestureDetector gesture={pan}>
      <View
        collapsable={false}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: spoken }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={step}
        style={{
          flexBasis: width + (unit ? UNIT : 0),
          flexGrow: edge ? 1 : 0,
          flexShrink: 1,
          height: HEIGHT,
        }}
        className={cx(
          "flex-row",
          edge === "left" ? "justify-end" : edge === "right" ? "justify-start" : "justify-center",
        )}
      >
        <View style={{ width }} className="shrink">
          {Array.from({ length: SLOTS }, (_, slot) => {
            const item = itemAt(slot, center);
            return (
              <Row
                key={slot}
                slot={slot}
                position={position}
                text={items[item]}
                far={Math.abs(item - center) > 1}
              />
            );
          })}
        </View>
        {unit !== undefined && (
          <View style={{ width: UNIT }} className="justify-center">
            <Text className="text-ui-md text-ui-brand-text">{unit}</Text>
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

/** 一行有灰字和选中的蓝字两份，按位置切换。不等 React 换类名：滚得快时会慢半拍，蓝字落在底色外面 */
const Row = memo(function Row({
  slot,
  position,
  text,
  far,
}: {
  slot: number;
  position: SharedValue<number>;
  /** 前后没有内容时是 undefined */
  text: string | undefined;
  /** 最上和最下的一行，颜色更淡 */
  far: boolean;
}) {
  const place = useAnimatedStyle(() => {
    const distance = itemAt(slot, position.get()) - position.get();
    const rows = Math.abs(distance);
    return {
      opacity: interpolate(rows, STOPS, OPACITIES, "clamp"),
      transform: [
        { translateY: Math.sign(distance) * interpolate(rows, STOPS, OFFSETS, "clamp") },
        { scale: interpolate(rows, STOPS, SCALES, "clamp") },
      ],
    };
  });
  /** 是不是选中的那一行，跨过底色的边时切换 */
  const chosen = useDerivedValue(() => {
    const rows = Math.abs(itemAt(slot, position.get()) - position.get());
    return interpolate(rows, [0.45, 0.55], [1, 0], "clamp");
  });
  const strong = useAnimatedStyle(() => ({ opacity: chosen.get() }));
  const plain = useAnimatedStyle(() => ({ opacity: 1 - chosen.get() }));
  return (
    <Animated.View style={[styles.row, place]}>
      <Animated.View style={[StyleSheet.absoluteFill, plain]}>
        <Text
          numberOfLines={1}
          className={cx(
            "text-center text-ui-2xl",
            far ? "text-ui-text-tertiary" : "text-ui-text-secondary",
          )}
        >
          {text}
        </Text>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, strong]}>
        <Text
          numberOfLines={1}
          className="text-center text-ui-2xl font-semibold text-ui-brand-text"
        >
          {text}
        </Text>
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  // 20 号字的行高是 30，上下居中
  row: { position: "absolute", left: 0, right: 0, top: HEIGHT / 2 - 15, height: 30 },
});
