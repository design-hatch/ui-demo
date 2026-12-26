import { createContext, type ReactNode, useContext } from "react";
import { api } from "./api";
import { useLoad } from "./use-load";

/** 活动详情，几个页面共用一份，报名以后重新拿 */
const ActivityContext = createContext<ReturnType<typeof useActivityLoad> | null>(null);
const useActivityLoad = () => useLoad(api.activity);

export function ActivityProvider({ children }: { children: ReactNode }) {
  return <ActivityContext value={useActivityLoad()}>{children}</ActivityContext>;
}

export function useActivity() {
  const value = useContext(ActivityContext);
  if (!value) throw new Error("外面要有 ActivityProvider");
  return value;
}
