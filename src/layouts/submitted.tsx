import { View } from "react-native";
import { PageState } from "@/components/ui/page-state";
import { formatDay } from "@/components/ui/date";
import { TopBar } from "@/components/ui/top-bar";
import { ACTIVITY } from "./sample-data";
import { StateArea } from "./state-area";

/** 设计稿“状态_提交成功”：不放返回按钮，免得回到已经提交的表单 */
export function SignedUpPage({
  date,
  onDone,
  onViewActivity,
}: {
  date: Date;
  onDone: () => void;
  onViewActivity: () => void;
}) {
  const [day = ""] = formatDay(date).split(" ");
  return (
    <View className="flex-1 bg-ui-bg-page">
      {/* 空的顶部栏占住位置，内容和其他整页状态停在一样的高度 */}
      <TopBar />
      <StateArea>
        <PageState
          type="success"
          title="报名成功"
          message={`${day} ${ACTIVITY.time}，${ACTIVITY.place}见。`}
          primary={{ label: "完成", onPress: onDone }}
          secondary={{ label: "查看活动", onPress: onViewActivity }}
        />
      </StateArea>
    </View>
  );
}

/** 设计稿“状态_提交失败”：过一会儿才知道没成功时用。当场就知道的，直接在按钮上提示重试 */
export function SignUpFailedPage({
  onBack,
  onRetry,
  onEdit,
}: {
  onBack: () => void;
  onRetry: () => void;
  onEdit: () => void;
}) {
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar title="报名" onBack={onBack} />
      <StateArea>
        <PageState
          type="failed"
          title="报名没有提交成功"
          message="网络中断了，填好的内容都还在。"
          primary={{ label: "重新提交", onPress: onRetry }}
          secondary={{ label: "返回修改", onPress: onEdit }}
        />
      </StateArea>
    </View>
  );
}
