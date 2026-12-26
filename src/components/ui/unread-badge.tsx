import { Badge } from "@/components/ui/badge";

/** 未读：数字显示条数，true 只显示圆点 */
export type Unread = number | boolean;

/** 读屏念的内容，例如“3 条未读”。自己写读屏名称的地方接在名称后面 */
export function unreadText(unread: Unread): string {
  return unread === true ? "有新内容" : `${unread} 条未读`;
}

/** 图标右上角的未读标记，没有未读时不显示。写在名称后面，读屏先念名称 */
export function UnreadBadge({ unread, className }: { unread?: Unread; className?: string }) {
  if (!unread) return null;
  return (
    <Badge
      count={unread === true ? undefined : unread}
      accessibilityLabel={unreadText(unread)}
      className={className}
    />
  );
}
