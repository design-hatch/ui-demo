import { useState } from "react";
import { ScrollView, View } from "react-native";
import { ListGroup, ListItem } from "@/components/ui/list";
import { toast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { api, type ApiError } from "../../api";
import { setThemeChoice, useDark } from "../../theme";

const SCENARIOS = {
  normal: "正常",
  slow: "慢，3 秒",
  timeout: "超时",
  offline: "断网",
  error: "服务器出错",
  empty: "空列表",
  duplicate: "重复提交",
  long: "超长文字",
  many: "200 条数据",
  "broken-image": "图片打不开",
};

/** 只给走查用：切换假接口的情形和深浅色 */
export default function MeScreen() {
  const [current, setCurrent] = useState<string>();
  const dark = useDark();
  const choose = async (name: string) => {
    try {
      setCurrent((await api.setScenario(name)).scenario);
    } catch (error) {
      toast.error((error as ApiError).message);
    }
  };
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar variant="root" title="我的" />
      <ScrollView contentContainerClassName="gap-6 px-4 pt-2 pb-32">
        <ListGroup title="外观">
          <ListItem
            title="深色"
            selected={dark}
            onPress={() => setThemeChoice(dark ? "light" : "dark")}
          />
        </ListGroup>
        <ListGroup title="假接口的情形">
          {Object.entries(SCENARIOS).map(([name, title]) => (
            <ListItem key={name} title={title} selected={name === current} onPress={() => choose(name)} />
          ))}
        </ListGroup>
      </ScrollView>
    </View>
  );
}
