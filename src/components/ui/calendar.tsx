import { useState } from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import { dayNumber, formatDay, formatMonth, startOfMonth, weeksOf } from "@/components/ui/date";
import { FadeLayer } from "@/components/ui/fade-layer";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cx, spokenState } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

/** 只选了开始、还没选结束时，没有 end。只选一天时两个是同一天 */
export type CalendarRange = { start: Date; end?: Date };

export type CalendarProps = {
  /** 最早和最晚能选哪天，外面的日子禁用，也翻不过去 */
  min?: Date;
  max?: Date;
  /** 单独禁用某些日子，例如已经约满的 */
  isDisabled?: (day: Date) => boolean;
  /** 只用来排布 */
  className?: string;
  testID?: string;
} & (
  | {
      mode?: "single";
      value?: Date;
      /** 选中那天的零点，按手机的时区 */
      onValueChange?: (value: Date) => void;
    }
  | {
      /** 先点开始日，再点结束日；第三次点重新开始。中间有禁用的日子也算在里面 */
      mode: "range";
      value?: CalendarRange;
      onValueChange?: (value: CalendarRange) => void;
    }
);

/** 日历 Calendar：看着日期选一天或一段。value 从外面换到别的月份时会翻过去，例如点了快选日期 */
export function Calendar(props: CalendarProps) {
  const { min, max, isDisabled, className, testID } = props;
  const start = props.mode === "range" ? props.value?.start : props.value;
  const end = props.mode === "range" ? props.value?.end : props.value;
  const from = start && dayNumber(start);
  const to = end && dayNumber(end);

  const now = new Date();
  const today = dayNumber(now);
  const [month, setMonth] = useState(() =>
    startOfMonth(start ?? (min && min > now ? min : max && max < now ? max : now)),
  );
  // 选中的变了就翻到它那个月
  const [seen, setSeen] = useState({ from, to });
  if (seen.from !== from || seen.to !== to) {
    setSeen({ from, to });
    const changed = seen.from !== from ? start : end;
    if (changed) setMonth(startOfMonth(changed));
  }
  const turn = (by: number) => {
    const next = startOfMonth(month, by);
    setMonth(next);
    AccessibilityInfo.announceForAccessibility(formatMonth(next));
  };

  const selectable = (day: Date) =>
    !(min && dayNumber(day) < dayNumber(min)) &&
    !(max && dayNumber(day) > dayNumber(max)) &&
    !isDisabled?.(day);
  const choose = (day: Date) => {
    if (props.mode !== "range") props.onValueChange?.(day);
    else if (start && !end && dayNumber(day) >= dayNumber(start)) {
      props.onValueChange?.({ start, end: day });
    } else props.onValueChange?.({ start: day });
  };
  const stateOf = (day: Date): DayState => {
    const at = dayNumber(day);
    if (from !== undefined) {
      const until = to ?? from;
      if (at === from || at === until) {
        return from === until ? "selected" : at === from ? "range-start" : "range-end";
      }
      if (at > from && at < until) return "in-range";
    }
    if (!selectable(day)) return "disabled";
    return day.getMonth() === month.getMonth() ? "default" : "outside";
  };

  return (
    <View
      testID={testID}
      className={cx("gap-1 rounded-ui-2xl bg-ui-bg-surface px-3.5 py-3 shadow-ui-sm", className)}
    >
      <View className="min-h-11 flex-row items-center justify-between">
        <Text accessibilityRole="header" className="text-ui-lg font-semibold text-ui-text-primary">
          {formatMonth(month)}
        </Text>
        <View className="flex-row gap-3">
          <IconButton
            icon={ChevronLeftIcon}
            label="上个月"
            size="sm"
            disabled={min && dayNumber(month) <= dayNumber(min)}
            onPress={() => turn(-1)}
          />
          <IconButton
            icon={ChevronRightIcon}
            label="下个月"
            size="sm"
            disabled={max && dayNumber(startOfMonth(month, 1)) > dayNumber(max)}
            onPress={() => turn(1)}
          />
        </View>
      </View>
      {/* 每一天都会念星期几，表头不用再念 */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="flex-row"
      >
        {WEEKDAYS.map((name) => (
          <View key={name} className="min-h-7 flex-1 items-center justify-center">
            <Text className="text-ui-sm text-ui-text-secondary">{name}</Text>
          </View>
        ))}
      </View>
      {weeksOf(month).map((week) => (
        <View key={week[0]?.getTime()} className="flex-row">
          {week.map((day) => (
            <DayCell
              key={day.getTime()}
              day={day}
              state={stateOf(day)}
              today={dayNumber(day) === today}
              onPress={selectable(day) ? () => choose(day) : undefined}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export type DayState =
  | "default"
  | "selected"
  | "in-range"
  | "range-start"
  | "range-end"
  | "disabled"
  /** 上个月和下个月的，也能选 */
  | "outside";

export type DayCellProps = {
  day: Date;
  state?: DayState;
  /** 下面加圆点 */
  today?: boolean;
  /** 不传就不能点 */
  onPress?: () => void;
};

/**
 * 一段日期的底色连成一条：开始和结束那天只铺半格。
 * 往右多盖半个点：格子的宽度除不尽时，两格之间会露出一条 1 像素的缝
 */
const BARS: Partial<Record<DayState, string>> = {
  "in-range": "left-0 -right-[0.5px]",
  "range-start": "left-1/2 -right-[0.5px]",
  "range-end": "left-0 right-1/2",
};

/** 一段日期，读屏念这天在哪里 */
const SPOKEN: Partial<Record<DayState, string>> = {
  "in-range": "在范围内",
  "range-start": "开始",
  "range-end": "结束",
};

function dayText(state: DayState, today: boolean): string {
  switch (state) {
    case "selected":
    case "range-start":
    case "range-end":
      return "font-semibold text-ui-brand-on-solid";
    case "in-range":
      return "text-ui-brand-text";
    case "disabled":
      return "text-ui-text-disabled";
    case "outside":
      return "text-ui-text-tertiary";
    case "default":
      return today ? "font-semibold text-ui-brand-text" : "text-ui-text-primary";
  }
}

/** 日历里的一天 DayCell，一行 7 个平分宽度 */
export function DayCell({ day, state = "default", today = false, onPress }: DayCellProps) {
  const filled = state === "selected" || state === "range-start" || state === "range-end";
  const bar = BARS[state];
  return (
    <Pressable
      accessibilityRole="button"
      // 上面的标题已经写了哪一年，每一格不再念年份
      accessibilityLabel={`${formatDay(day, day)}${today ? "，今天" : ""}`}
      {...spokenState(
        { selected: filled || state === "in-range", disabled: !onPress },
        SPOKEN[state],
      )}
      disabled={!onPress}
      // 两周之间隔 4，点按区域上下各占一半
      hitSlop={{ top: 2, bottom: 2 }}
      onPress={onPress}
      className="h-11 flex-1 justify-center"
    >
      {({ pressed }) => (
        <View className="items-center">
          {bar && <View className={cx("absolute inset-y-0 bg-ui-brand-muted", bar)} />}
          {/* 屏幕窄、格子不到 40 宽时，圆跟着缩小。限制宽度的要单独一层，和长宽比写在一起会变成椭圆 */}
          <View className="w-full max-w-10">
            <View className="aspect-square items-center justify-center">
              <FadeLayer visible={filled} className="rounded-ui-full bg-ui-brand-solid" />
              <PressLayer pressed={pressed} className="rounded-ui-full" />
              <Text className={cx("text-ui-lg", dayText(state, today))}>{day.getDate()}</Text>
              {today && !filled && (
                <View
                  className={cx(
                    "absolute bottom-[3px] h-1 w-1 rounded-ui-full",
                    state === "disabled" ? "bg-ui-text-disabled" : "bg-ui-brand-text",
                  )}
                />
              )}
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}
