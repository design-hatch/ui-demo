import { type NavigationAction, useNavigation, usePreventRemove } from "expo-router";
import { useEffect, useState } from "react";

/**
 * 离开前先问一声：点返回、从左边缘右滑、按 Android 返回键都会拦下来。
 * ask 是要先问，block 是现在不能走（例如正在提交），allow 是直接走
 */
export function useLeaveGuard(mode: "allow" | "ask" | "block") {
  const navigation = useNavigation();
  const [blocked, setBlocked] = useState<NavigationAction>();
  // 等拦截关掉以后再执行，否则又会被自己拦下来
  const [leaving, setLeaving] = useState<() => void>();

  usePreventRemove(mode !== "allow" && !leaving, ({ data }) => {
    if (mode === "ask") setBlocked(data.action);
  });
  useEffect(() => leaving?.(), [leaving]);

  return {
    asking: blocked !== undefined,
    stay: () => setBlocked(undefined),
    /** 用户选了离开：接着做刚才被拦下的那一步 */
    leave: () => {
      if (blocked) setLeaving(() => () => navigation.dispatch(blocked));
      setBlocked(undefined);
    },
    /** 不用再问，直接去别的页面，例如提交成功以后 */
    leaveBy: (go: () => void) => setLeaving(() => go),
  };
}
