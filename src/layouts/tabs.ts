import { UserIcon } from "@/components/ui/icons";
import type { TabBarItem } from "@/components/ui/tab-bar";
import { CompassIcon, HouseIcon, MessageIcon } from "../sample-icons";

export type SampleTab = "index" | "discover" | "messages" | "me";

/** 一级页面，顺序和名字对应 app/sample/(tabs)/ 里的文件 */
export const TABS: readonly TabBarItem<SampleTab>[] = [
  { value: "index", label: "首页", icon: HouseIcon },
  { value: "discover", label: "发现", icon: CompassIcon },
  { value: "messages", label: "消息", icon: MessageIcon, unread: 3 },
  { value: "me", label: "我的", icon: UserIcon },
];
