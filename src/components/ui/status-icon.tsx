import Svg, { Path } from "react-native-svg";
import { useColor } from "@/components/ui/lib";

export type StatusTone = "success" | "error" | "warning" | "info";

const CIRCLE = "M12 0a12 12 0 1 0 0 24 12 12 0 1 0 0-24z";
const TRIANGLE = "M12 4.2l8.9 15.6h-17.8z";
const MARKS: Record<StatusTone, string> = {
  success: "M7.6 12.4l3.1 3 5.7-6.2",
  error: "M12 7.2v5.4m0 3.9v0.1",
  warning: "M12 9v4.6m0 3.3v0.1",
  info: "M12 7.4v0.1m0 3.9v5.4",
};

/** 状态图标 StatusIcon：16（说明文字旁）、20（横幅和列表）、24（轻提示）、28（步骤）、56（整页状态） */
export function StatusIcon({
  tone,
  size = 20,
}: {
  tone: StatusTone;
  size?: 16 | 20 | 24 | 28 | 56;
}) {
  const solid = useColor(`${tone}-solid`);
  const onSolid = useColor(`${tone}-on-solid`);
  const warning = tone === "warning";
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={warning ? TRIANGLE : CIRCLE}
        fill={solid}
        stroke={warning ? solid : undefined}
        strokeWidth={warning ? 5 : undefined}
        strokeLinejoin="round"
      />
      <Path
        d={MARKS[tone]}
        fill="none"
        stroke={onSolid}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
