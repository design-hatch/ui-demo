import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { ImageFill } from "@/components/ui/image-fill";
import { PageIndicator } from "@/components/ui/page-indicator";
import { PressLayer } from "@/components/ui/press-layer";

/** 第一张离左边、最后一张离右边的距离 */
const MARGIN = 16;
/** 两张之间的距离。整张的和边距一样宽，停住时旁边那张正好在外面，不会露出一条边 */
const GAPS = { full: MARGIN, peek: 12 } as const;
/** 自动播放时每张停多久，单位毫秒 */
const STAY = 5000;

export type CarouselItem = {
  /** 传 null 表示还没拿到地址，显示占位 */
  image: ImageSourcePropType | null;
  /** 图里是什么，读屏会念 */
  label: string;
  onPress?: () => void;
};

export type CarouselProps = {
  items: readonly CarouselItem[];
  /** full 一次一张，左右各留 16；peek 露出下一张的一部分 */
  type?: "full" | "peek";
  /**
   * 每 5 秒翻一张。手指按住时先停下，自己翻过以后就不再自动翻；滑到屏幕外面、开着“减弱动态效果”或读屏时也不翻。
   * 换到别的页面后它还在后面的，由使用方改成 false
   */
  autoPlay?: boolean;
  /** 读屏念的名称 */
  accessibilityLabel?: string;
  /** 只用来排布。左右已经留了 16，外面不要再留 */
  className?: string;
  testID?: string;
};

/** 轮播 Carousel：左右滑动看几张大图，下面显示翻到了第几张 */
export function Carousel({
  items,
  type = "full",
  autoPlay = false,
  accessibilityLabel = "轮播图",
  className,
  testID,
}: CarouselProps) {
  const screen = useWindowDimensions();
  const box = useRef<ComponentRef<typeof View>>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  // 量出来之前先当成和屏幕一样宽
  const [width, setWidth] = useState(screen.width);
  const [reached, setReached] = useState(0);

  const last = items.length - 1;
  const index = Math.max(0, Math.min(reached, last));
  const slide = type === "full" ? width - MARGIN * 2 : Math.round(width * 0.8);
  const gap = GAPS[type];
  const step = slide + gap;
  // 露出下一张时，最后一张靠右停，不会在右边留一块空
  const end = Math.max(0, MARGIN * 2 + step * last + slide - width);
  const offsets = items.map((_, page) => Math.min(page * step, end));

  const [held, setHeld] = useState(false);
  const [swiped, setSwiped] = useState(false);
  const still = useReducedMotion();
  const screenReader = useScreenReader();
  const playing = autoPlay && last > 0 && !held && !swiped && !still && !screenReader;
  const next = offsets[index === last ? 0 : index + 1] ?? 0;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      box.current?.measureInWindow((x, y, boxWidth, height) => {
        const visible = x < screen.width && x + boxWidth > 0 && y < screen.height && y + height > 0;
        if (visible) scroller.current?.scrollTo({ x: next, animated: true });
      });
    }, STAY);
    return () => clearInterval(timer);
  }, [playing, next, screen.width, screen.height]);

  const turn = (page: number) => {
    if (page < 0 || page > last) return;
    // 直接翻过去，读屏马上能念出新的一张
    setReached(page);
    scroller.current?.scrollTo({ x: offsets[page], animated: false });
  };
  const item = items[index];
  if (!item) return null;

  return (
    <View
      ref={box}
      // 读屏把整个轮播当成一个，上下滑动翻页，点两下打开当前这张
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: `第 ${index + 1} 张，共 ${items.length} 张，${item.label}` }}
      accessibilityActions={[
        { name: "increment", label: "下一张" },
        { name: "decrement", label: "上一张" },
        ...(item.onPress ? [{ name: "activate" }] : []),
      ]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => {
        if (actionName === "activate") item.onPress?.();
        else turn(actionName === "increment" ? index + 1 : index - 1);
      }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      testID={testID}
      className={className}
    >
      <ScrollView
        ref={scroller}
        importantForAccessibility="no-hide-descendants"
        horizontal
        showsHorizontalScrollIndicator={false}
        // 滑得再快也只翻一张。不用 snapToOffsets：iOS 上它不理会 disableIntervalMomentum
        snapToInterval={step}
        disableIntervalMomentum
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={({ nativeEvent: { contentOffset } }) =>
          setReached(Math.max(0, Math.min(Math.round(contentOffset.x / step), last)))
        }
        // 宽度变了（转屏、展开折叠屏）还停在原来那张
        onContentSizeChange={() =>
          scroller.current?.scrollTo({ x: offsets[index], animated: false })
        }
        onTouchStart={() => setHeld(true)}
        onTouchEnd={() => setHeld(false)}
        onTouchCancel={() => setHeld(false)}
        onScrollBeginDrag={() => setSwiped(true)}
        contentContainerStyle={{ paddingHorizontal: MARGIN, gap }}
      >
        {items.map((each, page) => (
          <View key={page} style={{ width: slide }} className="h-45 overflow-hidden rounded-ui-3xl">
            <Slide {...each} />
          </View>
        ))}
      </ScrollView>
      {last > 0 && (
        <View importantForAccessibility="no-hide-descendants" className="mt-2 items-center">
          <PageIndicator index={index} count={items.length} />
        </View>
      )}
    </View>
  );
}

function Slide({ image, onPress }: CarouselItem) {
  if (!onPress) return <ImageFill source={image} />;
  return (
    <Pressable onPress={onPress} className="flex-1">
      {({ pressed }) => (
        <>
          <ImageFill source={image} />
          {/* 图片会盖住底下的，所以放在后面 */}
          <PressLayer pressed={pressed} />
        </>
      )}
    </Pressable>
  );
}

/** 读屏开着没有 */
function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setEnabled);
    const listener = AccessibilityInfo.addEventListener("screenReaderChanged", setEnabled);
    return () => listener.remove();
  }, []);
  return enabled;
}
