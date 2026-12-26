import { View } from "react-native";
import { PageState } from "@/components/ui/page-state";
import { TopBar } from "@/components/ui/top-bar";

/** 还没做的一级页面先占住位置，标签栏才能切换 */
export function TabPlaceholder({ title }: { title: string }) {
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar variant="root" title={title} />
      {/* 让出底部标签栏 */}
      <View className="flex-1 justify-center pb-24">
        <PageState type="empty" title="这一页还没做" />
      </View>
    </View>
  );
}
