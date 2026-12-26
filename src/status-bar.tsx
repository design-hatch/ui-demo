import { Stack } from "expo-router";
import { useDark } from "./theme";

// 状态栏由每一屏的导航选项决定，换页时自动跟着变。不用 expo-status-bar 的组件：有了原生导航，它在 iOS 上不起作用

/** 状态栏上的字：页面底色上跟随明暗，深色的图上固定用白字 */
export const useStatusBarStyle = (onPicture = false) => (useDark() || onPicture ? "light" : "dark");

/** 图铺到屏幕最上边的页面，由路由放一个，图滚走以后把 onPicture 改成 false */
export function PictureStatusBar({ onPicture }: { onPicture: boolean }) {
  return <Stack.Screen options={{ statusBarStyle: useStatusBarStyle(onPicture) }} />;
}
