import { useIsFocused, useRouter, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { api } from "../../api";
import { HomePage } from "../../layouts/home";
import { soon } from "../../soon";
import { useLoad } from "../../use-load";
import { usePages } from "../../use-pages";

export default function HomeScreen() {
  const router = useRouter();
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  const banners = useLoad(api.banners);
  const posts = usePages(api.posts);
  const reload = () => Promise.all([banners.reload(), posts.reload()]);
  const openActivity = () => router.push("/activity");
  return (
    <HomePage
      ref={ref}
      banners={banners.data}
      posts={posts.items}
      error={posts.error ?? banners.error}
      loading={posts.loading || banners.loading}
      loadMore={posts.status}
      onLoadMore={posts.loadMore}
      onRetry={() => reload().catch(() => {})}
      onRefresh={reload}
      active={useIsFocused()}
      onSearch={soon}
      onNotifications={soon}
      onOpenBanner={openActivity}
      onOpenPost={openActivity}
      onSeeAll={() => router.push("/posts")}
    />
  );
}
