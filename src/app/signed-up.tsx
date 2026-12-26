import { useRouter } from "expo-router";
import { useJoined } from "../../joined";
import { ACTIVITY } from "../../layouts/sample-data";
import { SignedUpPage } from "../../layouts/submitted";

export default function SignedUpScreen() {
  const router = useRouter();
  const { joinedOn = ACTIVITY.day } = useJoined();
  return (
    <SignedUpPage
      date={joinedOn}
      onDone={() => router.dismissTo("/sample")}
      // 报名页已经换成这一页，下面就是活动详情
      onViewActivity={router.back}
    />
  );
}
