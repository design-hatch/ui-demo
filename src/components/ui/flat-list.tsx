import { type ReactElement, type Ref, useCallback, useEffect, useMemo, useRef } from "react";
import {
  SectionList,
  type SectionListProps,
  type SectionListRenderItem,
  StyleSheet,
  View,
} from "react-native";
import { Divider, type DividerInset } from "@/components/ui/divider";
import { cx } from "@/components/ui/lib";
import { LoadMore, type LoadMoreStatus } from "@/components/ui/load-more";
import { closeOpenRow } from "@/components/ui/parts/open-row";
import { PullRefresh } from "@/components/ui/pull-refresh";
import { Text } from "@/components/ui/text";
import { useSides } from "@/components/ui/use-sides";

/** 标题行的高度。固定下来，不让字撑开：一行字实际是 19.67，几十组加起来就跳不准了 */
const TITLE = 40;
const LINE = 1;

export type FlatListSection<Item> = {
  /** 组标题，例如“今天”、字母。不传就不显示 */
  title?: string;
  data: readonly Item[];
};

export type FlatListProps<Item> = Omit<
  SectionListProps<Item, FlatListSection<Item>>,
  | "sections"
  | "renderItem"
  | "renderSectionHeader"
  | "stickySectionHeadersEnabled"
  | "ItemSeparatorComponent"
  | "refreshing"
  | "onRefresh"
  | "refreshControl"
  | "onEndReached"
> &
  (
    | { data: readonly Item[]; sections?: undefined }
    /** 按时间或字母分组，组和组连着 */
    | { sections: readonly FlatListSection<Item>[]; data?: undefined }
  ) & {
    /** 一般是 ListItem 或 PhotoItem，左滑操作、长按菜单包在它们外面 */
    renderItem: SectionListRenderItem<Item, FlatListSection<Item>>;
    /** 条目之间的分割线从哪里开始 */
    divider?: DividerInset;
    /** 传了才有下拉刷新，返回值见 PullRefresh */
    onRefresh?: () => Promise<unknown>;
    /** 一打开就刷新一次，和 onRefresh 一起用 */
    defaultRefreshing?: boolean;
    /** 传了才有上拉加载，显示在最后一条下面 */
    loadMore?: LoadMoreStatus;
    /** 离底部还有一屏时调用，loadMore 是 idle 才会；失败后点“重试”也调用它 */
    onLoadMore?: () => void;
    /** 组标题滚到最上面时停住，配合索引条用 */
    stickyTitles?: boolean;
    /** 每一条的高度都相同时传，例如单行的 ListItem 是 56。跳到很远的一组要靠它，不传跳不过去 */
    itemHeight?: number;
    ref?: Ref<SectionList<Item, FlatListSection<Item>>>;
    /** 只用来排布 */
    className?: string;
  };

/**
 * 通栏列表 FlatList：左右铺满屏幕，条目很多或者会继续加载时用，整屏底色换成 bg-ui-bg-surface。宽屏上条目最宽 560，居中。
 * 条目固定的几条用 ListGroup。自己会滚动，要放在有固定高度的地方，不要放进 ScrollView
 */
export function FlatList<Item>({
  data,
  sections,
  divider = "inset",
  onRefresh,
  defaultRefreshing,
  loadMore,
  onLoadMore,
  stickyTitles = false,
  itemHeight,
  onScrollBeginDrag,
  contentContainerStyle,
  className,
  ...props
}: FlatListProps<Item>) {
  const sides = useSides();
  const own = StyleSheet.flatten(contentContainerStyle);
  // 有一组就不算空，哪怕组里没有条目。一条都没有时不传组，ListEmptyComponent 才会显示
  const groups = useMemo(() => {
    const all = sections ?? [{ data }];
    return all.some((group) => group.data.length > 0) ? all : [];
  }, [sections, data]);
  const Separator = useCallback(() => <Divider inset={divider} />, [divider]);
  const layouts = useMemo(
    () => (itemHeight === undefined ? undefined : measure(groups, itemHeight)),
    [groups, itemHeight],
  );

  // 滚到底时上一页还没加载完：先记下，加载完马上接着来。同样长的内容，到底的通知只来一次
  const missed = useRef(false);
  useEffect(() => {
    if (loadMore === "loading") return;
    if (loadMore === "idle" && missed.current) onLoadMore?.();
    missed.current = false;
  }, [loadMore, onLoadMore]);

  return (
    // 点在展开的左滑操作以外，把它收回
    <View onTouchStart={closeOpenRow} className={cx("flex-1 bg-ui-bg-surface", className)}>
      <SectionList<Item, FlatListSection<Item>>
        getItemLayout={layouts && ((_, index) => layouts[index] ?? { length: 0, offset: 0, index })}
        onEndReachedThreshold={1}
        ListFooterComponent={loadMore && <LoadMore status={loadMore} onRetry={onLoadMore} />}
        {...props}
        contentContainerStyle={[
          contentContainerStyle,
          {
            paddingLeft: sides.paddingLeft + number(own?.paddingLeft),
            paddingRight: sides.paddingRight + number(own?.paddingRight),
          },
        ]}
        sections={groups}
        renderSectionHeader={renderTitle}
        stickySectionHeadersEnabled={stickyTitles}
        ItemSeparatorComponent={Separator}
        onEndReached={() => {
          if (loadMore === "idle") onLoadMore?.();
          else missed.current = loadMore === "loading";
        }}
        onScrollBeginDrag={(event) => {
          closeOpenRow();
          onScrollBeginDrag?.(event);
        }}
        renderScrollComponent={
          onRefresh &&
          ((scroll) => (
            <PullRefresh {...scroll} onRefresh={onRefresh} defaultRefreshing={defaultRefreshing} />
          ))
        }
      />
    </View>
  );
}

/** 使用方自己加的左右边距，例如右边给索引条留的。只认数字 */
const number = (padding: unknown) => (typeof padding === "number" ? padding : 0);

function renderTitle({
  section: { title },
}: {
  section: FlatListSection<unknown>;
}): ReactElement | null {
  if (title === undefined) return null;
  return (
    <View style={{ height: TITLE }} className="justify-end bg-ui-bg-surface px-4 pb-1">
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        className="text-ui-sm font-medium text-ui-text-secondary"
      >
        {title}
      </Text>
    </View>
  );
}

/** 虚拟列表把每组排成：标题、各个条目、一个空的结尾。分割线算在它上面那一条里 */
function measure(groups: readonly FlatListSection<unknown>[], itemHeight: number) {
  const layouts: { length: number; offset: number; index: number }[] = [];
  let offset = 0;
  const add = (length: number) => {
    layouts.push({ length, offset, index: layouts.length });
    offset += length;
  };
  for (const { title, data } of groups) {
    add(title === undefined ? 0 : TITLE);
    data.forEach((_, index) => add(itemHeight + (index < data.length - 1 ? LINE : 0)));
    add(0);
  }
  return layouts;
}
