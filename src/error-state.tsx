import { PageState } from "@/components/ui/page-state";
import type { ApiError } from "./api";
import { StateArea } from "./layouts/state-area";

/** 整页加载失败。四种失败分别写清楚原因 */
export function ErrorState({
  error,
  retrying,
  onRetry,
}: {
  error: ApiError;
  retrying: boolean;
  onRetry: () => void;
}) {
  const primary = { label: retrying ? "正在重试" : "重试", onPress: onRetry, loading: retrying };
  return (
    <StateArea>
      {error.kind === "offline" ? (
        <PageState type="offline" title="没有网络" message="连上网以后再试一次。" primary={primary} />
      ) : error.kind === "timeout" ? (
        // PageState 没有“超时”这一种，只能借用 error
        <PageState type="error" title="等了太久没有回应" message="网络可能不太好，再试一次。" primary={primary} />
      ) : (
        <PageState type="error" title="加载失败" message="服务器出了点问题，过一会儿再试。" primary={primary} />
      )}
    </StateArea>
  );
}
