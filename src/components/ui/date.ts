const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"] as const;

// 日历和选择器共用的日期计算，都按手机所在时区的年、月、日算。
// 只用这三个数构造日期，不加减毫秒：有夏令时的地方，一天不一定是 24 小时。

/** 几天以后，时间是零点；n 是 0 就是当天，负数往前 */
export function addDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

/** 几个月以后的 1 日；n 是 0 就是这个月的 */
export function startOfMonth(date: Date, n = 0): Date {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}

/** 这一天的编号，后一天比前一天大 1。用来比较先后、算隔了几天，不受钟点和夏令时影响 */
export function dayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** 日历里一个月的每一周，从周一开始；头尾用前后两个月的日子补满 */
export function weeksOf(month: Date): Date[][] {
  const first = startOfMonth(month);
  const before = (first.getDay() + 6) % 7;
  const days = dayNumber(startOfMonth(month, 1)) - dayNumber(first);
  return Array.from({ length: Math.ceil((before + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day - before)),
  );
}

/** 分钟落到整格上，默认往前靠，up 往后靠；秒去掉 */
export function snapMinutes(date: Date, step: number, up = false): Date {
  const minutes = date.getMinutes() / step;
  const snapped = (up ? Math.ceil(minutes) : Math.floor(minutes)) * step;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), snapped);
}

/** 例如“2026年12月” */
export function formatMonth(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

/** 例如“12月24日 周四”；和 today 不是同一年的带上年份，“2027年1月2日 周六” */
export function formatDay(date: Date, today = new Date()): string {
  const year = date.getFullYear() === today.getFullYear() ? "" : `${date.getFullYear()}年`;
  return `${year}${date.getMonth() + 1}月${date.getDate()}日 周${WEEKDAYS[date.getDay()]}`;
}
