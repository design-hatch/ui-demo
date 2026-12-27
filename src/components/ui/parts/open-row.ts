export type OpenRow = { close: () => void };

// 同一时间只展开一行左滑操作。点别处或者滚动时收回，由列表和页面通知。

let current: OpenRow | undefined;
/** 这次按下是不是落在展开的那一行里 */
let inside = false;

/** 这一行要展开了，把别的收回 */
export function claimRow(row: OpenRow) {
  if (current !== row) current?.close();
  current = row;
}

/** 这一行已经收回，或者不在了 */
export function releaseRow(row: OpenRow) {
  if (current === row) current = undefined;
}

/** 手指按在某一行上 */
export function touchRow(row: OpenRow) {
  if (current !== row) return closeOpenRow();
  // 外层的 onTouchStart 紧接着就会收到同一次按下，要认得出来
  inside = true;
  queueMicrotask(() => {
    inside = false;
  });
}

/** 收回展开的那一行；按下就落在那一行里时不收 */
export function closeOpenRow() {
  if (!inside) current?.close();
}
