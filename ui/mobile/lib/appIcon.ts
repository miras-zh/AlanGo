import { NativeModules, Platform } from "react-native";

export type AppIconChoice = "dark" | "light";

const LIGHT_ICON_NAME = "AlanGoLight";

type NativeIconModule = {
  getAlternateIconName: () => Promise<string | null>;
  setAlternateIconName: (name: string | null) => Promise<string | null>;
};

function getNativeModule(): NativeIconModule | null {
  if (Platform.OS !== "ios") return null;
  const mod = NativeModules?.AlanGoIconModule;
  if (
    mod &&
    typeof mod.getAlternateIconName === "function" &&
    typeof mod.setAlternateIconName === "function"
  ) {
    return mod as NativeIconModule;
  }
  return null;
}

export function canSwitchAppIcon(): boolean {
  return getNativeModule() !== null;
}

export async function getActiveAppIcon(): Promise<AppIconChoice> {
  const mod = getNativeModule();
  if (!mod) return "dark";
  try {
    const name = await mod.getAlternateIconName();
    return name === LIGHT_ICON_NAME ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export async function setAppIcon(choice: AppIconChoice): Promise<AppIconChoice> {
  const mod = getNativeModule();
  if (!mod) {
    throw new Error("UNSUPPORTED");
  }
  const target = choice === "light" ? LIGHT_ICON_NAME : null;
  await mod.setAlternateIconName(target);
  return choice;
}
