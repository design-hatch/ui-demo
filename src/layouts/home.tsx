import { type ComponentRef, type Ref, useImperativeHandle, useRef } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carousel } from "@/components/ui/carousel";
import { SearchIcon } from "@/components/ui/icons";
import { LoadMore } from "@/components/ui/load-more";
import { PhotoCard } from "@/components/ui/photo-card";
import { SectionHeader } from "@/components/ui/section-header";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { TopBar } from "@/components/ui/top-bar";
import { BellIcon } from "../sample-icons";
import { useScrolled } from "../use-scrolled";
import { type Banner, BANNERS, type Post, POSTS } from "./sample-data";

export type HomePageProps = {
  /** 第一次打开，内容还没到 */
  loading?: boolean;
  /** 打开时就停在最下面，对照“已滚动到底”用 */
  startAtEnd?: boolean;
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

/** 设计稿“框架”：未滚动、已滚动到底、首次加载。底部标签栏由外面放 */
export function HomePage({
  loading = false,
  startAtEnd = false,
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
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useImperativeHandle(ref, () => ({ scrollToTop: () => scroll.current?.scrollTo({ y: 0 }) }), []);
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
      {loading ? (
        <HomeSkeleton />
      ) : (
        <ScrollView
          ref={scroll}
          onScroll={onScroll}
          onContentSizeChange={
            startAtEnd ? () => scroll.current?.scrollToEnd({ animated: false }) : undefined
          }
          contentContainerStyle={{
            paddingTop: 8,
            // 标签栏高 72，最后一条停在它上方 16
            paddingBottom: insets.bottom + 88,
          }}
        >
          <Carousel
            autoPlay={active}
            items={BANNERS.map((banner) => ({ ...banner, onPress: () => onOpenBanner(banner) }))}
          />
          <View className="gap-3 px-4 pt-6">
            <SectionHeader title="为你推荐" action={{ label: "全部", onPress: onSeeAll }} />
            {POSTS.map((post) => (
              <PhotoCard key={post.title} {...post} onPress={() => onOpenPost(post)} />
            ))}
            <LoadMore status="end" />
          </View>
        </ScrollView>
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
