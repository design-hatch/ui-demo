import { type Ref, useImperativeHandle, useRef } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carousel } from "@/components/ui/carousel";
import { SearchIcon } from "@/components/ui/icons";
import { LoadMore, type LoadMoreStatus } from "@/components/ui/load-more";
import { PageState } from "@/components/ui/page-state";
import { PhotoCard } from "@/components/ui/photo-card";
import { PullRefresh } from "@/components/ui/pull-refresh";
import { SectionHeader } from "@/components/ui/section-header";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { TopBar } from "@/components/ui/top-bar";
import { BellIcon } from "../sample-icons";
import { type ApiError, imageOf } from "../api";
import type { Banner, Post } from "../api-types";
import { ErrorState } from "../error-state";
import { useScrolled } from "../use-scrolled";
import { StateArea } from "./state-area";

export type HomePageProps = {
  /** 还没拿到是 undefined，显示骨架屏 */
  banners: readonly Banner[] | undefined;
  posts: readonly Post[] | undefined;
  /** 第一次加载就失败。已经有内容时不看它，由下拉刷新自己说明 */
  error: ApiError | undefined;
  loading: boolean;
  loadMore: LoadMoreStatus;
  onLoadMore: () => void;
  onRetry: () => void;
  onRefresh: () => Promise<unknown>;
  /** 正在看这一页。切走以后轮播图不再自动翻 */
  active?: boolean;
  onSearch: () => void;
  onNotifications: () => void;
  onOpenBanner: (banner: Banner) => void;
  onOpenPost: (post: Post) => void;
  onSeeAll: () => void;
  /** 再点一次标签时用它回到顶部 */
  ref?: Ref<{ scrollToTop: () => void }>;
};

/** 底部标签栏由外面放 */
export function HomePage({
  banners,
  posts,
  error,
  loading,
  loadMore,
  onLoadMore,
  onRetry,
  onRefresh,
  active = true,
  onSearch,
  onNotifications,
  onOpenBanner,
  onOpenPost,
  onSeeAll,
  ref,
}: HomePageProps) {
  const insets = useSafeAreaInsets();
  const { scrolled, onScroll } = useScrolled();
  const list = useRef<FlatList<Post>>(null);
  useImperativeHandle(
    ref,
    () => ({ scrollToTop: () => list.current?.scrollToOffset({ offset: 0 }) }),
    [],
  );
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        variant="root"
        title="首页"
        scrolled={scrolled}
        actions={[
          { icon: SearchIcon, label: "搜索", onPress: onSearch },
          { icon: BellIcon, label: "通知", onPress: onNotifications },
        ]}
      />
      {banners && posts ? (
        // 组件里的 FlatList 是通栏列表，固定带分割线和白底，放不了图文卡片，只能用 React Native 的
        <FlatList
          ref={list}
          data={posts}
          keyExtractor={(post) => post.id}
          onScroll={onScroll}
          renderScrollComponent={(props) => <PullRefresh {...props} onRefresh={onRefresh} />}
          onEndReachedThreshold={1}
          onEndReached={() => loadMore === "idle" && onLoadMore()}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 8,
            // 标签栏高 72，最后一条停在它上方 16
            paddingBottom: insets.bottom + 88,
          }}
          ListHeaderComponent={
            banners.length === 0 && posts.length === 0 ? undefined : (
              <>
                {banners.length > 0 && (
                  <Carousel
                    autoPlay={active}
                    items={banners.map((banner) => ({
                      image: imageOf(banner.image),
                      label: banner.label,
                      onPress: () => onOpenBanner(banner),
                    }))}
                  />
                )}
                <SectionHeader
                  title="为你推荐"
                  action={{ label: "全部", onPress: onSeeAll }}
                  className="mx-4 mb-3 mt-6"
                />
              </>
            )
          }
          renderItem={({ item: post }) => (
            <PhotoCard
              {...post}
              image={imageOf(post.image)}
              onPress={() => onOpenPost(post)}
              className="mx-4 mb-3"
            />
          )}
          ListEmptyComponent={
            <StateArea>
              <PageState type="empty" title="还没有内容" message="过一会儿再来看看。" />
            </StateArea>
          }
          ListFooterComponent={
            posts.length > 0 ? <LoadMore status={loadMore} onRetry={onLoadMore} /> : undefined
          }
        />
      ) : error ? (
        <ErrorState error={error} retrying={loading} onRetry={onRetry} />
      ) : (
        <HomeSkeleton />
      )}
    </View>
  );
}

/** 标题和说明的宽度，长短不一才像真的内容 */
const ROWS = [
  ["w-35", "w-50"],
  ["w-[170px]", "w-45"],
  ["w-30", "w-[210px]"],
] as const;

/** 形状和真实内容一致：一张大图加一组图文 */
function HomeSkeleton() {
  return (
    <SkeletonGroup className="px-4 pt-2">
      <View className="gap-4">
        <SkeletonBlock className="h-40 rounded-ui-2xl" />
        <SkeletonBlock className="h-4.5 w-50 rounded-ui-sm" />
        <SkeletonBlock className="h-3.5 rounded-ui-sm" />
        <View className="gap-[25px] rounded-ui-2xl bg-ui-bg-surface p-3 shadow-ui-sm">
          {ROWS.map(([title, description]) => (
            <View key={title} className="flex-row items-center gap-3">
              <SkeletonBlock className="h-16 w-16 rounded-ui-lg" />
              <View className="flex-1 gap-2">
                <SkeletonBlock className={`h-4 rounded-ui-sm ${title}`} />
                <SkeletonBlock className={`h-3 rounded-ui-sm ${description}`} />
              </View>
            </View>
          ))}
        </View>
      </View>
    </SkeletonGroup>
  );
}
