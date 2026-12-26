import { useRouter } from "expo-router";
import { useState } from "react";
import { useJoined } from "../../joined";
import { LeaveReminder, NEW_FORM, SignUpPage } from "../../layouts/sign-up";
import { useLeaveGuard } from "../../use-leave-guard";

export default function SignUpScreen() {
  const router = useRouter();
  const { setJoinedOn } = useJoined();
  const [form, setForm] = useState(NEW_FORM);
  const [submitting, setSubmitting] = useState(false);
  const guard = useLeaveGuard(submitting ? "block" : form === NEW_FORM ? "allow" : "ask");
  return (
    <>
      <SignUpPage
        onBack={router.back}
        onFormChange={setForm}
        onSubmit={async ({ date }) => {
          setSubmitting(true);
          // 假装提交了一会儿
          await new Promise((done) => setTimeout(done, 1500));
          setJoinedOn(date);
          guard.leaveBy(() => router.replace("/sample/signed-up"));
          return true;
        }}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}
