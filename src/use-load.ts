import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError } from "./api";

/** 第一次打开加载一份数据。load 要用 useCallback 或者写在组件外面 */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<ApiError>();
  const [loading, setLoading] = useState(true);
  const alive = useRef(true);

  /** 出错时照样抛出来，PullRefresh 靠它显示“刷新失败” */
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const next = await load();
      if (!alive.current) return;
      setData(next);
      setError(undefined);
    } catch (reason) {
      if (alive.current) setError(reason as ApiError);
      throw reason;
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    alive.current = true;
    reload().catch(() => {});
    return () => {
      alive.current = false;
    };
  }, [reload]);

  return { data, error, loading, reload, setData };
}
