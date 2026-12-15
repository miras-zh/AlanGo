import { AppJsTabsLayout } from "@/components/AppJsTabsLayout";

// Android/Web: JS-таб-бар (LiquidGlassTabBar). iOS — см. _layout.ios.tsx
// (iPhone → NativeTabs, iPad → этот же AppJsTabsLayout).
export default function TabsLayout() {
  return <AppJsTabsLayout />;
}
