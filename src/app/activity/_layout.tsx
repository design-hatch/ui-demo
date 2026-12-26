import { Stack } from "expo-router";
import { ActivityProvider } from "../../activity";
import { useStatusBarStyle } from "../../status-bar";

export default function ActivityLayout() {
  return (
    <ActivityProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          statusBarStyle: useStatusBarStyle(),
          fullScreenGestureEnabled: false,
        }}
      />
    </ActivityProvider>
  );
}
