import { useRouter } from "expo-router";
import { useState } from "react";
import { useActivity } from "../../activity";
import { api, formatIsoDay } from "../../api";
import type { Activity } from "../../api-types";
import { LeaveReminder, newForm, SignUpPage } from "../../layouts/sign-up";
import { useLeaveGuard } from "../../use-leave-guard";

export default function SignUpScreen() {
  const { data } = useActivity();
  // 详情页已经拿到了才进得来；从链接直接进来时 data 还没到
  return data ? <SignUp activity={data} /> : null;
}

function SignUp({ activity }: { activity: Activity }) {
  const router = useRouter();
  const { reload } = useActivity();
  const [initial] = useState(() => newForm(activity));
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const guard = useLeaveGuard(submitting ? "block" : form === initial ? "allow" : "ask");
  return (
    <>
      <SignUpPage
        activity={activity}
        initialForm={initial}
        onBack={router.back}
        onFormChange={setForm}
        // 先照样板的写法接：只把假装等待换成真的请求
        onSubmit={async ({ date, ...person }) => {
          setSubmitting(true);
          await api.signUp({ date: formatIsoDay(date), ...person });
          await reload();
          guard.leaveBy(() => router.replace("/activity/signed-up"));
          return true;
        }}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}
