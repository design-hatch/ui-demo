import { useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

/** 内容滚过 after 没有，用来换顶部栏的样子。换掉滚动的内容时调用 reset */
export function useScrolled(after = 0) {
  const [scrolled, setScrolled] = useState(false);
  return {
    scrolled,
    onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) =>
      setScrolled(nativeEvent.contentOffset.y > after),
    reset: () => setScrolled(false),
  };
}
