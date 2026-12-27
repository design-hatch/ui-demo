import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";
import { Button } from "@/components/ui/button";
import { ArrowUpIcon } from "@/components/ui/icons";
import { useColor } from "@/components/ui/lib";
import { ListStatus } from "@/components/ui/parts/list-status";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

/** idle 还能继续加载，loading 正在加载，end 没有更多，error 这次没加载出来 */
export type LoadMoreStatus = "idle" | "loading" | "end" | "error";

export type LoadMoreProps = {
  status: LoadMoreStatus;
  /** 失败时点“重试”调用，已经加载的内容不变 */
  onRetry?: () => void;
};

/** 上拉加载 LoadMore：接在列表最后。FlatList 传 loadMore 就会自带；图文卡片接在最后一张下面 */
export function LoadMore({ status, onRetry }: LoadMoreProps) {
  const color = useColor("text-secondary");
  useEffect(() => {
    if (status === "error") {
      AccessibilityInfo.announceForAccessibilityWithOptions("加载失败", { queue: true });
    }
  }, [status]);

  if (status === "loading") {
    return <ListStatus icon={<Spinner size={20} color={color} />} label="正在加载…" />;
  }
  if (status === "end") return <ListStatus tone="tertiary" label="没有更多了" />;
  if (status === "error") {
    return (
      <ListStatus icon={<StatusIcon tone="error" size={20} />} tone="error" label="加载失败">
        {onRetry && <Button variant="ghost" size="sm" label="重试" onPress={onRetry} />}
      </ListStatus>
    );
  }
  return <ListStatus icon={<ArrowUpIcon size={20} color={color} />} label="上拉加载更多" />;
}
