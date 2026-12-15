import { useState, useMemo, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { hapticSelection, hapticSuccess } from "@/lib/haptics";
import { useT, type MessageKey } from "@/lib/i18n";
import { surfaceLabel } from "@/lib/dataLabels";

import { usePalette, useThemedStyles, type Palette } from "@/theme/palette";

export type SportFilterState = {
  sports: string[];
  surfaces: string[];
  amenities: string[];
  priceRange: string; // 'all' | 'under10' | '10to20' | 'above20'
};

export const DEFAULT_FILTERS: SportFilterState = {
  sports: [],
  surfaces: [],
  amenities: [],
  priceRange: "all",
};

export const SPORTS_LIST = [
  { id: "Футбол", label: "sport.football" as MessageKey, icon: "football-outline" as const },
  { id: "Теннис", label: "sport.tennis" as MessageKey, icon: "tennisball-outline" as const },
  { id: "Баскетбол", label: "sport.basketball" as MessageKey, icon: "basketball-outline" as const },
  { id: "Волейбол", label: "sport.volleyball" as MessageKey, icon: "baseball-outline" as const },
  { id: "Падел", label: "sport.padelAlt" as MessageKey, icon: "fitness-outline" as const },
  { id: "Настольный теннис", label: "sport.tableTennisShort" as MessageKey, icon: "disc-outline" as const },
];

export const SURFACES_LIST = [
  "Искусственный газон",
  "Натуральный газон",
  "Спортивный паркет",
  "Терафлекс",
  "Хард",
  "Резина",
];

export const AMENITIES_LIST = [
  { id: "shower", label: "amenity.shower" as MessageKey, icon: "water-outline" as const },
  { id: "locker", label: "amenity.locker" as MessageKey, icon: "file-tray-stacked-outline" as const },
  { id: "parking", label: "amenity.parking" as MessageKey, icon: "car-outline" as const },
  { id: "lighting", label: "amenity.lighting" as MessageKey, icon: "flashlight-outline" as const },
  { id: "tribune", label: "amenity.tribune" as MessageKey, icon: "people-outline" as const },
  { id: "sauna", label: "amenity.sauna" as MessageKey, icon: "flame-outline" as const },
  { id: "inventory", label: "amenity.inventory" as MessageKey, icon: "shirt-outline" as const },
];

export const PRICE_RANGES = [
  { id: "all", label: "price.any" as MessageKey },
  { id: "under10", label: "price.under10" as MessageKey },
  { id: "10to20", label: "price.10to20" as MessageKey },
  { id: "above20", label: "price.above20" as MessageKey },
];

interface SportSearchFiltersModalProps {
  visible: boolean;
  filters: SportFilterState;
  matchedCount: number;
  onClose: () => void;
  onApply: (newFilters: SportFilterState) => void;
}

export function SportSearchFiltersModal({
  visible,
  filters,
  matchedCount,
  onClose,
  onApply,
}: SportSearchFiltersModalProps) {
  const c = usePalette();
  const t = useT();
  const styles = useThemedStyles(createStyles);
  const [draft, setDraft] = useState<SportFilterState>(filters);

  useEffect(() => {
    setDraft(filters);
  }, [filters, visible]);

  const toggleSport = (sport: string) => {
    hapticSelection();
    setDraft((prev) => {
      const exists = prev.sports.includes(sport);
      return {
        ...prev,
        sports: exists ? prev.sports.filter((s) => s !== sport) : [...prev.sports, sport],
      };
    });
  };

  const toggleSurface = (surf: string) => {
    hapticSelection();
    setDraft((prev) => {
      const exists = prev.surfaces.includes(surf);
      return {
        ...prev,
        surfaces: exists ? prev.surfaces.filter((s) => s !== surf) : [...prev.surfaces, surf],
      };
    });
  };

  const toggleAmenity = (amenityId: string) => {
    hapticSelection();
    setDraft((prev) => {
      const exists = prev.amenities.includes(amenityId);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenityId)
          : [...prev.amenities, amenityId],
      };
    });
  };

  const setPrice = (rangeId: string) => {
    hapticSelection();
    setDraft((prev) => ({ ...prev, priceRange: rangeId }));
  };

  const handleReset = () => {
    hapticSelection();
    setDraft(DEFAULT_FILTERS);
  };

  const handleApply = () => {
    hapticSuccess();
    onApply(draft);
    onClose();
  };

  const activeFiltersCount = useMemo(() => {
    let count = draft.sports.length + draft.surfaces.length + draft.amenities.length;
    if (draft.priceRange !== "all") count += 1;
    return count;
  }, [draft]);

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.headerTitle}>{t("filters.title")}</Text>
              {activeFiltersCount > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{activeFiltersCount}</Text>
                </View>
              )}
            </View>
            <View style={styles.headerActions}>
              {activeFiltersCount > 0 && (
                <Pressable onPress={handleReset} style={styles.resetBtn} hitSlop={8}>
                  <Text style={styles.resetBtnText}>{t("filters.reset")}</Text>
                </Pressable>
              )}
              <Pressable
                onPress={() => {
                  hapticSelection();
                  onClose();
                }}
                style={styles.closeBtn}
                hitSlop={8}
              >
                <Ionicons name="close" size={22} color={c.textSecondary} />
              </Pressable>
            </View>
          </View>

          {/* Scrollable Filters */}
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Виды спорта */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("filters.sport")}</Text>
              <View style={styles.chipsWrap}>
                {SPORTS_LIST.map((sport) => {
                  const active = draft.sports.includes(sport.id);
                  return (
                    <Pressable
                      key={sport.id}
                      onPress={() => toggleSport(sport.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Ionicons
                        name={sport.icon}
                        size={16}
                        color={active ? c.primary : c.textSecondary}
                      />
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {t(sport.label)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 2. Тип покрытия */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("filters.surface")}</Text>
              <View style={styles.chipsWrap}>
                {SURFACES_LIST.map((surf) => {
                  const active = draft.surfaces.includes(surf);
                  return (
                    <Pressable
                      key={surf}
                      onPress={() => toggleSurface(surf)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {surfaceLabel(surf, t)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 3. Диапазон цен */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("filters.pricePerHour")}</Text>
              <View style={styles.chipsWrap}>
                {PRICE_RANGES.map((p) => {
                  const active = draft.priceRange === p.id;
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => setPrice(p.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {t(p.label)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 4. Удобства и инфраструктура */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("filters.amenities")}</Text>
              <View style={styles.amenitiesList}>
                {AMENITIES_LIST.map((amenity) => {
                  const active = draft.amenities.includes(amenity.id);
                  return (
                    <Pressable
                      key={amenity.id}
                      onPress={() => toggleAmenity(amenity.id)}
                      style={[styles.amenityRow, active && styles.amenityRowActive]}
                    >
                      <View style={styles.amenityLeft}>
                        <Ionicons
                          name={amenity.icon}
                          size={20}
                          color={active ? c.primary : c.textSecondary}
                        />
                        <Text style={[styles.amenityLabel, active && styles.amenityLabelActive]}>
                          {t(amenity.label)}
                        </Text>
                      </View>
                      <Ionicons
                        name={active ? "checkbox" : "square-outline"}
                        size={22}
                        color={active ? c.primary : c.textMuted}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Bottom Apply CTA */}
          <View style={styles.bottomBar}>
            <Pressable onPress={handleApply} style={styles.applyBtn}>
              <Text style={styles.applyBtnText}>
                {matchedCount > 0
                  ? t("filters.showCount", { count: matchedCount })
                  : t("filters.show")}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={c.onPrimary} />
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}


const createStyles = (c: Palette) =>
  StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "flex-end",
  },
  sheetContainer: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "90%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: c.surfaceElevated,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    color: c.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  countBadge: {
    backgroundColor: c.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    color: c.onPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  resetBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  resetBtnText: {
    color: c.error,
    fontSize: 14,
    fontWeight: "600",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: c.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
    gap: 22,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: c.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: c.surfaceElevated,
    borderWidth: 1,
    borderColor: c.surfaceElevated,
  },
  chipActive: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    borderColor: c.primary,
  },
  chipText: {
    color: c.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  chipTextActive: {
    color: c.primary,
    fontWeight: "700",
  },
  amenitiesList: {
    gap: 8,
  },
  amenityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  amenityRowActive: {
    borderColor: "rgba(34, 197, 94, 0.4)",
    backgroundColor: "rgba(34, 197, 94, 0.06)",
  },
  amenityLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  amenityLabel: {
    color: c.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  amenityLabelActive: {
    color: c.textPrimary,
    fontWeight: "600",
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 12 : 20,
    borderTopWidth: 1,
    borderTopColor: c.surfaceElevated,
    backgroundColor: c.surface,
  },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: c.primary,
    paddingVertical: 15,
    borderRadius: 16,
  },
  applyBtnText: {
    color: c.onPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
});

