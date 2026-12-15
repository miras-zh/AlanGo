import { BusinessJsTabsLayout } from "@/components/BusinessJsTabsLayout";

// Android/Web: JS-таб-бар (BusinessGlassTabBar). iOS — см. _layout.ios.tsx
// (iPhone → NativeTabs, iPad → этот же BusinessJsTabsLayout).
export default function BusinessCabinetLayout() {
  return <BusinessJsTabsLayout />;
}
