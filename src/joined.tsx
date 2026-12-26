import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

type Joined = {
  /** 报了哪天的名，没报名是 undefined */
  joinedOn: Date | undefined;
  setJoinedOn: (day: Date | undefined) => void;
};

const JoinedContext = createContext<Joined>({ joinedOn: undefined, setJoinedOn: () => {} });

/** 走流程时，几页之间共用的报名结果。退回目录就清空 */
export function JoinedProvider({ children }: { children: ReactNode }) {
  const [joinedOn, setJoinedOn] = useState<Date>();
  const value = useMemo(() => ({ joinedOn, setJoinedOn }), [joinedOn]);
  return <JoinedContext value={value}>{children}</JoinedContext>;
}

export const useJoined = () => useContext(JoinedContext);
