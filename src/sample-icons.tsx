import type { ReactNode } from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

/** 示例用的业务图标，取自 Lucide。组件自带的图标在 registry/mobile/ui/icons.tsx，不要混用 */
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

export const BellIcon = icon(
  "BellIcon",
  <>
    <Path d="M10.268 21a2 2 0 0 0 3.464 0" />
    <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
  </>,
);
export const BookmarkIcon = icon(
  "BookmarkIcon",
  <Path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />,
);
export const BuildingIcon = icon(
  "BuildingIcon",
  <>
    <Path d="M10 12h4" />
    <Path d="M10 8h4" />
    <Path d="M14 21v-3a2 2 0 0 0-4 0v3" />
    <Path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" />
    <Path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
  </>,
);
export const CalendarIcon = icon(
  "CalendarIcon",
  <>
    <Path d="M8 2v3" />
    <Path d="M16 2v3" />
    <Rect x={3} y={3} width={18} height={18} rx={2} />
    <Path d="M3 9h18" />
  </>,
);
export const CircleIcon = icon("CircleIcon", <Circle cx={12} cy={12} r={10} />);
export const CompassIcon = icon(
  "CompassIcon",
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
  </>,
);
export const CupSodaIcon = icon(
  "CupSodaIcon",
  <>
    <Path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8" />
    <Path d="M5 8h14" />
    <Path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0" />
    <Path d="m12 8 1-6h2" />
  </>,
);
export const FlashlightIcon = icon(
  "FlashlightIcon",
  <>
    <Path d="M12 13v1" />
    <Path d="M17 2a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8A4 4 0 0 0 16 12v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V3a1 1 0 0 1 1-1z" />
    <Path d="M6 6h12" />
  </>,
);
export const FolderIcon = icon(
  "FolderIcon",
  <Path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
);
export const FolderInputIcon = icon(
  "FolderInputIcon",
  <>
    <Path d="M2 13h8" />
    <Path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1" />
    <Path d="m7 16 3-3-3-3" />
  </>,
);
export const FootprintsIcon = icon(
  "FootprintsIcon",
  <>
    <Path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0" />
    <Path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0" />
    <Path d="M16 17h4" />
    <Path d="M4 13h4" />
  </>,
);
export const ForwardIcon = icon(
  "ForwardIcon",
  <>
    <Path d="m15 17 5-5-5-5" />
    <Path d="M4 18v-2a4 4 0 0 1 4-4h12" />
  </>,
);
export const HouseIcon = icon(
  "HouseIcon",
  <>
    <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    <Path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </>,
);
export const ImagesIcon = icon(
  "ImagesIcon",
  <>
    <Path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16" />
    <Path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2" />
    <Circle cx={13} cy={7} r={1} fill="currentColor" />
    <Rect x={8} y={2} width={14} height={14} rx={2} />
  </>,
);
export const GridIcon = icon(
  "GridIcon",
  <>
    <Rect width={7} height={7} x={3} y={3} rx={1} />
    <Rect width={7} height={7} x={14} y={3} rx={1} />
    <Rect width={7} height={7} x={14} y={14} rx={1} />
    <Rect width={7} height={7} x={3} y={14} rx={1} />
  </>,
);
export const ListIcon = icon(
  "ListIcon",
  <>
    <Path d="M3 5h.01" />
    <Path d="M3 12h.01" />
    <Path d="M3 19h.01" />
    <Path d="M8 5h13" />
    <Path d="M8 12h13" />
    <Path d="M8 19h13" />
  </>,
);
export const MailIcon = icon(
  "MailIcon",
  <>
    <Path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <Rect x={2} y={4} width={20} height={16} rx={2} />
  </>,
);
export const MailOpenIcon = icon(
  "MailOpenIcon",
  <>
    <Path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z" />
    <Path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
  </>,
);
export const MessageIcon = icon(
  "MessageIcon",
  <Path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />,
);
export const MoonIcon = icon(
  "MoonIcon",
  <Path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />,
);
export const PaletteIcon = icon(
  "PaletteIcon",
  <>
    <Path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
    <Circle cx={13.5} cy={6.5} r={0.5} />
    <Circle cx={17.5} cy={10.5} r={0.5} />
    <Circle cx={6.5} cy={12.5} r={0.5} />
    <Circle cx={8.5} cy={7.5} r={0.5} />
  </>,
);
export const PencilIcon = icon(
  "PencilIcon",
  <>
    <Path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <Path d="m15 5 4 4" />
  </>,
);
export const PinIcon = icon(
  "PinIcon",
  <>
    <Path d="M12 17v5" />
    <Path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </>,
);
export const ReplyIcon = icon(
  "ReplyIcon",
  <>
    <Path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    <Path d="m9 17-5-5 5-5" />
  </>,
);
export const ScanIcon = icon(
  "ScanIcon",
  <>
    <Path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <Path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <Path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <Path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <Path d="M7 12h10" />
  </>,
);
export const SettingsIcon = icon(
  "SettingsIcon",
  <>
    <Path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
    <Circle cx={12} cy={12} r={3} />
  </>,
);
export const ShareIcon = icon(
  "ShareIcon",
  <>
    <Path d="M12 2v13" />
    <Path d="m16 6-4-4-4 4" />
    <Path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
  </>,
);
export const Share2Icon = icon(
  "Share2Icon",
  <>
    <Circle cx={18} cy={5} r={3} />
    <Circle cx={6} cy={12} r={3} />
    <Circle cx={18} cy={19} r={3} />
    <Line x1={8.59} x2={15.42} y1={13.51} y2={17.49} />
    <Line x1={15.41} x2={8.59} y1={6.51} y2={10.49} />
  </>,
);
export const SheetIcon = icon(
  "SheetIcon",
  <>
    <Rect width={18} height={18} x={3} y={3} rx={2} ry={2} />
    <Line x1={3} x2={21} y1={9} y2={9} />
    <Line x1={3} x2={21} y1={15} y2={15} />
    <Line x1={9} x2={9} y1={9} y2={21} />
    <Line x1={15} x2={15} y1={9} y2={21} />
  </>,
);
export const ShirtIcon = icon(
  "ShirtIcon",
  <Path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23" />,
);
export const SmartphoneIcon = icon(
  "SmartphoneIcon",
  <>
    <Rect x={6} y={2} width={12} height={20} rx={2} ry={2} />
    <Path d="M12 18h.01" />
  </>,
);
export const StarIcon = icon(
  "StarIcon",
  <Path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />,
);
export const SunIcon = icon(
  "SunIcon",
  <>
    <Circle cx={12} cy={12} r={4} />
    <Path d="M12 2v2" />
    <Path d="M12 20v2" />
    <Path d="m4.93 4.93 1.41 1.41" />
    <Path d="m17.66 17.66 1.41 1.41" />
    <Path d="M2 12h2" />
    <Path d="M20 12h2" />
    <Path d="m6.34 17.66-1.41 1.41" />
    <Path d="m19.07 4.93-1.41 1.41" />
  </>,
);
export const TicketIcon = icon(
  "TicketIcon",
  <>
    <Path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
    <Path d="M13 5v2" />
    <Path d="M13 17v2" />
    <Path d="M13 11v2" />
  </>,
);
export const UsersIcon = icon(
  "UsersIcon",
  <>
    <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <Path d="M16 3.128a4 4 0 0 1 0 7.744" />
    <Path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <Circle cx={9} cy={7} r={4} />
  </>,
);
