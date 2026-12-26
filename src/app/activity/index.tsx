import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { useActivity } from "../../activity";
import { api } from "../../api";
import { ErrorState } from "../../error-state";
import { ActivityDetailPage } from "../../layouts/activity-detail";
import { soon } from "../../soon";
import { PictureStatusBar } from "../../status-bar";

export default function ActivityScreen() {
  const router = useRouter();
  const { data, error, loading, reload } = useActivity();
  const [covered, setCovered] = useState(true);

  if (!data) {
    return (
      <View className="flex-1 bg-ui-bg-page">
        <TopBar onBack={router.back} />
        {error ? (
          <ErrorState error={error} retrying={loading} onRetry={() => reload().catch(() => {})} />
        ) : (
          <DetailSkeleton />
        )}
      </View>
    );
  }
  return (
    <>
      <PictureStatusBar onPicture={covered} />
      <ActivityDetailPage
        activity={data}
        onCoverChange={setCovered}
        onBack={router.back}
        onSignUp={() => router.push("/activity/sign-up")}
        onCancelSignUp={async () => {
          try {
            await api.cancelSignUp();
            await reload();
            toast.success("已取消报名");
            return true;
          } catch {
            // 对话框开着，轻提示会被盖住
            toast.error("没有取消成功");
            return false;
          }
        }}
        onViewTicket={soon}
        onShare={soon}
        onSave={soon}
        onOpen={soon}
      />
    </>
  );
}

/** 组件库没有详情页的骨架，照页面的形状自己拼 */
function DetailSkeleton() {
  return (
    <ScrollView scrollEnabled={false}>
      <SkeletonGroup className="px-4 pt-2">
        <View className="gap-4">
          <SkeletonBlock className="h-56 rounded-ui-2xl" />
          <SkeletonBlock className="h-6 w-60 rounded-ui-sm" />
          <SkeletonBlock className="h-40 rounded-ui-2xl" />
          <SkeletonBlock className="h-4 rounded-ui-sm" />
          <SkeletonBlock className="h-4 w-50 rounded-ui-sm" />
        </View>
      </SkeletonGroup>
    </ScrollView>
  );
}
