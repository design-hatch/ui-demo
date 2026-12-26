import "../global.css";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useColor } from "@/components/ui/lib";
import { Toaster } from "@/components/ui/toast";

import { useStatusBarStyle } from "../status-bar";
import { useDark } from "../theme";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  const theme = useDark() ? DarkTheme : DefaultTheme;
  const background = useColor("bg-page");
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider value={{ ...theme, colors: { ...theme.colors, background } }}>
            <Stack
              screenOptions={{
                headerShown: false,
                statusBarStyle: useStatusBarStyle(),
                fullScreenGestureEnabled: false,
              }}
            />
          <Toaster />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
