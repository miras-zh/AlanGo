import { useWindowDimensions } from "react-native";

/**
 * Адаптив под планшет. На iPad в полноэкранном режиме (`supportsTablet: true`)
 * ширина окна большая, поэтому планшет определяем по ширине окна — это
 * устойчиво и к iPhone (portrait-only, ширина всегда мала), и к возможному
 * режиму совместимости (узкое окно → телефонная вёрстка).
 */
export const TABLET_BREAKPOINT = 700;
export const WIDE_TABLET_BREAKPOINT = 1050;

export type Responsive = {
  width: number;
  height: number;
  /** true на планшетной ширине. */
  isTablet: boolean;
  /** Макс. ширина контентной колонки по центру экрана. */
  contentMaxWidth: number;
  /** Горизонтальные поля экрана. */
  gutter: number;
  /**
   * Число колонок для сетки карточек.
   * @param phone сколько колонок на телефоне (по умолчанию 1)
   */
  cols: (phone?: number) => number;
};

export function useResponsive(): Responsive {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const isWide = width >= WIDE_TABLET_BREAKPOINT;
  const contentMaxWidth = isTablet ? Math.min(width, 980) : width;
  const gutter = isTablet ? 24 : 16;
  const cols = (phone = 1) => {
    if (!isTablet) return phone;
    // На планшете увеличиваем число колонок, но не меньше телефонного.
    const base = phone >= 2 ? (isWide ? 4 : 3) : isWide ? 3 : 2;
    return Math.max(base, phone);
  };
  return { width, height, isTablet, contentMaxWidth, gutter, cols };
}
