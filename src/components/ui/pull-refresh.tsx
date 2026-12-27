import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type ScrollViewProps,
  StyleSheet,
  View,
} from "react-native";
import {
  GestureDetector,
  useNativeGesture,
  usePanGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  scrollTo,
  type SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { haptic } from "@/components/ui/haptics";
import { ArrowDownIcon, ArrowUpIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { ListStatus } from "@/components/ui/parts/list-status";
import { DURATION, move } from "@/components/ui/motion";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

/** 拉开超过这么多就可以松手，也是提示那一行的高度 */
const OPEN = 56;
/** 结果停多久，单位毫秒 */
const STAY = 1000;
/** iOS 滚到头以后还能继续拉，直接用它；Android 拉不动，自己跟着手指挪 */
const BOUNCES = Platform.OS === "ios";
/** Android 上手指走多少、内容走多少，和 iOS 的手感接近 */
const RESISTANCE = 0.5;

type ScrollRef = ComponentRef<typeof ScrollView>;
type Phase = "pulling" | "ready" | "refreshing" | "success" | "error";

export type PullRefreshProps = Omit<ScrollViewProps, "refreshControl" | "bounces" | "ref"> & {
  /**
   * 松手以后调用。返回的 Promise 完成就显示“已更新”，出错就显示“刷新失败”。
   * TanStack Query 的 refetch 默认出错也算完成，要写成 refetch({ throwOnError: true })
   */
  onRefresh: () => Promise<unknown>;
  /** 一打开就刷新一次：先显示上次的内容，同时去拿新的 */
  defaultRefreshing?: boolean;
  ref?: Ref<ScrollRef>;
  /** 外框的排布和底色，例如 bg-ui-bg-surface */
  className?: string;
};

/**
 * 下拉刷新 PullRefresh：代替 ScrollView，要放在有固定高度的地方。FlatList 传 onRefresh 就会自带。
 * 刷新时原来的内容保留。读屏时拉不动，页面上另放一个刷新的办法
 */
export function PullRefresh({
  onRefresh,
  defaultRefreshing = false,
  className,
  ref,
  onScroll,
  onScrollBeginDrag,
  onScrollEndDrag,
  ...props
}: PullRefreshProps) {
  const [phase, setPhase] = useState<Phase>(defaultRefreshing ? "refreshing" : "pulling");
  /** iOS 自己拉开了多少 */
  const native = useSharedValue(0);
  /** 我们撑开了多少：Android 跟着手指走，刷新时停在 OPEN */
  const held = useSharedValue(defaultRefreshing ? OPEN : 0);
  const offset = useSharedValue(0);
  const dragging = useSharedValue(false);
  const ready = useSharedValue(false);
  /** 正在刷新或者显示结果，这时再拉不会重来 */
  const busy = useSharedValue(defaultRefreshing);

  const latest = useRef(onRefresh);
  useEffect(() => {
    latest.current = onRefresh;
  }, [onRefresh]);
  const load = useCallback(() => {
    latest.current().then(
      () => setPhase("success"),
      () => setPhase("error"),
    );
  }, []);
  const refresh = () => {
    setPhase("refreshing");
    load();
  };
  // 只在一开始刷新一次，后面再改 defaultRefreshing 不算
  const started = useRef(!defaultRefreshing);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load();
  }, [load]);
  const cross = (enough: boolean) => {
    setPhase(enough ? "ready" : "pulling");
    if (enough) haptic("threshold");
  };

  useEffect(() => {
    if (phase !== "success" && phase !== "error") return;
    AccessibilityInfo.announceForAccessibilityWithOptions(LABELS[phase], { queue: true });
    const close = setTimeout(() => held.set(move(0)), STAY);
    const reset = setTimeout(() => {
      busy.set(false);
      setPhase("pulling");
    }, STAY + DURATION.normal);
    return () => {
      clearTimeout(close);
      clearTimeout(reset);
    };
  }, [phase, held, busy]);

  const track = (pulled: number) => {
    "worklet";
    const enough = pulled > OPEN;
    if (busy.get() || enough === ready.get()) return;
    ready.set(enough);
    scheduleOnRN(cross, enough);
  };
  const release = () => {
    "worklet";
    if (busy.get()) return;
    if (ready.get()) {
      ready.set(false);
      busy.set(true);
      scheduleOnRN(refresh);
      held.set(BOUNCES ? OPEN : move(OPEN));
    } else held.set(move(0));
  };

  const scroller = useAnimatedRef<ScrollRef>();
  const attach = useCallback(
    (instance: ScrollRef | null) => {
      scroller(instance);
      if (typeof ref === "function") ref(instance);
      else if (ref) ref.current = instance;
    },
    [scroller, ref],
  );
  const events = useAnimatedScrollHandler({
    onBeginDrag: () => {
      dragging.set(true);
    },
    onScroll: ({ contentOffset: { y } }) => {
      offset.set(y);
      if (BOUNCES) {
        native.set(Math.max(0, -y));
        // 惯性滚到头也会弹出一截，那不算下拉
        if (dragging.get()) track(native.get());
      } else if (held.get() > 0 && y > 0 && !busy.get()) {
        // 拉开以后往回推，先收起空出来的这一截，列表不跟着滚
        scrollTo(scroller, 0, 0, false);
      }
    },
    onEndDrag: () => {
      dragging.set(false);
      if (BOUNCES) release();
    },
  });

  // 刷新时停在 OPEN：系统往回弹多少，我们就补上多少，中间不会跳
  const list = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(0, held.get() - native.get()) }],
  }));
  const row = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(held.get(), native.get()) - OPEN }],
  }));

  const content = (
    <Scroller
      {...props}
      ref={attach}
      scrollEventThrottle={1}
      // Android 滚到头的拉伸效果会和下拉叠在一起
      overScrollMode="never"
      listeners={{ onScroll, onScrollBeginDrag, onScrollEndDrag }}
      onScroll={events}
    />
  );
  const waiting = phase === "pulling" || phase === "ready";
  return (
    <View className={cx("flex-1 overflow-hidden", className)}>
      <Animated.View
        // 没拉开时它在外框上面，看不见，也不要让读屏念到
        accessibilityElementsHidden={waiting}
        importantForAccessibility={waiting ? "no-hide-descendants" : "auto"}
        style={[styles.row, row]}
      >
        <Status phase={phase} />
      </Animated.View>
      <Animated.View style={[styles.list, list]}>
        {BOUNCES ? (
          content
        ) : (
          <DragDown offset={offset} held={held} busy={busy} onPull={track} onRelease={release}>
            {content}
          </DragDown>
        )}
      </Animated.View>
    </View>
  );
}

const LABELS: Record<Phase, string> = {
  pulling: "下拉刷新",
  ready: "松开刷新",
  refreshing: "正在刷新…",
  success: "已更新",
  error: "刷新失败，请重试",
};

function Status({ phase }: { phase: Phase }) {
  const arrow = useColor(phase === "ready" ? "brand-text" : "text-secondary");
  const spinner = useColor("border-selected");
  const label = LABELS[phase];
  if (phase === "success" || phase === "error") {
    return <ListStatus icon={<StatusIcon tone={phase} size={20} />} tone={phase} label={label} />;
  }
  if (phase === "refreshing") {
    return <ListStatus icon={<Spinner size={20} color={spinner} />} label={label} />;
  }
  return phase === "ready" ? (
    <ListStatus icon={<ArrowUpIcon size={20} color={arrow} />} tone="brand" label={label} />
  ) : (
    <ListStatus icon={<ArrowDownIcon size={20} color={arrow} />} label={label} />
  );
}

/** Android 用：列表滚到顶以后继续往下拖，跟着手指撑开 */
function DragDown({
  offset,
  held,
  busy,
  onPull,
  onRelease,
  children,
}: {
  offset: SharedValue<number>;
  held: SharedValue<number>;
  busy: SharedValue<boolean>;
  onPull: (pulled: number) => void;
  onRelease: () => void;
  children: ReactNode;
}) {
  /** 从手指走到哪里开始算下拉 */
  const from = useSharedValue(0);
  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-10, 10],
    onActivate: (event) => {
      "worklet";
      from.set(event.translationY);
    },
    onUpdate: (event) => {
      "worklet";
      if (busy.get()) return;
      const pulled = (event.translationY - from.get()) * RESISTANCE;
      // 列表还没滚到顶，或者已经推回去了：留给列表滚，下次从这里重新算
      if ((held.get() === 0 && offset.get() > 0) || pulled <= 0) {
        from.set(event.translationY);
        held.set(0);
        onPull(0);
        return;
      }
      held.set(pulled);
      onPull(pulled);
    },
    onDeactivate: () => {
      "worklet";
      onRelease();
    },
  });
  const gesture = useSimultaneousGestures(pan, scroll);
  return <GestureDetector gesture={gesture}>{children}</GestureDetector>;
}

type ScrollListener = ((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | undefined;

/** 动画用的滚动事件会占掉 onScroll 这几个属性，使用方和虚拟列表自己的监听从 listeners 传进来 */
const Scroller = Animated.createAnimatedComponent(function Scroller({
  listeners,
  ...props
}: Omit<ScrollViewProps, "ref"> & {
  ref?: Ref<ScrollRef>;
  listeners: Record<"onScroll" | "onScrollBeginDrag" | "onScrollEndDrag", ScrollListener>;
}) {
  return <ScrollView {...props} {...listeners} />;
});

const styles = StyleSheet.create({
  row: { position: "absolute", top: 0, left: 0, right: 0, height: OPEN },
  list: { flex: 1 },
});
