import { useState } from "react";
import { View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { addDays, dayNumber, formatDay, snapMinutes } from "@/components/ui/date";
import { Wheel, type WheelProps } from "@/components/ui/parts/wheel";

export type PickerOption = { value: string; label: string };

/** 有上下级的选项，最多三级。每一支的级数要一样 */
export type PickerNode = PickerOption & { children?: readonly PickerNode[] };

export type PickerTime = { hour: number; minute: number };

type SheetProps = {
  visible: boolean;
  /** 点确定、点关闭、点遮罩、下拉和 Android 返回键都会调用 */
  onClose: () => void;
  /** 例如“选择城市” */
  title: string;
  testID?: string;
};

type MinuteStep = {
  /** 几分钟一格，要能整除 60。默认 5，需要精确到分时改成 1 */
  minuteStep?: number;
};

type ListProps = {
  type: "list";
  options: readonly PickerOption[];
  /** 没选过不用传，停在第一项 */
  value?: string;
  onConfirm: (value: string) => void;
};

type TimeProps = MinuteStep & {
  type: "time";
  /** 没选过不用传，停在现在的时间 */
  value?: PickerTime;
  onConfirm: (value: PickerTime) => void;
};

type DateTimeProps = MinuteStep & {
  type: "datetime";
  /** 没选过不用传，停在现在的时间 */
  value?: Date;
  /** 能选的范围，滚到外面会自己退回来。默认从今天零点起，一年以内；日期上不写年份，更长的先用日历选日期 */
  min?: Date;
  max?: Date;
  onConfirm: (value: Date) => void;
};

type CascadeProps = {
  type: "cascade";
  options: readonly PickerNode[];
  /** 从上级到下级，每一级选了哪个 */
  value?: readonly string[];
  /** 读屏念的每一列的名称，例如 ["省", "市", "区"] */
  labels?: readonly string[];
  onConfirm: (value: string[]) => void;
};

export type PickerProps = SheetProps & (ListProps | TimeProps | DateTimeProps | CascadeProps);

/**
 * 选择器 Picker：从底部弹出滚轮，点“确定”才交出选好的值，用别的方式关掉都不变。
 * 和 SelectField 配合：点选择框时打开，日期和时间写成文字用 date.ts 里的 formatDay
 */
export function Picker(props: PickerProps) {
  switch (props.type) {
    case "list":
      return <ListPicker {...props} />;
    case "time":
      return <TimePicker {...props} />;
    case "datetime":
      return <DateTimePicker {...props} />;
    case "cascade":
      return <CascadePicker {...props} />;
  }
}

/** 滚到哪里先记在这里，每次打开都从 start 重新开始 */
function useDraft<Value>(visible: boolean, start: () => Value) {
  const [draft, setDraft] = useState(start);
  const [opened, setOpened] = useState(visible);
  if (opened !== visible) {
    setOpened(visible);
    if (visible) setDraft(start());
  }
  return [draft, setDraft] as const;
}

function ListPicker({ options, value, onConfirm, ...sheet }: SheetProps & ListProps) {
  const [index, setIndex] = useDraft(sheet.visible, () =>
    Math.max(
      0,
      options.findIndex((option) => option.value === value),
    ),
  );
  return (
    <WheelSheet
      {...sheet}
      onConfirm={() => {
        const option = options[index];
        if (option) onConfirm(option.value);
      }}
      wheels={[
        {
          label: sheet.title,
          items: options.map((option) => option.label),
          index,
          width: 240,
          onChange: setIndex,
        },
      ]}
    />
  );
}

/** 从 0 开始，每隔 step 一个，写成两位数 */
function twoDigits(end: number, step = 1): string[] {
  return Array.from({ length: end / step }, (_, index) => String(index * step).padStart(2, "0"));
}

/** 小时和分钟两列，时间、日期和时间都用 */
function timeWheels(
  { hour, minute }: PickerTime,
  step: number,
  width: number,
  onChange: (time: PickerTime) => void,
): WheelProps[] {
  return [
    {
      label: "小时",
      items: twoDigits(24),
      index: hour,
      unit: "时",
      width,
      onChange: (index) => onChange({ hour: index, minute }),
    },
    {
      label: "分钟",
      items: twoDigits(60, step),
      index: minute / step,
      unit: "分",
      width,
      onChange: (index) => onChange({ hour, minute: index * step }),
    },
  ];
}

function timeOf(date: Date): PickerTime {
  return { hour: date.getHours(), minute: date.getMinutes() };
}

function TimePicker({ value, minuteStep = 5, onConfirm, ...sheet }: SheetProps & TimeProps) {
  const [time, setTime] = useDraft(sheet.visible, () =>
    value
      ? { hour: value.hour, minute: value.minute - (value.minute % minuteStep) }
      : timeOf(snapMinutes(new Date(), minuteStep, true)),
  );
  return (
    <WheelSheet
      {...sheet}
      onConfirm={() => onConfirm(time)}
      wheels={timeWheels(time, minuteStep, 44, setTime)}
    />
  );
}

function DateTimePicker({
  value,
  min = addDays(new Date(), 0),
  max = new Date(min.getFullYear() + 1, min.getMonth(), min.getDate(), 0, -1),
  minuteStep = 5,
  onConfirm,
  ...sheet
}: SheetProps & DateTimeProps) {
  const inRange = (date: Date) =>
    date < min
      ? snapMinutes(min, minuteStep, true)
      : date > max
        ? snapMinutes(max, minuteStep)
        : date;
  const [date, setDate] = useDraft(sheet.visible, () =>
    inRange(value ? snapMinutes(value, minuteStep) : snapMinutes(new Date(), minuteStep, true)),
  );
  const change = (day: Date, { hour, minute }: PickerTime) =>
    setDate(inRange(new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute)));

  const today = dayNumber(new Date());
  const days = Array.from({ length: dayNumber(max) - dayNumber(min) + 1 }, (_, index) =>
    addDays(min, index),
  );
  return (
    <WheelSheet
      {...sheet}
      onConfirm={() => onConfirm(date)}
      wheels={[
        {
          label: "日期",
          // 一天挨着一天，看得出是哪一年，不写年份才放得下
          items: days.map((day) => (dayNumber(day) === today ? "今天" : formatDay(day, day))),
          index: dayNumber(date) - dayNumber(min),
          width: 164,
          onChange: (index) => change(days[index] ?? date, timeOf(date)),
        },
        ...timeWheels(timeOf(date), minuteStep, 36, (time) => change(date, time)),
      ]}
    />
  );
}

/** 顺着选中的一级一级往下找；没选或者找不到的，停在第一项 */
function levelsOf(options: readonly PickerNode[], path: readonly string[]) {
  const levels: { options: readonly PickerNode[]; index: number; value: string }[] = [];
  let rest: readonly PickerNode[] | undefined = options;
  while (rest?.length) {
    const wanted = path[levels.length];
    const found = rest.findIndex((option) => option.value === wanted);
    const index = Math.max(0, found);
    const node: PickerNode | undefined = rest[index];
    if (!node) break;
    levels.push({ options: rest, index, value: node.value });
    rest = node.children;
  }
  return levels;
}

function CascadePicker({
  options,
  value = [],
  labels = [],
  onConfirm,
  ...sheet
}: SheetProps & CascadeProps) {
  const [path, setPath] = useDraft(sheet.visible, () => value);
  const levels = levelsOf(options, path);
  const chosen = levels.map((level) => level.value);
  return (
    <WheelSheet
      {...sheet}
      onConfirm={() => onConfirm(chosen)}
      wheels={levels.map((level, depth) => ({
        // 前一列变了，后面的整列换掉，从第一项开始
        id: chosen.slice(0, depth).join("/"),
        label: labels[depth] ?? `第 ${depth + 1} 级`,
        items: level.options.map((option) => option.label),
        index: level.index,
        width: 108,
        onChange: (index) => {
          const next = level.options[index];
          if (next) setPath([...chosen.slice(0, depth), next.value]);
        },
      }))}
    />
  );
}

/** 弹层里并排的几列滚轮，收拢到中间 */
function WheelSheet({
  wheels,
  onConfirm,
  onClose,
  ...sheet
}: SheetProps & {
  /** id 变了就整列重来 */
  wheels: readonly (Omit<WheelProps, "edge"> & { id?: string })[];
  onConfirm: () => void;
}) {
  return (
    <BottomSheet
      {...sheet}
      onClose={onClose}
      scrollable={false}
      primary={{
        label: "确定",
        onPress: () => {
          onConfirm();
          onClose();
        },
      }}
    >
      <View className="flex-row overflow-hidden">
        <View className="absolute inset-x-0 top-20 h-13 rounded-ui-full bg-ui-brand-muted" />
        {wheels.map(({ id = "", ...wheel }, index) => (
          <Wheel
            key={`${index} ${id}`}
            {...wheel}
            edge={
              wheels.length === 1
                ? "both"
                : index === 0
                  ? "left"
                  : index === wheels.length - 1
                    ? "right"
                    : undefined
            }
          />
        ))}
      </View>
    </BottomSheet>
  );
}
