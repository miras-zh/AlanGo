import { NativeTabs } from "expo-router/unstable-native-tabs";
import { useAppTheme } from "@/theme/ThemeProvider";
import { usePalette } from "@/theme/palette";
import { useT } from "@/lib/i18n";
import { IS_IPAD } from "@/lib/deviceInfo";
import { AppJsTabsLayout } from "@/components/AppJsTabsLayout";

// iOS tab bar: the system UITabBar (Expo Router NativeTabs). On iOS 26+ the
// OS draws it in Liquid Glass — a floating glass bar with a glass lens that
// flows to the selected tab — which a JS tab bar can only imitate (same
// approach as Vison). Android/web keep the JS LiquidGlassTabBar in
// _layout.tsx; keep the tab set and titles of both files in sync.
//
// NativeTabs can't navigate to hidden tabs, so every route in (tabs) must be
// a visible tab here.
//
// iPad: the native UITabBar is broken in iPhone-compatibility mode
// (`supportsTablet: false`) — the floating Liquid Glass bar is laid out below
// the window bounds, so the tabs are off-screen and navigation is impossible
// (App Store review 2.1(a) rejection). Fall back to the JS LiquidGlassTabBar
// there. iPhone keeps NativeTabs.
export default function TabsLayout() {
  if (IS_IPAD) {
    return <AppJsTabsLayout />;
  }
  return <NativeTabsLayout />;
}

function NativeTabsLayout() {
  const c = usePalette();
  const { themeName } = useAppTheme();
  const t = useT();
  const isLight = themeName === "light";
  return (
    <NativeTabs
      tintColor={c.primary}
      backgroundColor={isLight ? "rgba(255, 255, 255, 0.86)" : undefined}
      blurEffect={isLight ? "systemChromeMaterialLight" : undefined}
      shadowColor={isLight ? "rgba(23, 43, 37, 0.14)" : undefined}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t("tabs.home")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="items">
        <NativeTabs.Trigger.Label>{t("tabs.halls")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "sportscourt", selected: "sportscourt.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="events">
        <NativeTabs.Trigger.Label>{t("tabs.events")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "trophy", selected: "trophy.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="notifications">
        <NativeTabs.Trigger.Label>{t("tabs.chat")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>{t("tabs.profile")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
