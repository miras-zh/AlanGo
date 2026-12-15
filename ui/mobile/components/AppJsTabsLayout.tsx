import { Tabs } from "expo-router";
import { LiquidGlassTabBar } from "@/components/LiquidGlassTabBar";
import { useT } from "@/lib/i18n";

/**
 * JS-реализация нижней навигации на базе LiquidGlassTabBar.
 *
 * Используется на Android/Web (app/(tabs)/_layout.tsx) и на iPad
 * (app/(tabs)/_layout.ios.tsx), где нативный UITabBar от NativeTabs
 * некорректно отображается в режиме совместимости с iPhone
 * (`supportsTablet: false`) — таб-бар уезжает за нижнюю границу окна.
 * На iPhone используется NativeTabs.
 *
 * ВАЖНО: набор вкладок и их заголовки держать в синхроне с NativeTabs
 * в app/(tabs)/_layout.ios.tsx.
 */
export function AppJsTabsLayout() {
  const t = useT();
  return (
    <Tabs
      tabBar={(props) => <LiquidGlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("tabs.home") }} />
      <Tabs.Screen name="items" options={{ title: t("tabs.halls") }} />
      <Tabs.Screen name="events" options={{ title: t("tabs.events") }} />
      <Tabs.Screen name="notifications" options={{ title: t("tabs.chat") }} />
      <Tabs.Screen name="profile" options={{ title: t("tabs.profile") }} />
    </Tabs>
  );
}
