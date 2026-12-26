import { Appearance, useColorScheme } from "react-native";

export type ThemeChoice = "unspecified" | "light" | "dark";

/** 只记到退出应用为止，重启后跟随系统 */
let choice: ThemeChoice = "unspecified";

export const themeChoice = () => choice;

export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  Appearance.setColorScheme(next);
}

export const useDark = () => useColorScheme() === "dark";
