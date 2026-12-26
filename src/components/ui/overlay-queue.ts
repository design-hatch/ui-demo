const waiting = new Set<() => void>();

// iOS 上一个弹窗还没撤掉时，另一个弹不出来，之后也不会补上。
// 所以新的浮层先等正在离开的撤完。开着的不用等：弹层里面可以再开对话框。

/** 正在离开的浮层，每个浮层用自己的 key 代表 */
const leaving = new Set<object>();

/** 没有正在离开的就马上执行，有就等它们都撤完。返回的函数用来取消等待 */
export function whenClear(run: () => void): () => void {
  if (leaving.size === 0) run();
  else waiting.add(run);
  return () => {
    waiting.delete(run);
  };
}

/** 开始离开。撤完以后一定要调用 finishLeaving，不然后面的都出不来 */
export function startLeaving(key: object) {
  leaving.add(key);
}

/** 离开到一半又打开了。正在等的继续等，到它下次撤完 */
export function cancelLeaving(key: object) {
  leaving.delete(key);
}

/** 已经撤完。重复调用没有影响 */
export function finishLeaving(key: object) {
  if (!leaving.delete(key) || leaving.size > 0) return;
  const runs = [...waiting];
  waiting.clear();
  for (const run of runs) run();
}
