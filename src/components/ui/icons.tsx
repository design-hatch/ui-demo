import type { ReactNode } from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

/** 组件自带的图标。勾和展开、收起的箭头照 Material Symbols Rounded 的形状画，其余取自 Lucide（ISC 许可）；业务图标由项目自己传入 */
type IconProps = { size?: number; color?: string };

function icon(name: string, children: ReactNode, strokeWidth = 2) {
  function Icon({ size = 24, color = "black" }: IconProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </Svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const CheckIcon = icon("CheckIcon", <Path d="M5.3 12.4 9.55 16.6 18.7 7.45" />, 2.6);
/** 展开：向下的箭头 */
export const ExpandIcon = icon("ExpandIcon", <Path d="M7.4 9.4 12 14l4.6-4.6" />, 2.6);
/** 收起：向上的箭头 */
export const CollapseIcon = icon("CollapseIcon", <Path d="M7.4 14 12 9.4l4.6 4.6" />, 2.6);
export const ChevronRightIcon = icon("ChevronRightIcon", <Path d="m9 18 6-6-6-6" />);
export const CloseIcon = icon(
  "CloseIcon",
  <>
    <Path d="M18 6 6 18" />
    <Path d="m6 6 12 12" />
  </>,
);
export const RefreshIcon = icon(
  "RefreshIcon",
  <>
    <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <Path d="M21 3v5h-5" />
    <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <Path d="M8 16H3v5" />
  </>,
);
export const InboxIcon = icon(
  "InboxIcon",
  <>
    <Path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <Path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" />
  </>,
);
export const WifiOffIcon = icon(
  "WifiOffIcon",
  <>
    <Path d="M12 20h.01" />
    <Path d="M8.5 16.429a5 5 0 0 1 7 0" />
    <Path d="M5 12.859a10 10 0 0 1 5.17-2.69" />
    <Path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
    <Path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
    <Path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
    <Path d="m2 2 20 20" />
  </>,
);
export const CloudAlertIcon = icon(
  "CloudAlertIcon",
  <>
    <Path d="M12 12v4" />
    <Path d="M12 20h.01" />
    <Path d="M8.128 16.949A7 7 0 1 1 15.71 8h1.79a1 1 0 0 1 0 9h-1.642" />
  </>,
);
export const LockIcon = icon(
  "LockIcon",
  <>
    <Rect width={18} height={11} x={3} y={11} rx={2} ry={2} />
    <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </>,
);
export const ClockAlertIcon = icon(
  "ClockAlertIcon",
  <>
    <Path d="M12 6v6l4 2" />
    <Path d="M20 12v5" />
    <Path d="M20 21h.01" />
    <Path d="M21.25 8.2A10 10 0 1 0 16 21.16" />
  </>,
);
export const HourglassIcon = icon(
  "HourglassIcon",
  <>
    <Path d="M5 22h14" />
    <Path d="M5 2h14" />
    <Path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
    <Path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
  </>,
);
export const ImageIcon = icon(
  "ImageIcon",
  <>
    <Rect width={18} height={18} x={3} y={3} rx={2} ry={2} />
    <Circle cx={9} cy={9} r={2} />
    <Path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </>,
);
export const UserIcon = icon(
  "UserIcon",
  <>
    <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <Circle cx={12} cy={7} r={4} />
  </>,
);
export const PlusIcon = icon(
  "PlusIcon",
  <>
    <Path d="M5 12h14" />
    <Path d="M12 5v14" />
  </>,
);
export const MinusIcon = icon("MinusIcon", <Path d="M5 12h14" />);
export const SearchIcon = icon(
  "SearchIcon",
  <>
    <Path d="m21 21-4.34-4.34" />
    <Circle cx={11} cy={11} r={8} />
  </>,
);
export const CircleXIcon = icon(
  "CircleXIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="m15 9-6 6" />
    <Path d="m9 9 6 6" />
  </>,
);
export const EyeIcon = icon(
  "EyeIcon",
  <>
    <Path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <Circle cx={12} cy={12} r={3} />
  </>,
);
export const EyeOffIcon = icon(
  "EyeOffIcon",
  <>
    <Path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" />
    <Path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <Path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <Path d="m2 2 20 20" />
  </>,
);
export const ChevronLeftIcon = icon("ChevronLeftIcon", <Path d="m15 18-6-6 6-6" />);
export const EllipsisIcon = icon(
  "EllipsisIcon",
  <>
    <Circle cx={12} cy={12} r={1} />
    <Circle cx={19} cy={12} r={1} />
    <Circle cx={5} cy={12} r={1} />
  </>,
);
export const RotateCwIcon = icon(
  "RotateCwIcon",
  <>
    <Path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <Path d="M21 3v5h-5" />
  </>,
);
export const FileTextIcon = icon(
  "FileTextIcon",
  <>
    <Path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
    <Path d="M14 2v5a1 1 0 0 0 1 1h5" />
    <Path d="M10 9H8" />
    <Path d="M16 13H8" />
    <Path d="M16 17H8" />
  </>,
);
export const TrashIcon = icon(
  "TrashIcon",
  <>
    <Path d="M10 11v6" />
    <Path d="M14 11v6" />
    <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <Path d="M3 6h18" />
    <Path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </>,
);
export const UploadIcon = icon(
  "UploadIcon",
  <>
    <Path d="M12 3v12" />
    <Path d="m17 8-5-5-5 5" />
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  </>,
);
export const CameraIcon = icon(
  "CameraIcon",
  <>
    <Path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" />
    <Circle cx={12} cy={13} r={3} />
  </>,
);
export const ArrowLeftIcon = icon(
  "ArrowLeftIcon",
  <>
    <Path d="m12 19-7-7 7-7" />
    <Path d="M19 12H5" />
  </>,
);
export const ArrowUpIcon = icon(
  "ArrowUpIcon",
  <>
    <Path d="m5 12 7-7 7 7" />
    <Path d="M12 19V5" />
  </>,
);
export const ArrowDownIcon = icon(
  "ArrowDownIcon",
  <>
    <Path d="M12 5v14" />
    <Path d="m19 12-7 7-7-7" />
  </>,
);
export const ImageOffIcon = icon(
  "ImageOffIcon",
  <>
    <Line x1={2} x2={22} y1={2} y2={22} />
    <Path d="M10.41 10.41a2 2 0 1 1-2.83-2.83" />
    <Line x1={13.5} x2={6} y1={13.5} y2={21} />
    <Line x1={18} x2={21} y1={12} y2={15} />
    <Path d="M3.59 3.59A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59" />
    <Path d="M21 15V5a2 2 0 0 0-2-2H9" />
  </>,
);
export const TrendingUpIcon = icon(
  "TrendingUpIcon",
  <>
    <Path d="M16 7h6v6" />
    <Path d="m22 7-8.5 8.5-5-5L2 17" />
  </>,
);
export const TrendingDownIcon = icon(
  "TrendingDownIcon",
  <>
    <Path d="M16 17h6v-6" />
    <Path d="m22 17-8.5-8.5-5 5L2 7" />
  </>,
);
export const CopyIcon = icon(
  "CopyIcon",
  <>
    <Rect width={14} height={14} x={8} y={8} rx={2} ry={2} />
    <Path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </>,
);
export const MapPinIcon = icon(
  "MapPinIcon",
  <>
    <Path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
    <Circle cx={12} cy={10} r={3} />
  </>,
);
export const MapPinOffIcon = icon(
  "MapPinOffIcon",
  <>
    <Path d="M12.75 7.09a3 3 0 0 1 2.16 2.16" />
    <Path d="M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568" />
    <Path d="m2 2 20 20" />
    <Path d="M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533" />
    <Path d="M9.13 9.13a3 3 0 0 0 3.74 3.74" />
  </>,
);
export const LocateIcon = icon(
  "LocateIcon",
  <>
    <Line x1={2} x2={5} y1={12} y2={12} />
    <Line x1={19} x2={22} y1={12} y2={12} />
    <Line x1={12} x2={12} y1={2} y2={5} />
    <Line x1={12} x2={12} y1={19} y2={22} />
    <Circle cx={12} cy={12} r={7} />
  </>,
);
export const LocateFixedIcon = icon(
  "LocateFixedIcon",
  <>
    <Line x1={2} x2={5} y1={12} y2={12} />
    <Line x1={19} x2={22} y1={12} y2={12} />
    <Line x1={12} x2={12} y1={2} y2={5} />
    <Line x1={12} x2={12} y1={19} y2={22} />
    <Circle cx={12} cy={12} r={7} />
    <Circle cx={12} cy={12} r={3} />
  </>,
);
export const LocateOffIcon = icon(
  "LocateOffIcon",
  <>
    <Path d="M12 19v3" />
    <Path d="M12 2v3" />
    <Path d="M18.89 13.24a7 7 0 0 0-8.13-8.13" />
    <Path d="M19 12h3" />
    <Path d="M2 12h3" />
    <Path d="m2 2 20 20" />
    <Path d="M7.05 7.05a7 7 0 0 0 9.9 9.9" />
  </>,
);
export const HeartIcon = icon(
  "HeartIcon",
  <Path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />,
);
export const ExternalLinkIcon = icon(
  "ExternalLinkIcon",
  <>
    <Path d="M15 3h6v6" />
    <Path d="M10 14 21 3" />
    <Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </>,
);
export const QrCodeIcon = icon(
  "QrCodeIcon",
  <>
    <Rect width={5} height={5} x={3} y={3} rx={1} />
    <Rect width={5} height={5} x={16} y={3} rx={1} />
    <Rect width={5} height={5} x={3} y={16} rx={1} />
    <Path d="M21 16h-3a2 2 0 0 0-2 2v3" />
    <Path d="M21 21v.01" />
    <Path d="M12 7v3a2 2 0 0 1-2 2H7" />
    <Path d="M3 12h.01" />
    <Path d="M12 3h.01" />
    <Path d="M12 16v.01" />
    <Path d="M16 12h1" />
    <Path d="M21 12v.01" />
    <Path d="M12 21v-1" />
  </>,
);
/** 已点赞：实心的 HeartIcon */
export function HeartFilledIcon({ size = 24, color = "black" }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
    </Svg>
  );
}
