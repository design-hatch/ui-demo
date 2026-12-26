import { useEffect, useState } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from "react-native";
import { ImageIcon, ImageOffIcon } from "@/components/ui/icons";
import { spokenState, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

export type ImageState = "loading" | "loaded" | "error";

export type ImageFillProps = {
  /** 传 null 表示还没拿到地址，一直显示加载中 */
  source: ImageSourcePropType | null;
  /** 图里是什么。不传就是装饰，读屏跳过 */
  accessibilityLabel?: string;
  /** 图片外面整块念成一句时用，例如消息气泡：里面的“点按重试”读屏点不到，要在外面说明并给出操作 */
  onStateChange?: (state: ImageState) => void;
};

/** 铺满父级的一张图，裁掉多出来的部分；加载中和加载失败时显示占位。图片、卡片、轮播共用，圆角和高度由父级决定 */
export function ImageFill({ source, accessibilityLabel, onStateChange }: ImageFillProps) {
  /** 每重试一次加一 */
  const [attempt, setAttempt] = useState(0);
  // 换了图或重试时跟着变，让图片重新挂载、重新加载
  const key = `${attempt} ${JSON.stringify(source)}`;
  // 记住结果是哪一次的，对不上就还在加载。不用 onLoadStart：iOS 上图片能马上拿到时，它比 onLoad 还晚到
  const [result, setResult] = useState<{ key: string; state: Exclude<ImageState, "loading"> }>();
  const state = result?.key === key ? result.state : "loading";
  // 只在状态变了时通知
  useEffect(() => onStateChange?.(state), [state]);
  const loadingColor = useColor("text-disabled");
  const errorColor = useColor("text-secondary");

  return (
    <View className="flex-1 bg-ui-bg-disabled">
      {source !== null && (
        <Image
          key={key}
          source={source}
          fadeDuration={0}
          onLoad={() => setResult({ key, state: "loaded" })}
          onError={() => setResult({ key, state: "error" })}
          accessible={false}
          importantForAccessibility="no"
          // 写在 style 里：不写死宽高时，图片会按自己的大小显示
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        />
      )}
      {state === "error" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${accessibilityLabel ?? "图片"}，加载失败`}
          accessibilityHint="点按重试"
          onPress={() => setAttempt(attempt + 1)}
          className="flex-1"
        >
          {({ pressed }) => (
            <View className="flex-1 items-center justify-center gap-1">
              <PressLayer pressed={pressed} />
              <ImageOffIcon size={24} color={errorColor} />
              <Text className="text-ui-xs text-ui-text-secondary">点按重试</Text>
            </View>
          )}
        </Pressable>
      ) : (
        <View
          accessible={accessibilityLabel !== undefined}
          accessibilityRole="image"
          accessibilityLabel={accessibilityLabel}
          {...spokenState({ busy: state === "loading" })}
          className="flex-1 items-center justify-center"
        >
          {state === "loading" && <ImageIcon size={32} color={loadingColor} />}
        </View>
      )}
    </View>
  );
}
