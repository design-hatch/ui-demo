import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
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
        {error ? (
          <>
            <TopBar onBack={router.back} />
            <ErrorState error={error} retrying={loading} onRetry={() => reload().catch(() => {})} />
          </>
        ) : (
          <>
            <Skeleton type="detail" />
            <TopBar variant="cover" onBack={router.back} className="absolute inset-x-0 top-0" />
          </>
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
