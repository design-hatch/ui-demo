import { useRouter } from "expo-router";
import { View } from "react-native";
import { FlatList } from "@/components/ui/flat-list";
import { PageState } from "@/components/ui/page-state";
import { PhotoItem } from "@/components/ui/photo-item";
import { Skeleton } from "@/components/ui/skeleton";
import { TopBar } from "@/components/ui/top-bar";
import { api, imageOf } from "../api";
import { ErrorState } from "../error-state";
import { usePages } from "../use-pages";
import { useScrolled } from "../use-scrolled";

/** “全部”：组件库自带的通栏列表 FlatList，看它的下拉刷新、加载更多、空列表 */
export default function PostsScreen() {
  const router = useRouter();
  const { items, error, loading, reload, status, loadMore } = usePages(api.posts);
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar title="全部" onBack={router.back} scrolled={scrolled} surface />
      {items ? (
        <FlatList
          data={items}
          keyExtractor={(post) => post.id}
          divider="inset-image"
          onScroll={onScroll}
          onRefresh={reload}
          loadMore={items.length > 0 ? status : undefined}
          onLoadMore={loadMore}
          renderItem={({ item }) => (
            <PhotoItem
              {...item}
              image={imageOf(item.image)}
              onPress={() => router.push("/activity")}
            />
          )}
          ListEmptyComponent={<PageState type="empty" title="还没有内容" />}
        />
      ) : error ? (
        <ErrorState error={error} retrying={loading} onRetry={() => reload().catch(() => {})} />
      ) : (
        <Skeleton type="list" className="p-4" />
      )}
    </View>
  );
}
