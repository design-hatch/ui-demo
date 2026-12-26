import {
  AndroidHaptics,
  impactAsync,
  ImpactFeedbackStyle,
  notificationAsync,
  NotificationFeedbackType,
  performAndroidHapticsAsync,
  selectionAsync,
} from "expo-haptics";
import { Platform } from "react-native";

/** 每种时机在两个系统上各用哪种预设的震动。普通按钮、切换页面、滚动和打字都不震 */
const HAPTICS = {
  /** 选择器滚过一格、索引条换字母 */
  tick: { ios: selectionAsync, android: AndroidHaptics.Segment_Tick },
  /** 下拉到可以松手、左滑过一半 */
  threshold: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    // expo-haptics 没有 GESTURE_THRESHOLD_ACTIVATE，用同一组里的 GESTURE_START
    android: AndroidHaptics.Gesture_Start,
  },
  /** 长按弹出菜单 */
  "long-press": {
    ios: () => impactAsync(ImpactFeedbackStyle.Medium),
    android: AndroidHaptics.Long_Press,
  },
  /** 扫到码 */
  detect: {
    ios: () => impactAsync(ImpactFeedbackStyle.Light),
    android: AndroidHaptics.Confirm,
  },
  /** 重要的提交成功 */
  success: {
    ios: () => notificationAsync(NotificationFeedbackType.Success),
    android: AndroidHaptics.Confirm,
  },
  /** 重要的提交失败 */
  error: {
    ios: () => notificationAsync(NotificationFeedbackType.Error),
    android: AndroidHaptics.Reject,
  },
} as const;

/** 震一下，跟随手机的震动开关。项目有自己的震动封装时，把本文件改成转发即可 */
export function haptic(moment: keyof typeof HAPTICS): void {
  const { ios, android } = HAPTICS[moment];
  // 震动只是附加的反馈，设备不支持时忽略
  (Platform.OS === "ios" ? ios() : performAndroidHapticsAsync(android)).catch(() => {});
}
