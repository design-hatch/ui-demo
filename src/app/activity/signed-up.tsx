import { useRouter } from "expo-router";
import { useActivity } from "../../activity";
import { parseDay } from "../../api";
import { SignedUpPage } from "../../layouts/submitted";

export default function SignedUpScreen() {
  const router = useRouter();
  const { data } = useActivity();
  if (!data) return null;
  return (
    <SignedUpPage
      date={parseDay(data.signedUpOn ?? data.date)}
      time={data.time}
      place={data.place}
      onDone={() => router.dismissTo("/")}
      onViewActivity={router.back}
    />
  );
}
