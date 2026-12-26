import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

// @ts-expect-error Expo 和 react-native 带的 Metro 类型版本不同，运行时是同一个对象
export default withNativewind(getDefaultConfig(__dirname));
