import { Platform } from "react-native";
import * as Device from "expo-device";

/**
 * Надёжное определение iPad — в том числе когда приложение собрано как
 * iPhone-only (`supportsTablet: false`) и запущено на iPad в режиме
 * совместимости с iPhone (scaled window).
 *
 * В этом режиме iOS сообщает приложению `userInterfaceIdiom == .phone`, поэтому
 * `Platform.isPad`, размеры экрана (`Dimensions`) и `Device.deviceType` все
 * возвращают "phone"/PHONE. Единственный надёжный сигнал — `Device.modelId`,
 * который читается из `uname()` → реального железа и на любом iPad начинается
 * с "iPad" (например, "iPad15,3"), даже в режиме совместимости.
 *
 * Примечание: на iOS-симуляторе `uname().machine` возвращает "arm64" (а не
 * "iPad..."), поэтому в симуляторе iPad по этому сигналу не детектируется —
 * это ожидаемо и на реальных устройствах/ревью Apple не влияет.
 */
function detectIpad(): boolean {
  if (Platform.OS !== "ios") return false;
  if (Platform.isPad === true) return true;
  const modelId = typeof Device.modelId === "string" ? Device.modelId : "";
  if (modelId.startsWith("iPad")) return true;
  if (Device.deviceType === Device.DeviceType.TABLET) return true;
  return false;
}

/** true, если приложение выполняется на iPad (в т.ч. в iPhone-compat режиме). */
export const IS_IPAD = detectIpad();
