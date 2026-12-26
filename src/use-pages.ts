import { useCallback, useEffect, useRef, useState } from "react";
import type { LoadMoreStatus } from "@/components/ui/load-more";
import type { ApiError } from "./api";
import type { Page } from "./api-types";

/** 分页列表。load 要写在组件外面 */
export function usePages<Item extends { id: string }>(load: (page: number) => Promise<Page<Item>>) {
  const [items, setItems] = useState<Item[]>();
  const [error, setError] = useState<ApiError>();
  const [status, setStatus] = useState<LoadMoreStatus>("idle");
  const [loading, setLoading] = useState(true);
  const page = useRef(1);
  const busy = useRef(false);

  /** 重新从第一页拿。出错时原来的内容留着，照样抛出来 */
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const first = await load(1);
      page.current = 1;
      setItems(first.items);
      setStatus(first.hasMore ? "idle" : "end");
      setError(undefined);
    } catch (reason) {
      setError(reason as ApiError);
      throw reason;
    } finally {
      setLoading(false);
    }
  }, [load]);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus("loading");
    try {
      const next = await load(page.current + 1);
      page.current += 1;
      setItems((all = []) => [...all, ...next.items]);
      setStatus(next.hasMore ? "idle" : "end");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }, [load]);

  useEffect(() => {
    reload().catch(() => {});
  }, [reload]);

  return { items, error, loading, reload, status, loadMore };
}
