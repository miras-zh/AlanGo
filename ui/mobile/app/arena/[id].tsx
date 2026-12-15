import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { appAlert } from "@/lib/alert";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "@/lib/responsive";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { spacing } from "@/constants/theme";
import {
  Arena,
  getHallSchedule,
  getStoredArenas,
  getStoredHalls,
  getStoredSchedule,
  Hall,
  ScheduleDay,
} from "@/lib/sportRentData";
import { hapticSelection } from "@/lib/haptics";
import { StandaloneTabBar } from "@/components/LiquidGlassTabBar";

import { usePalette, useThemedStyles, type Palette } from "@/theme/palette";
import { formatNumber, useT } from "@/lib/i18n";
import { surfaceLabel, weekdayName, workingHoursLabel } from "@/lib/dataLabels";

const { width } = Dimensions.get("window");

export default function ArenaDetailScreen() {
  const c = usePalette();
  const t = useT();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isTablet } = useResponsive();
  const [arena, setArena] = useState<Arena | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [schedule, setSchedule] = useState<ScheduleDay[]>([]);
  const [hallSchedules, setHallSchedules] = useState<Record<number, ScheduleDay[]>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    (async () => {
      try {
        const arenas = await getStoredArenas();
        if (!active) return;
        const match = arenas.find((a) => String(a.id) === String(id)) ?? null;
        if (!match) {
          setArena(null);
          setNotFound(true);
          return;
        }
        setArena(match);

        const allHalls = await getStoredHalls();
        if (!active) return;
        const arenaHalls = allHalls.filter((h) => h.arenaId === match.id);
        setHalls(arenaHalls);

        const [sched, perHall] = await Promise.all([
          getStoredSchedule(match.id),
          Promise.all(
            arenaHalls.map(async (h) => {
              try {
                const hs = await getHallSchedule(h.id);
                return [h.id, hs] as const;
              } catch {
                return [h.id, [] as ScheduleDay[]] as const;
              }
            }),
          ),
        ]);
        if (!active) return;
        setSchedule(sched);
        setHallSchedules(Object.fromEntries(perHall));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center" }]} edges={["top"]}>
        <ActivityIndicator size="large" color={c.primary} />
      </SafeAreaView>
    );
  }

  if (notFound || !arena) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center", paddingHorizontal: 24, gap: 12 }]} edges={["top"]}>
        <Ionicons name="alert-circle-outline" size={44} color={c.textMuted} />
        <Text style={{ fontSize: 17, fontWeight: "700", color: c.textPrimary, textAlign: "center" }}>
          {t("arena.notFound")}
        </Text>
        <Pressable
          onPress={() => {
            hapticSelection();
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)");
          }}
          style={{ backgroundColor: c.primary, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 14, marginTop: 4 }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: c.onPrimary }}>{t("common.back")}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const handleCall = () => {
    hapticSelection();
    Linking.openURL(`tel:${arena.phone.replace(/[^0-9+]/g, "")}`).catch(() => {
      appAlert(t("arena.contacts"), t("chat.arenaPhone", { phone: arena.phone }));
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Nav */}
      <View style={styles.topNav}>
        <Pressable onPress={() => router.back()} style={styles.roundBtn}>
          <Ionicons name="chevron-back" size={22} color={c.textPrimary} />
        </Pressable>
        <Text style={styles.topNavTitle} numberOfLines={1}>
          {arena.title}
        </Text>
        <Pressable onPress={handleCall} style={styles.roundBtn}>
          <Ionicons name="call-outline" size={18} color={c.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        {/* Arena Header Image */}
        <View style={styles.imageWrap}>
          {arena.imageUrl ? (
            <Image source={{ uri: arena.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Ionicons name="images-outline" size={38} color={c.textMuted} />
              <Text style={styles.heroPlaceholderText}>{t("arena.noPhoto")}</Text>
            </View>
          )}
          {(arena.rating > 0 || (arena.reviewsCount ?? 0) > 0) && (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color={c.primary} />
              <Text style={styles.ratingText}>
                {arena.rating}
                {arena.reviewsCount ? t("arena.reviews", { count: arena.reviewsCount }) : ""}
              </Text>
            </View>
          )}
        </View>

        {/* Title and Address */}
        <View style={styles.infoSection}>
          <View style={styles.titleRow}>
            {arena.logoUrl ? (
              <Image source={{ uri: arena.logoUrl }} style={styles.arenaLogo} />
            ) : null}
            <Text style={[styles.arenaTitle, { flex: 1 }]}>{arena.title}</Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="location-sharp" size={15} color={c.primary} />
            <Text style={styles.addressText}>{arena.city}, {arena.address}</Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="time-outline" size={15} color={c.textSecondary} />
            <Text style={styles.hoursText}>{workingHoursLabel(arena.workingHours, t)}</Text>
          </View>

          {/* Quick Chat with Arena / AI Bot */}
          <Pressable
            style={styles.chatActionBtn}
            onPress={() => {
              hapticSelection();
              router.push({
                pathname: "/chat/[id]",
                params: {
                  id: String(arena.id),
                  name: arena.title,
                  avatar: arena.logoUrl || arena.imageUrl,
                  phone: arena.phone || "",
                },
              });
            }}
          >
            <View style={styles.chatActionLeft}>
              <View style={styles.chatActionIcon}>
                <Ionicons name="chatbubbles" size={18} color={c.primary} />
              </View>
              <View>
                <Text style={styles.chatActionTitle}>{t("arena.chat")}</Text>
                <Text style={styles.chatActionSub}>
                  {t("arena.chatText")}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.primary} />
          </Pressable>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {t(arena.venueType === "single" ? "arena.aboutSingle" : "arena.about")}
          </Text>
          <Text style={styles.descText}>{arena.description}</Text>
        </View>

        {/* Features / Infrastructure */}
        {arena.features?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t("arena.infrastructure")}</Text>
            <View style={styles.featuresGrid}>
              {arena.features.map((feat, idx) => (
                <View key={idx} style={styles.featItem}>
                  <Ionicons name="checkmark-done" size={16} color={c.primary} />
                  <Text style={styles.featText}>{feat}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* HALLS LIST OF THIS ARENA */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>
              {arena.venueType === "single" ? t("arena.hallsSingle") : t("arena.halls", { n: halls.length })}
            </Text>
          </View>

          <View style={styles.hallsList}>
            {halls.map((h) => (
              <Pressable
                key={h.id}
                style={styles.hallItem}
                onPress={() => {
                  hapticSelection();
                  router.push(`/hall/${h.id}`);
                }}
              >
                <Image source={{ uri: h.imageUrl }} style={styles.hallThumb} />
                <View style={styles.hallItemInfo}>
                  <Text style={styles.hallItemTitle}>{h.title}</Text>
                  <Text style={styles.hallItemSurface}>{surfaceLabel(h.surfaceType, t)}</Text>
                  <Text style={styles.hallItemPrice}>
                    {formatNumber(h.pricePerHour)} ₸ <Text style={{ fontSize: 11, color: c.textSecondary }}>{t("common.perHour")}</Text>
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.primary} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Schedule per day (Vison Pattern) */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t("arena.schedule")}</Text>
          <View style={styles.scheduleList}>
            {[...schedule]
              .sort((a, b) => ((a.dayOfWeek + 6) % 7) - ((b.dayOfWeek + 6) % 7))
              .map((s, idx, arr) => {
                const openHalls = halls
                  .map((h) => {
                    const hs = hallSchedules[h.id];
                    const dayEntry = hs?.find((d) => d.dayOfWeek === s.dayOfWeek) ?? s;
                    if (dayEntry.isClosed) return null;
                    return {
                      hall: h,
                      startTime: dayEntry.startTime,
                      endTime: dayEntry.endTime,
                    };
                  })
                  .filter(
                    (item): item is { hall: Hall; startTime: string; endTime: string } =>
                      item !== null,
                  );

                const isLast = idx === arr.length - 1;

                return (
                  <View
                    key={`${s.dayOfWeek}-${idx}`}
                    style={[styles.scheduleRow, isLast && styles.scheduleRowLast]}
                  >
                    <View style={styles.scheduleDayHeader}>
                      <Text style={styles.scheduleDayName}>{weekdayName(s.dayOfWeek, t)}</Text>
                      {halls.length === 0 ? (
                        s.isClosed ? (
                          <Text style={styles.scheduleClosed}>{t("common.dayOff")}</Text>
                        ) : (
                          <Text style={styles.scheduleTime}>
                            {s.startTime} - {s.endTime}
                          </Text>
                        )
                      ) : openHalls.length === 0 ? (
                        <Text style={styles.scheduleClosed}>{t("common.dayOff")}</Text>
                      ) : null}
                    </View>

                    {openHalls.length > 0 ? (
                      <View style={styles.scheduleHallsList}>
                        {openHalls.map(({ hall, startTime, endTime }) => (
                          <Pressable
                            key={hall.id}
                            style={({ pressed }) => [
                              styles.scheduleHallRow,
                              pressed && { opacity: 0.7 },
                            ]}
                            onPress={() => {
                              hapticSelection();
                              router.push(`/hall/${hall.id}`);
                            }}
                          >
                            <Text style={styles.scheduleHallName} numberOfLines={1}>
                              {hall.title}
                            </Text>
                            <Text style={styles.scheduleHallHours}>
                              {startTime} - {endTime}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </View>
                );
              })}
          </View>
        </View>
      </ScrollView>
      <StandaloneTabBar />
    </SafeAreaView>
  );
}

const createStyles = (c: Palette) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.background,
  },
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: c.background,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: c.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  topNavTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: c.textPrimary,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 10,
  },
  scroll: {
    paddingBottom: spacing.bottomScrollPadding,
  },
  imageWrap: {
    width: "100%",
    height: 200,
    position: "relative",
    backgroundColor: c.surfaceElevated,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: c.surfaceElevated,
  },
  heroPlaceholderText: {
    fontSize: 13,
    color: c.textSecondary,
    fontWeight: "500",
  },
  ratingBadge: {
    position: "absolute",
    bottom: 12,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(11, 15, 13, 0.85)",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
    color: c.onImage,
  },
  infoSection: {
    padding: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  arenaLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: c.glassBorder,
    backgroundColor: c.surfaceElevated,
  },
  arenaTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: c.textPrimary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  addressText: {
    fontSize: 13,
    color: c.textSecondary,
  },
  hoursText: {
    fontSize: 13,
    color: c.primary,
    fontWeight: "500",
  },
  chatActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: "rgba(34, 197, 94, 0.3)",
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  chatActionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  chatActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  chatActionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  chatActionSub: {
    fontSize: 11,
    color: c.textSecondary,
    marginTop: 2,
  },
  promoCallout: {
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: c.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: c.border,
    gap: 12,
    marginBottom: 14,
  },
  promoCalloutIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  promoCalloutTextWrap: {
    flex: 1,
  },
  promoCalloutTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  promoCalloutSub: {
    fontSize: 11,
    color: c.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  card: {
    marginHorizontal: 16,
    backgroundColor: c.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.border,
    padding: 16,
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: c.textPrimary,
    marginBottom: 10,
  },
  descText: {
    fontSize: 13,
    color: c.textSecondary,
    lineHeight: 19,
  },
  featuresGrid: {
    gap: 8,
  },
  featItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featText: {
    fontSize: 13,
    color: c.textSecondary,
  },
  hallsList: {
    gap: 10,
  },
  hallItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: c.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    padding: 10,
    gap: 12,
  },
  hallThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  hallItemInfo: {
    flex: 1,
  },
  hallItemTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  hallItemSurface: {
    fontSize: 11,
    color: c.textSecondary,
    marginTop: 2,
  },
  hallItemPrice: {
    fontSize: 13,
    fontWeight: "800",
    color: c.primary,
    marginTop: 4,
  },
  scheduleList: {
    gap: 8,
  },
  scheduleRow: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: c.border,
    gap: 6,
  },
  scheduleRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  scheduleDayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scheduleDayName: {
    fontSize: 13,
    fontWeight: "600",
    color: c.textPrimary,
  },
  scheduleHallsList: {
    gap: 4,
  },
  scheduleHallRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 2,
  },
  scheduleHallName: {
    fontSize: 13,
    fontWeight: "400",
    color: c.textSecondary,
    flex: 1,
  },
  scheduleHallHours: {
    fontSize: 13,
    color: c.primary,
    fontWeight: "600",
  },
  scheduleTime: {
    fontSize: 13,
    color: c.primary,
    fontWeight: "600",
  },
  scheduleClosed: {
    fontSize: 13,
    color: c.error,
    fontWeight: "600",
  },
});

