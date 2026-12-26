import { View } from "react-native";
import { CheckIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text } from "@/components/ui/text";

export type StepItem = {
  title: string;
  /** 补充说明，只有纵向显示 */
  description?: string;
};

export type StepsProps = {
  /** 3 到 5 步 */
  items: readonly StepItem[];
  /** 现在是第几步，从 0 开始。等于步数时表示全部完成 */
  current: number;
  /** 只用来排布 */
  className?: string;
  testID?: string;
} & (
  | {
      /** horizontal 横向；vertical 纵向，要说明每一步时用；compact 紧凑，空间小时用 */
      variant?: "horizontal" | "vertical";
      /** 当前这一步出错了 */
      error?: boolean;
    }
  | { variant: "compact"; error?: undefined }
);

type StepState = "done" | "current" | "upcoming" | "error";

const SPOKEN: Record<StepState, string> = {
  done: "已完成",
  current: "当前步骤",
  upcoming: "未开始",
  error: "出错",
};

/** 步骤条 Steps：说明一共几步、现在到哪一步，只看不能点 */
export function Steps({
  items,
  current,
  variant = "horizontal",
  error = false,
  className,
  testID,
}: StepsProps) {
  if (variant === "compact") {
    const index = Math.min(current, items.length - 1);
    return (
      <View accessible testID={testID} className={cx("gap-2", className)}>
        <View className="flex-row items-center justify-between gap-3">
          <Text className="shrink text-ui-lg font-semibold text-ui-text-primary">
            {items[index]?.title}
          </Text>
          <Text className="text-ui-sm text-ui-text-secondary">
            {`第 ${index + 1} 步，共 ${items.length} 步`}
          </Text>
        </View>
        <View className="flex-row gap-1">
          {items.map((item, step) => (
            <Line
              key={item.title}
              filled={step <= current}
              className="h-1 flex-1 rounded-ui-full"
            />
          ))}
        </View>
      </View>
    );
  }

  const Step = variant === "vertical" ? VerticalStep : HorizontalStep;
  return (
    <View testID={testID} className={cx(variant === "vertical" ? "gap-1" : "flex-row", className)}>
      {items.map((item, index) => (
        <Step
          key={item.title}
          {...item}
          index={index}
          last={index === items.length - 1}
          state={
            index < current ? "done" : index > current ? "upcoming" : error ? "error" : "current"
          }
        />
      ))}
    </View>
  );
}

type StepProps = StepItem & { index: number; last: boolean; state: StepState };

const TITLES: Record<StepState, string> = {
  done: "text-ui-text-primary",
  current: "font-semibold text-ui-text-primary",
  upcoming: "text-ui-text-secondary",
  error: "text-ui-error-text",
};

// 描边和底色一直都有，没有描边的写成和底色相同：从没有变成有，iOS 会从黑色开始过渡。出错时被图标盖满
const CIRCLES: Record<StepState, string> = {
  done: "border-ui-brand-muted bg-ui-brand-muted",
  current: "border-ui-brand-solid bg-ui-brand-solid",
  upcoming: "border-ui-border-strong bg-ui-bg-surface",
  error: "border-ui-error-solid bg-ui-error-solid",
};

const spoken = ({ index, title, state }: StepProps) =>
  `第 ${index + 1} 步，${title}，${SPOKEN[state]}`;

function HorizontalStep(step: StepProps) {
  const { title, index, last, state } = step;
  return (
    <View accessible accessibilityLabel={spoken(step)} className="flex-1 items-center gap-1.5">
      <View className="flex-row items-center gap-1 self-stretch">
        {/* 第一步前面、最后一步后面的线不显示，只占位置 */}
        <Line
          filled={state !== "upcoming"}
          className={cx("h-0.5 flex-1", index === 0 && "opacity-0")}
        />
        <Circle index={index} state={state} />
        <Line filled={state === "done"} className={cx("h-0.5 flex-1", last && "opacity-0")} />
      </View>
      <Text className={cx("px-1 text-center text-ui-sm", TITLES[state])}>{title}</Text>
    </View>
  );
}

function VerticalStep(step: StepProps) {
  const { title, description, index, last, state } = step;
  return (
    <View
      accessible
      accessibilityLabel={[spoken(step), description].filter(Boolean).join("，")}
      className="min-h-18 flex-row gap-3"
    >
      <View className="items-center gap-1">
        <Circle index={index} state={state} />
        <Line filled={state === "done"} className={cx("w-0.5 flex-1", last && "opacity-0")} />
      </View>
      <View className="flex-1 py-0.5">
        <Text className={cx("text-ui-lg", TITLES[state])}>{title}</Text>
        {description !== undefined && (
          <Text className="text-ui-sm text-ui-text-secondary">{description}</Text>
        )}
      </View>
    </View>
  );
}

function Line({ filled, className }: { filled: boolean; className: string }) {
  return (
    <View
      className={cx(
        "transition-colors duration-100",
        filled ? "bg-ui-border-selected" : "bg-ui-border-default",
        className,
      )}
    />
  );
}

function Circle({ index, state }: { index: number; state: StepState }) {
  const checkColor = useColor("brand-text");
  return (
    <View
      className={cx(
        "h-7 w-7 items-center justify-center rounded-ui-full border transition-colors duration-100",
        CIRCLES[state],
      )}
    >
      {state === "done" ? (
        <CheckIcon size={16} color={checkColor} />
      ) : state === "error" ? (
        <StatusIcon tone="error" size={28} />
      ) : (
        <Text
          className={cx(
            "text-ui-sm font-semibold",
            state === "current" ? "text-ui-brand-on-solid" : "text-ui-text-secondary",
          )}
        >
          {index + 1}
        </Text>
      )}
    </View>
  );
}
