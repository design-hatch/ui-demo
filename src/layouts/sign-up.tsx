import { type ReactNode, useState } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import { Banner } from "@/components/ui/banner";
import { BottomBar } from "@/components/ui/bottom-bar";
import { Calendar } from "@/components/ui/calendar";
import { addDays, dayNumber, formatDay } from "@/components/ui/date";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { Dialog } from "@/components/ui/dialog";
import { Picker } from "@/components/ui/picker";
import { QuickDate } from "@/components/ui/quick-date";
import { SectionHeader } from "@/components/ui/section-header";
import { SelectField } from "@/components/ui/select-field";
import { Steps } from "@/components/ui/steps";
import { TextField } from "@/components/ui/text-field";
import { TopBar } from "@/components/ui/top-bar";
import { parseDay } from "../api";
import type { Activity } from "../api-types";
import { useScrolled } from "../use-scrolled";

export type SignUpForm = {
  date: Date;
  name: string;
  phone: string;
  /** 没选是空字符串 */
  experience: string;
  emergency: string;
};

export type SignUpStep = 0 | 1 | 2;
export type SignUpStatus = "idle" | "loading" | "failed";

const STEPS = [{ title: "选择日期" }, { title: "填写参加人" }, { title: "确认信息" }];
const EXPERIENCES = ["第一次参加", "走过一两次", "经常走"].map((label) => ({
  value: label,
  label,
}));
const SUBMIT: Record<SignUpStatus, string> = {
  idle: "提交报名",
  loading: "正在提交",
  failed: "没成功，点这里重试",
};

/** 最近的四天。样板写死了“今天”，在模块最外层就算好了，真的用要每次打开时算 */
const quickDays = () =>
  [0, 1, 2, 3].map((offset) => {
    const date = addDays(new Date(), offset);
    const [, weekday = ""] = formatDay(date).split(" ");
    return { date, label: ["今天", "明天"][offset] ?? weekday };
  });

/** 还没动过的表单：日期先停在活动那天，其余取自个人资料 */
export const newForm = (activity: Activity): SignUpForm => ({
  date: parseDay(activity.date),
  name: "张三",
  phone: "13800000000",
  experience: "第一次参加",
  emergency: "",
});

function check({ name, phone, experience }: SignUpForm) {
  const digits = phone.replace(/\s/g, "");
  return {
    name: name.trim() === "" ? "请填写姓名" : undefined,
    phone:
      digits === ""
        ? "请填写手机号"
        : /^1\d{10}$/.test(digits)
          ? undefined
          : "手机号是 1 开头的 11 位数字",
    experience: experience === "" ? "请选择经验" : undefined,
  };
}

/** 138 0000 0000 */
const formatPhone = (phone: string) =>
  phone.replace(/\s/g, "").replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3");

const sameDay = (a: Date, b: Date) => dayNumber(a) === dayNumber(b);

export type SignUpPageProps = {
  activity: Activity;
  initialForm: SignUpForm;
  initialStep?: SignUpStep;
  initialStatus?: SignUpStatus;
  onBack: () => void;
  /** 改过任何一项就通知，离开前要不要先问一声由外面决定 */
  onFormChange?: (form: SignUpForm) => void;
  /** 成功以后由外面离开这一页；没成功就返回原因，不要抛出来 */
  onSubmit: (form: SignUpForm) => Promise<SignUpFailure | undefined>;
  /** 已经报过名，重试没有用，改成回去看活动 */
  onViewActivity: () => void;
};

/** 样板只返回 false，说不出原因，也分不出能不能重试 */
export type SignUpFailure = { title: string; message: string; retry: boolean };

/** 设计稿“表单”：分步的选日期、填写、确认、提交中、没提交成功 */
export function SignUpPage({
  activity,
  initialForm,
  initialStep = 0,
  initialStatus = "idle",
  onBack,
  onFormChange,
  onSubmit,
  onViewActivity,
}: SignUpPageProps) {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState<SignUpStep>(initialStep);
  const [status, setStatus] = useState(initialStatus);
  const [failure, setFailure] = useState<SignUpFailure>();
  const { scrolled, onScroll, reset } = useScrolled();

  const change = (patch: Partial<SignUpForm>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onFormChange?.(next);
  };
  const go = (next: SignUpStep) => {
    Keyboard.dismiss();
    setStep(next);
    setStatus("idle");
    setFailure(undefined);
    reset();
  };
  const submit = async () => {
    setStatus("loading");
    const failed = await onSubmit(form);
    setFailure(failed);
    if (failed) setStatus(failed.retry ? "failed" : "idle");
  };

  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title="报名" onBack={onBack} backDisabled={status === "loading"} scrolled={scrolled}>
        <Steps variant="compact" items={STEPS} current={step} className="px-4 pb-3 pt-2" />
      </TopBar>
      {step === 0 && (
        <DateStep
          activity={activity}
          date={form.date}
          onChange={(date) => change({ date })}
          onScroll={onScroll}
          onNext={() => go(1)}
        />
      )}
      {step === 1 && (
        <PersonStep
          form={form}
          onChange={change}
          onScroll={onScroll}
          onPrevious={() => go(0)}
          onNext={() => go(2)}
        />
      )}
      {step === 2 && (
        <Body
          onScroll={onScroll}
          bar={
            <BottomBar
              variant="double"
              primary={
                failure && !failure.retry
                  ? { label: "查看活动", onPress: onViewActivity }
                  : { label: SUBMIT[status], status, onPress: submit }
              }
              secondary={{ label: "上一步", onPress: () => go(1) }}
            />
          }
        >
          <Banner
            visible={failure !== undefined && status !== "loading"}
            tone="error"
            title={failure?.title ?? ""}
            message={failure?.message}
          />
          <View className="gap-1">
            <SectionHeader title="活动" />
            <DescriptionList>
              <DescriptionItem label="名称" value={activity.title} />
              <DescriptionItem label="时间" value={`${formatDay(form.date)} ${activity.time}`} />
              <DescriptionItem label="集合" value={activity.place} />
            </DescriptionList>
          </View>
          <View className="gap-1">
            <SectionHeader
              title="参加人"
              action={{
                label: "修改",
                chevron: false,
                // 提交时不能再改
                disabled: status === "loading",
                onPress: () => go(1),
              }}
            />
            <DescriptionList>
              <DescriptionItem label="姓名" value={form.name} />
              <DescriptionItem label="手机号" value={formatPhone(form.phone)} />
              <DescriptionItem label="经验" value={form.experience} />
              <DescriptionItem label="紧急联系人" value={form.emergency || "没有填写"} />
            </DescriptionList>
          </View>
        </Body>
      )}
    </View>
  );
}

type Scroll = ReturnType<typeof useScrolled>["onScroll"];

/** 步骤条下面的部分：内容滚动，操作栏固定，弹出键盘时跟着上移 */
function Body({
  bar,
  onScroll,
  overlap = 0,
  children,
}: {
  bar: ReactNode;
  onScroll: Scroll;
  /** 操作栏往上叠了多少 */
  overlap?: number;
  children: ReactNode;
}) {
  return (
    <View className="flex-1">
      <ScrollView
        onScroll={onScroll}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap: 16,
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 16 + overlap,
        }}
      >
        {children}
      </ScrollView>
      {bar}
    </View>
  );
}

function DateStep({
  activity,
  date,
  onChange,
  onScroll,
  onNext,
}: {
  activity: Activity;
  date: Date;
  onChange: (date: Date) => void;
  onScroll: Scroll;
  onNext: () => void;
}) {
  const [today] = useState(() => new Date());
  return (
    <Body
      onScroll={onScroll}
      overlap={24}
      bar={
        <BottomBar
          variant="info"
          title={formatDay(date)}
          description={`${activity.time} 在${activity.place}集合`}
          primary={{ label: "下一步", onPress: onNext }}
          // 往上叠一截，圆角外面露出的才是内容
          className="-mt-6"
        />
      }
    >
      <View className="flex-row gap-2">
        {quickDays().map((day) => (
          <QuickDate
            key={day.label}
            label={day.label}
            date={`${day.date.getDate()}日`}
            selected={sameDay(day.date, date)}
            onPress={() => onChange(day.date)}
            className="flex-1"
          />
        ))}
      </View>
      <Calendar min={today} value={date} onValueChange={onChange} />
    </Body>
  );
}

function PersonStep({
  form,
  onChange,
  onScroll,
  onPrevious,
  onNext,
}: {
  form: SignUpForm;
  onChange: (patch: Partial<SignUpForm>) => void;
  onScroll: Scroll;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const [picking, setPicking] = useState(false);
  // 点过“下一步”才检查；改对一处，那一处的提示就消失
  const [checked, setChecked] = useState(false);
  const errors = check(form);
  const shown: Partial<typeof errors> = checked ? errors : {};
  const next = () => {
    // 键盘弹着时，下面几项的提示会被操作栏挡住
    Keyboard.dismiss();
    setChecked(true);
    if (Object.values(errors).every((error) => error === undefined)) onNext();
  };
  return (
    <Body
      onScroll={onScroll}
      bar={
        <BottomBar
          variant="double"
          primary={{ label: "下一步", onPress: next }}
          secondary={{ label: "上一步", onPress: onPrevious }}
        />
      }
    >
      <TextField
        label="姓名"
        requirement="必填"
        value={form.name}
        onChangeText={(name) => onChange({ name })}
        error={shown.name}
        autoComplete="name"
        placeholder="请输入姓名"
      />
      <TextField
        label="手机号"
        requirement="必填"
        helper="只用来通知集合时间变化"
        value={form.phone}
        onChangeText={(phone) => onChange({ phone })}
        error={shown.phone}
        autoComplete="tel"
        keyboardType="phone-pad"
        placeholder="请输入手机号"
      />
      <SelectField
        label="经验"
        requirement="必填"
        value={form.experience}
        error={shown.experience}
        open={picking}
        onPress={() => {
          Keyboard.dismiss();
          setPicking(true);
        }}
      />
      <TextField
        label="紧急联系人"
        requirement="选填"
        value={form.emergency}
        onChangeText={(emergency) => onChange({ emergency })}
        placeholder="姓名和手机号"
      />
      <Picker
        type="list"
        visible={picking}
        onClose={() => setPicking(false)}
        title="选择经验"
        options={EXPERIENCES}
        value={form.experience === "" ? undefined : form.experience}
        onConfirm={(experience) => onChange({ experience })}
      />
    </Body>
  );
}

/** 照设计稿“表单_离开提醒”：填过内容再点返回，先问一声 */
export function LeaveReminder({
  visible,
  onLeave,
  onStay,
}: {
  visible: boolean;
  onLeave: () => void;
  onStay: () => void;
}) {
  return (
    <Dialog
      visible={visible}
      title="离开这个页面？"
      message="已经填写的内容不会保存。"
      // 主要按钮放“继续编辑”，手滑也不会丢内容
      primary={{ label: "继续编辑", onPress: onStay }}
      secondary={{ label: "离开", onPress: onLeave }}
      onRequestClose={onStay}
    />
  );
}
