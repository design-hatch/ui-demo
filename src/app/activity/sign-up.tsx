import { useRouter } from "expo-router";
import { useState } from "react";
import { useActivity } from "../../activity";
import { api, type ApiError, formatIsoDay } from "../../api";
import type { Activity } from "../../api-types";
import { LeaveReminder, newForm, type SignUpFailure, SignUpPage } from "../../layouts/sign-up";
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
        onSubmit={async ({ date, ...person }) => {
          setSubmitting(true);
          try {
            await api.signUp({ date: formatIsoDay(date), ...person });
          } catch (error) {
            // 样板没有这一步：不改回来，失败以后返回一直被拦住
            setSubmitting(false);
            return failureOf(error as ApiError);
          }
          // 已经报上了，详情没刷新成功不算提交失败
          await reload().catch(() => {});
          guard.leaveBy(() => router.replace("/activity/signed-up"));
          return undefined;
        }}
        onViewActivity={() => guard.leaveBy(router.back)}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}

function failureOf(error: ApiError): SignUpFailure {
  switch (error.kind) {
    case "conflict":
      return { title: "你已经报过名了", message: "不用再交一次。", retry: false };
    case "offline":
      return { title: "没有网络", message: "填好的内容都还在，连上网再试。", retry: true };
    case "timeout":
      return { title: "等了太久没有回应", message: "可能已经报上了，再试一次会告诉你。", retry: true };
    default:
      return { title: "没有提交成功", message: "服务器出了点问题，过一会儿再试。", retry: true };
  }
}
