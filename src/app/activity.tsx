import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { useJoined } from "../../joined";
import { ActivityDetailPage } from "../../layouts/activity-detail";
import { soon } from "../../soon";
import { PictureStatusBar } from "../../status-bar";

export default function ActivityScreen() {
  const router = useRouter();
  const { joinedOn, setJoinedOn } = useJoined();
  const [covered, setCovered] = useState(true);
  return (
    <>
      <PictureStatusBar onPicture={covered} />
      <ActivityDetailPage
        joinedOn={joinedOn}
        onCoverChange={setCovered}
        onBack={router.back}
        onSignUp={() => router.push("/sample/sign-up")}
        onCancelSignUp={() => {
          setJoinedOn(undefined);
          toast.success("已取消报名");
        }}
        onViewTicket={soon}
        onShare={soon}
        onSave={soon}
        onOpen={soon}
      />
    </>
  );
}
