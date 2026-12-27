import { type ComponentRef, type ReactNode, useEffect, useState } from "react";
import { type AccessibilityActionEvent, Pressable, ScrollView, View } from "react-native";
import { GestureDetector, useNativeGesture, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  scrollTo,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { CloseIcon } from "@/components/ui/icons";
import { cx } from "@/components/ui/lib";
import { DURATION, EASING, move } from "@/components/ui/motion";
import { PressLayer } from "@/components/ui/press-layer";
import { Sheet } from "@/components/ui/parts/sheet";
import { Text } from "@/components/ui/text";
import { useSheetSides, WIDEST } from "@/components/ui/use-sides";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type BottomSheetProps = {
  visible: boolean;
  /**
   * 点关闭、点遮罩、下拉和 Android 返回键都会调用。
   * 不传就是必须选下面的一个按钮，例如请用户看隐私政策：没有关闭按钮和拖动条，点别处也不收起
   */
  onClose?: () => void;
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  primary?: SheetAction;
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带左右边距和间隔；自己控制边距时关掉，例如通栏的列表和滚轮 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  children: ReactNode;
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({
  visible,
  onClose,
  title,
  action,
  primary,
  secondary,
  padded = true,
  scrollable = true,
  children,
  testID,
}: BottomSheetProps) {
  const body = padded ? <View className="gap-4 px-4 pb-4 pt-2">{children}</View> : children;

  return (
    <Sheet
      visible={visible}
      onClose={() => onClose?.()}
      draggable={onClose !== undefined}
      avoidKeyboard
      testID={testID}
    >
      {(pan) => (
        <>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <SheetHeader title={title} handle={onClose !== undefined}>
                {action ? (
                  <TextAction {...action} />
                ) : (
                  onClose && <IconButton icon={CloseIcon} label="关闭" onPress={onClose} />
                )}
              </SheetHeader>
            </View>
          </GestureDetector>
          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {(primary || secondary) && (
            <View className="flex-row gap-3 px-4 py-3">
              {secondary && (
                <Button
                  variant="secondary"
                  label={secondary.label}
                  onPress={secondary.onPress}
                  disabled={secondary.disabled || primary?.loading}
                  className="flex-1"
                />
              )}
              {primary && (
                <Button
                  label={primary.label}
                  onPress={primary.onPress}
                  status={primary.loading ? "loading" : "idle"}
                  disabled={primary.disabled}
                  className="flex-1"
                />
              )}
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}

/** 拖动条和标题行，children 是标题右边的按钮 */
function SheetHeader({
  title,
  handle = true,
  children,
}: {
  title: string;
  /** 不能下拉收起时不画拖动条，位置照样留着 */
  handle?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <View className="h-5 items-center justify-center">
        {handle && <View className="h-1 w-9 rounded-ui-full bg-ui-border-default" />}
      </View>
      <View className="min-h-12 flex-row items-center pl-4 pr-1">
        <Text
          accessibilityRole="header"
          className="flex-1 text-ui-xl font-semibold text-ui-text-primary"
        >
          {title}
        </Text>
        {children}
      </View>
    </>
  );
}

/** 标题右边的文字操作：高 48，左右各留 12，比文字按钮窄，字也细一档 */
function TextAction({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-12 items-center justify-center px-3">
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          <Text
            className={cx(
              "text-ui-lg font-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/** 停在哪里：title 只留标题，half 露出一部分，full 全部展开 */
export type MapSheetLevel = "title" | "half" | "full";

export type MapSheetProps = {
  title: string;
  /** 停在 half 时露出多高的内容，不算标题行和安全区，例如正好四行列表 */
  half: number;
  /** 全部展开时离父级的上边多远，给搜索框和定位按钮留出位置 */
  top: number;
  defaultLevel?: MapSheetLevel;
  /** 改成 false 就滑出屏幕，例如点了标记、换成地点卡片。再显示时停在原来的地方 */
  visible?: boolean;
  /** 传一个 shared value，当前露出多高会一直写进去：定位按钮跟着它走，地图也按它让开服务商的标志 */
  height?: SharedValue<number>;
  /** 列表项直接放，中间用分割线，不套 ListGroup */
  children: ReactNode;
  testID?: string;
};

const LEVELS: readonly MapSheetLevel[] = ["title", "half", "full"];
const SPOKEN: Record<MapSheetLevel, string> = {
  title: "只留标题",
  half: "露出一部分",
  full: "已全部展开",
};
/** 松手时按现在的速度再走多久来决定停在哪里，单位秒 */
const GLIDE = 0.15;

/**
 * 地图上的底部弹层 MapSheet：不加遮罩，地图照样能拖；没有关闭按钮，靠上下拖动展开和收起。
 * 放在地图后面，铺满同一个父级
 */
export function MapSheet(props: MapSheetProps) {
  const [area, setArea] = useState(0);
  return (
    <View
      pointerEvents="box-none"
      onLayout={(event) => setArea(event.nativeEvent.layout.height)}
      className="absolute inset-0 items-center overflow-hidden"
    >
      {area > 0 && <MapPanel {...props} area={area} />}
    </View>
  );
}

function MapPanel({
  title,
  half,
  top,
  defaultLevel = "half",
  visible = true,
  height,
  children,
  testID,
  area,
}: MapSheetProps & { area: number }) {
  const insets = useSafeAreaInsets();
  const sides = useSheetSides();
  const [level, setLevel] = useState(defaultLevel);
  const [header, setHeader] = useState(68);
  // 量出来之前当作很长
  const [content, setContent] = useState(area);
  const shut = header + insets.bottom;
  const full = Math.max(shut, Math.min(area - top, shut + content));
  const stops = { title: shut, half: Math.min(shut + half, full), full };

  /** 拖到了多高 */
  const pulled = useSharedValue(stops[defaultLevel]);
  /** 0 是滑出了屏幕，1 是露出来 */
  const shown = useSharedValue(visible ? 1 : 0);
  // 屏幕、内容的高度变了，还停在原来那一档
  useEffect(() => pulled.set(stops[level]), [stops.title, stops.half, stops.full]);
  useEffect(() => {
    shown.set(
      visible
        ? withTiming(1, { duration: DURATION.slow, easing: EASING.enter })
        : withTiming(0, { duration: DURATION.normal, easing: EASING.exit }),
    );
  }, [visible, shown]);

  const showing = useDerivedValue(() => pulled.get() * shown.get());
  useAnimatedReaction(
    () => showing.get(),
    (value) => height?.set(value),
  );
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: area - showing.get() }],
  }));

  const scroller = useAnimatedRef<ComponentRef<typeof ScrollView>>();
  /** 列表滚过了多少 */
  const offset = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
    // 往下拉开以后手指又往上推：先把面板推回去，列表不跟着滚
    if (pulled.get() < full && event.contentOffset.y > 0) scrollTo(scroller, 0, 0, false);
  });

  const settle = (next: MapSheetLevel) => {
    "worklet";
    pulled.set(move(stops[next]));
    // 没有全部展开时列表不能滚，回到最上面，前几条才看得到
    if (next !== "full") scrollTo(scroller, 0, 0, false);
    scheduleOnRN(setLevel, next);
  };

  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  /** 手指按在标题上：不管列表滚到哪里，都是拖面板 */
  const onHeader = useSharedValue(false);
  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    simultaneousWith: scroll,
    onBegin: (event) => {
      "worklet";
      onHeader.set(event.y < header);
    },
    onUpdate: (event) => {
      "worklet";
      const now = pulled.get();
      // 全部展开后归列表滚；列表滚回顶上再往下拖，才收起面板
      const list = !onHeader.get() && now >= full && (offset.get() > 0 || event.changeY < 0);
      if (!list) pulled.set(Math.min(full, Math.max(shut, now - event.changeY)));
    },
    onDeactivate: (event) => {
      "worklet";
      const now = pulled.get();
      if (now >= full) {
        scheduleOnRN(setLevel, "full");
        return;
      }
      const to = now - event.velocityY * GLIDE;
      const distance = (each: MapSheetLevel) => Math.abs(stops[each] - to);
      let nearest: MapSheetLevel = "title";
      for (const each of LEVELS) if (distance(each) < distance(nearest)) nearest = each;
      settle(nearest);
    },
  });

  // 读屏时不能拖，标题那一条换成“展开”和“收起”
  const act = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
    const next = LEVELS[LEVELS.indexOf(level) + (actionName === "increment" ? 1 : -1)];
    if (next) scheduleOnUI(settle, next);
  };

  return (
    // 位移写在 GestureDetector 外面：它的大小不跟着里面的位移走，Android 读屏会把露在它外面的几条当成在屏幕外
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
      style={[
        { position: "absolute", top: 0, width: "100%", maxWidth: WIDEST, height: full },
        slide,
      ]}
      testID={testID}
    >
      <GestureDetector gesture={pan}>
        {/* 影子不往下偏，露在上边的才够明显 */}
        <View
          className="flex-1 rounded-t-ui-3xl bg-ui-bg-raised shadow-[0_0_40px_var(--ui-shadow-lg-color)]"
          style={sides}
        >
          <View
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={title}
            accessibilityValue={{ text: SPOKEN[level] }}
            accessibilityActions={[
              { name: "increment", label: "展开" },
              { name: "decrement", label: "收起" },
            ]}
            onAccessibilityAction={act}
            onLayout={(event) => setHeader(event.nativeEvent.layout.height)}
          >
            <SheetHeader title={title} />
          </View>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView
              ref={scroller}
              bounces={false}
              overScrollMode="never"
              scrollEnabled={level === "full"}
              onScroll={onScroll}
              onContentSizeChange={(_, next) => setContent(next - insets.bottom)}
              accessibilityElementsHidden={level === "title"}
              importantForAccessibility={level === "title" ? "no-hide-descendants" : "auto"}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: insets.bottom }}
            >
              {children}
            </Animated.ScrollView>
          </GestureDetector>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}
