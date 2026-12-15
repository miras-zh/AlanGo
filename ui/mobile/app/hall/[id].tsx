import React, { useEffect, useState } from "react";
import {
  TextInput,
  ActivityIndicator,
  Dimensions,
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { appAlert } from "@/lib/alert";
import { KeyboardSheetView } from "@/components/KeyboardSheetView";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/lib/responsive";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { radii, spacing, typography } from "@/constants/theme";
import {
  createHallBooking,
  getHallAvailability,
  getStoredArenas,
  getStoredHalls,
  Hall,
  HallAvailability,
  HallSlot,
  isoDate,
} from "@/lib/sportRentData";
import { getFavoriteHallIds, toggleFavoriteHallId } from "@/lib/favorites";
import { getErrorMessage } from "@/lib/errorMessage";
import { PhotoGallery } from "@/components/PhotoGallery";
import { HallLayoutCard } from "@/components/HallLayoutCard";
import { capacityLabel, sizeLabel } from "@/lib/hallOptions";
import { surfaceLabel } from "@/lib/dataLabels";
import { getSessionUser, subscribeAuth } from "@/lib/auth";
import { hapticImpact, hapticSelection, hapticSuccess } from "@/lib/haptics";

import { usePalette, useThemedStyles, type Palette } from "@/theme/palette";
import { formatNumber, useT, type MessageKey } from "@/lib/i18n";
import { displayDate, sportLabel } from "@/lib/dataLabels";
import { DateStrip } from "@/components/DateStrip";

const { width } = Dimensions.get("window");


const SLOT_STATUS_LABEL: Record<string, MessageKey> = {
  booked: "slot.booked",
  closed: "slot.closed",
  past: "slot.past",
};

const AMENITIES_LIST = [
  { key: "parking", label: "amenity.parkingShort" as MessageKey, icon: "car-outline", stems: ["парков", "паркинг"] },
  { key: "locker", label: "amenity.lockerShort" as MessageKey, icon: "shirt-outline", stems: ["раздевал", "шкафч"] },
  { key: "shower", label: "amenity.showerShort" as MessageKey, icon: "water-outline", stems: ["душ"] },
  { key: "wifi", label: "amenity.wifiShort" as MessageKey, icon: "wifi-outline", stems: ["wi-fi", "wifi", "вай-фай"] },
];

const REVIEWS_MOCK = [
  {
    id: 1,
    name: "Азамат К.",
    rating: 5,
    date: "review.yesterday" as MessageKey,
    text: "review.text1" as MessageKey,
  },
  {
    id: 2,
    name: "Данияр М.",
    rating: 5,
    date: "review.daysAgo3" as MessageKey,
    text: "review.text2" as MessageKey,
  },
  {
    id: 3,
    name: "Ерлан С.",
    rating: 4.8,
    date: "review.weekAgo" as MessageKey,
    text: "review.text3" as MessageKey,
  },
];

const HERO_HEIGHT = 270;

export default function HallDetailScreen() {
  const t = useT();
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isTablet } = useResponsive();

  const [hall, setHall] = useState<Hall | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [arenaFeatures, setArenaFeatures] = useState<string[]>([]);
  const [arenaVenueType, setArenaVenueType] = useState<"complex" | "single" | "outdoor">("complex");
  const [activeTab, setActiveTab] = useState<"about" | "schedule" | "reviews">("about");
  const [isFav, setIsFav] = useState(false);

  // Booking State
  const [selectedDate, setSelectedDate] = useState(() => isoDate(new Date()));
  const [duration, setDuration] = useState<number | null>(null);
  const [availability, setAvailability] = useState<HallAvailability | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<HallSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const sessionUser = getSessionUser();
  const [clientName, setClientName] = useState(sessionUser?.name || "");
  const [clientPhone, setClientPhone] = useState(sessionUser?.phone || "");

  useEffect(() => {
    return subscribeAuth(() => {
      const u = getSessionUser();
      if (u && u.role !== "guest") {
        setClientName((prev) => prev || u.name || u.full_name || "");
        setClientPhone((prev) => prev || u.phone || "");
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    (async () => {
      try {
        const [halls, arenas, favIds] = await Promise.all([
          getStoredHalls(),
          getStoredArenas(),
          getFavoriteHallIds().catch(() => [] as number[]),
        ]);
        if (!active) return;
        const match = halls.find((h) => String(h.id) === String(id)) ?? null;
        if (!match) {
          setHall(null);
          setNotFound(true);
          return;
        }
        setHall(match);
        setIsFav(favIds.includes(match.id));
        const hallArena = arenas.find((arena) => arena.id === match.arenaId);
        setArenaFeatures(hallArena?.features ?? []);
        setArenaVenueType(hallArena?.venueType ?? "complex");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const dayLabel = displayDate(selectedDate, t);
  const amenityText = [...(hall?.equipment ?? []), ...arenaFeatures].join(" ").toLowerCase();
  const visibleAmenities = AMENITIES_LIST.filter((item) =>
    item.stems.some((stem) => amenityText.includes(stem)),
  );

  // Real per-hall availability from the server: free / booked / closed / past.
  const loadSlots = async () => {
    if (!hall) return;
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const res = await getHallAvailability(hall.id, selectedDate, duration ?? undefined);
      setAvailability(res);
      if (duration === null) setDuration(res.durationMinutes);
      setSelectedSlot((prev) =>
        prev && res.slots.some((x) => x.start === prev.start && x.status === "free")
          ? res.slots.find((x) => x.start === prev.start) ?? null
          : null,
      );
    } catch (err) {
      setAvailability(null);
      setSlotsError(getErrorMessage(err, t("hall.slotsError")));
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall?.id, selectedDate, duration]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator color={c.primary} size="large" />
      </View>
    );
  }

  if (notFound || !hall) {
    return (
      <SafeAreaView style={styles.centerContainer} edges={["top"]}>
        <Ionicons name="alert-circle-outline" size={44} color={c.textMuted} />
        <Text style={[styles.hallTitle, { textAlign: "center", marginTop: spacing.md, paddingHorizontal: spacing.xl }]}>
          {t("hall.notFound")}
        </Text>
        <Pressable
          style={[styles.bookButton, { marginTop: spacing.lg }]}
          onPress={() => {
            hapticSelection();
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)");
          }}
        >
          <Text style={styles.bookButtonText}>{t("common.back")}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // Favorite handler
  const handleToggleFav = async () => {
    hapticImpact();
    const nextIds = await toggleFavoriteHallId(hall.id);
    setIsFav(nextIds.includes(hall.id));
  };

  // Share handler
  const handleShare = async () => {
    hapticSelection();
    try {
      await Share.share({
        title: hall.title,
        message: t("hall.shareMessage", { hall: hall.title, price: formatNumber(hall.pricePerHour), address: hall.arenaAddress }),
      });
    } catch {}
  };


  const handleConfirmBooking = async () => {
    if (!selectedSlot || !availability) return;
    const phoneDigits = clientPhone.replace(/\D/g, "");
    if (!clientName.trim()) {
      appAlert(t("account.nameRequiredTitle"), t("hall.nameRequired"));
      return;
    }
    if (phoneDigits.length < 10) {
      appAlert(t("hall.phoneRequiredTitle"), t("hall.phoneRequiredText"));
      return;
    }
    hapticSelection();
    setBookingLoading(true);
    try {
      const booking = await createHallBooking({
        hallId: hall.id,
        date: selectedDate,
        startTime: selectedSlot.start,
        durationMinutes: availability.durationMinutes,
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
      });
      hapticSuccess();
      setBookingModalOpen(false);
      setSelectedSlot(null);
      loadSlots();
      const pending = booking.status === "pending";
      appAlert(
        pending ? t("hall.requestSentTitle") : t("hall.bookedTitle"),
        t(pending ? "hall.requestSentText" : "hall.bookedText", {
          hall: hall.title,
          date: dayLabel,
          time: booking.timeSlot,
          price: formatNumber(booking.totalPrice),
          code: booking.id,
        }),
        pending
          ? [
              { text: t("common.ok") },
              { text: t("hall.openMyBookings"), onPress: () => router.push("/my-bookings") },
            ]
          : undefined,
      );
    } catch (err) {
      appAlert(t("hall.bookingFailed"), getErrorMessage(err));
      loadSlots();
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Hero Image Gallery (Screen 4) */}
        <View style={styles.heroWrap}>
          <PhotoGallery
            photos={hall.photos?.length ? hall.photos : hall.imageUrl ? [hall.imageUrl] : []}
            height={HERO_HEIGHT}
          />
        </View>

        {/* 2. Venue Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.hallTitle}>{hall.title}</Text>

          {/* Rating Row */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={15} color={c.primary} />
            <Text style={styles.ratingText}>
              {hall.rating.toFixed(1)}{" "}
              <Text style={styles.reviewCountText}>
                {t("hall.reviewsCount", { count: hall.reviewsCount })}
              </Text>
            </Text>
          </View>

          {/* Sport & Facility Attributes */}
          <View style={styles.tagsRow}>
            <View style={styles.attributeChip}>
              <Ionicons name="football-outline" size={13} color={c.primary} />
              <Text style={styles.attributeChipText}>{sportLabel(hall.sportType, t)}</Text>
            </View>

            <View style={styles.attributeChip}>
              <Ionicons name="people-outline" size={13} color={c.textSecondary} />
              <Text style={styles.attributeChipText}>
                {capacityLabel(hall.maxPeople ?? 0) || hall.capacity || t("hall.capacityUnknown")}
              </Text>
            </View>

            {sizeLabel(hall.lengthM ?? 0, hall.widthM ?? 0) ? (
              <View style={styles.attributeChip}>
                <Ionicons name="resize-outline" size={13} color={c.textSecondary} />
                <Text style={styles.attributeChipText}>
                  {sizeLabel(hall.lengthM ?? 0, hall.widthM ?? 0)}
                </Text>
              </View>
            ) : null}

            {hall.surfaceType ? (
              <View style={styles.attributeChip}>
                <Ionicons name="layers-outline" size={13} color={c.textSecondary} />
                <Text style={styles.attributeChipText}>{surfaceLabel(hall.surfaceType, t)}</Text>
              </View>
            ) : null}
          </View>

          {/* Location */}
          {hall.arenaAddress ? (
            <View style={styles.locationRow}>
              <View style={styles.addressLeft}>
                <Ionicons
                  name="location-outline"
                  size={15}
                  color={c.textSecondary}
                />
                <Text style={styles.addressText} numberOfLines={1}>
                  {hall.arenaAddress}
                </Text>
              </View>
            </View>
          ) : null}

          {/* 3. Segmented Tabs: [О зале] [Расписание] [Отзывы] */}
          <View style={styles.segmentedTabsWrap}>
            <Pressable
              testID="hall-tab-about"
              style={[
                styles.segmentTab,
                activeTab === "about" && styles.segmentTabActive,
              ]}
              onPress={() => {
                hapticSelection();
                setActiveTab("about");
              }}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === "about" && styles.segmentTabTextActive,
                ]}
              >
                {t("hall.tabAbout")}
              </Text>
            </Pressable>

            <Pressable
              testID="hall-tab-schedule"
              style={[
                styles.segmentTab,
                activeTab === "schedule" && styles.segmentTabActive,
              ]}
              onPress={() => {
                hapticSelection();
                setActiveTab("schedule");
              }}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === "schedule" && styles.segmentTabTextActive,
                ]}
              >
                {t("hall.tabSchedule")}
              </Text>
            </Pressable>

            <Pressable
              testID="hall-tab-reviews"
              style={[
                styles.segmentTab,
                activeTab === "reviews" && styles.segmentTabActive,
              ]}
              onPress={() => {
                hapticSelection();
                setActiveTab("reviews");
              }}
            >
              <Text
                style={[
                  styles.segmentTabText,
                  activeTab === "reviews" && styles.segmentTabTextActive,
                ]}
              >
                {t("hall.tabReviews")}
              </Text>
            </Pressable>
          </View>

          {/* 4. Tab Content */}
          {activeTab === "about" && (
            <View style={styles.tabContentSection}>
              {/* Description */}
              <Text style={styles.aboutDescription}>
                {hall.description ||
                  t("hall.descriptionFallback")}
              </Text>

              {/* Amenities Section (Screen 4) */}
              {visibleAmenities.length > 0 && (
                <>
                  <Text style={styles.amenitiesHeader}>{t("hall.amenities")}</Text>
                  <View style={styles.amenitiesGrid}>
                    {visibleAmenities.map((item) => (
                      <View
                        key={item.key}
                        style={[styles.amenityCard, isTablet && styles.amenityCardTablet]}
                      >
                        <Ionicons
                          name={item.icon as any}
                          size={24}
                          color={c.textSecondary}
                        />
                        <Text style={styles.amenityCardLabel}>{t(item.label)}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {/* Sport Complex link banner */}
              <Pressable
                style={styles.arenaBanner}
                onPress={() => {
                  hapticSelection();
                  router.push(`/arena/${hall.arenaId}`);
                }}
              >
                <View style={styles.arenaBannerIcon}>
                  <Ionicons name="business" size={20} color={c.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.arenaBannerTitle}>{hall.arenaTitle}</Text>
                  <Text style={styles.arenaBannerSub}>
                    {t(arenaVenueType === "single" ? "hall.singleVenueLink" : "hall.allHallsLink")}
                  </Text>
                </View>
              </Pressable>

              {/* Top-view court layout */}
              <HallLayoutCard hall={hall} />
            </View>
          )}

          {activeTab === "schedule" && (
            <View style={styles.tabContentSection}>
              {/* Day Selector: the whole booking window + month calendar */}
              <DateStrip value={selectedDate} onChange={setSelectedDate} />

              {/* Duration */}
              {availability && availability.slotDurations.length > 1 ? (
                <View style={styles.durationRow}>
                  {availability.slotDurations.map((m) => {
                    const active = (duration ?? availability.durationMinutes) === m;
                    return (
                      <Pressable
                        key={m}
                        style={[styles.durationChip, active && styles.durationChipActive]}
                        onPress={() => {
                          hapticSelection();
                          setDuration(m);
                        }}
                      >
                        <Text style={[styles.durationText, active && styles.durationTextActive]}>
                          {m % 60 === 0 ? t("duration.hours", { h: m / 60 }) : t("duration.hoursMinutes", { h: Math.floor(m / 60), m: m % 60 })}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {/* Slots: free ones are bright, unavailable ones dimmed */}
              {slotsLoading && !availability ? (
                <ActivityIndicator color={c.primary} style={{ marginVertical: spacing.xl }} />
              ) : slotsError ? (
                <View style={styles.closedCard}>
                  <Ionicons name="cloud-offline-outline" size={24} color={c.accent} />
                  <Text style={styles.closedText}>{slotsError}</Text>
                </View>
              ) : availability?.isClosed ? (
                <View style={styles.closedCard}>
                  <Ionicons name="time-outline" size={24} color={c.accent} />
                  <Text style={styles.closedText}>{t("hall.closedDay")}</Text>
                </View>
              ) : availability && availability.slots.length === 0 ? (
                <View style={styles.closedCard}>
                  <Ionicons name="time-outline" size={24} color={c.accent} />
                  <Text style={styles.closedText}>{t("hall.noSlots")}</Text>
                </View>
              ) : availability ? (
                <>
                  <Text style={styles.slotsHint}>
                    {t("hall.workingHours", { start: availability.startTime, end: availability.endTime })}
                  </Text>
                  <View style={styles.slotsGrid}>
                    {availability.slots.map((slot) => {
                      const free = slot.status === "free";
                      const active = selectedSlot?.start === slot.start;
                      return (
                        <Pressable
                          key={slot.start}
                          disabled={!free}
                          style={[
                            styles.slotChip,
                            !free && styles.slotChipDisabled,
                            active && styles.slotChipActive,
                          ]}
                          onPress={() => {
                            hapticSelection();
                            setSelectedSlot(slot);
                          }}
                        >
                          <Text
                            style={[
                              styles.slotChipText,
                              free && styles.slotChipTextFree,
                              active && styles.slotChipTextActive,
                            ]}
                          >
                            {slot.label}
                          </Text>
                          {!free ? (
                            <Text style={styles.slotStatusText}>{SLOT_STATUS_LABEL[slot.status] ? t(SLOT_STATUS_LABEL[slot.status]) : ""}</Text>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}
            </View>
          )}

          {activeTab === "reviews" && (
            <View style={styles.tabContentSection}>
              {hall.reviewsCount > 0 ? (
                REVIEWS_MOCK.map((rev) => (
                  <View key={rev.id} style={styles.reviewCard}>
                    <View style={styles.reviewTopRow}>
                      <Text style={styles.reviewerName}>{rev.name}</Text>
                      <View style={styles.reviewStars}>
                        <Ionicons name="star" size={13} color={c.primary} />
                        <Text style={styles.reviewScore}>{rev.rating}</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewDate}>{t(rev.date)}</Text>
                    <Text style={styles.reviewBody}>{t(rev.text)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.emptyReviewsCard}>
                  <Ionicons name="star-outline" size={28} color={c.textMuted} />
                  <Text style={styles.emptyReviewsTitle}>{t("hall.noReviewsTitle")}</Text>
                  <Text style={styles.emptyReviewsText}>{t("hall.noReviewsText")}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fixed Top Floating Buttons Bar */}
      <View style={[styles.floatingTopBar, { top: insets.top + 12 }]} pointerEvents="box-none">
        <Pressable
          testID="hall-back-btn"
          style={styles.circleBtn}
          onPress={() => {
            hapticSelection();
            router.back();
          }}
        >
          <Ionicons name="arrow-back" size={20} color={c.textPrimary} />
        </Pressable>

        <View style={styles.topRightBtns} pointerEvents="box-none">
          <Pressable style={styles.circleBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={19} color={c.textPrimary} />
          </Pressable>

          <Pressable style={styles.circleBtn} onPress={handleToggleFav}>
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={20}
              color={isFav ? c.accent : c.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      {/* 5. Sticky Bottom Action Bar (Screen 4) */}
      <View style={styles.stickyFooter}>
        <View style={[styles.footerInner, isTablet && { maxWidth: 720, alignSelf: "center" }]}>
        <View style={styles.footerPriceWrap}>
          <Text style={styles.footerPriceLabel}>{t("venueCard.from")}</Text>
          <Text style={styles.footerPriceValue}>
            {formatNumber(hall.pricePerHour)} ₸
          </Text>
          <Text style={styles.footerPriceSuffix}> {t("common.perHour")}</Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.bookButton,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => {
            hapticImpact();
            if (!selectedSlot) {
              setActiveTab("schedule");
              appAlert(t("hall.chooseTimeTitle"), t("hall.chooseTimeText"));
              return;
            }
            setBookingModalOpen(true);
          }}
        >
          <Text style={styles.bookButtonText}>
            {selectedSlot ? t("hall.bookAt", { time: selectedSlot.start }) : t("common.book")}
          </Text>
        </Pressable>
        </View>
      </View>

      {/* Booking Confirmation Sheet */}
      <Modal
        visible={bookingModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setBookingModalOpen(false)}
      >
        <KeyboardSheetView style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setBookingModalOpen(false)}
          />
          <View style={styles.bookingSheet}>
            <Pressable onPress={Keyboard.dismiss} accessible={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t("hall.confirmTitle")}</Text>
                <Pressable
                  onPress={() => setBookingModalOpen(false)}
                  hitSlop={10}
                >
                  <Ionicons name="close" size={22} color={c.textPrimary} />
                </Pressable>
              </View>
            </Pressable>

            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <Pressable onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.modalSummaryBox}>
                  <Text style={styles.summaryTitle}>{hall.title}</Text>
                  <Text style={styles.summarySub}>{hall.arenaTitle}</Text>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>{t("hall.gameDate")}</Text>
                    <Text style={styles.summaryValue}>{dayLabel}</Text>
                  </View>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>{t("hall.slotTime")}</Text>
                    <Text style={styles.summaryValue}>{selectedSlot?.label ?? ""}</Text>
                  </View>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>{t("hall.totalToPay")}</Text>
                    <Text style={styles.summaryTotal}>
                      {formatNumber((availability?.price ?? hall.pricePerHour))} ₸
                    </Text>
                  </View>
                </View>

                <Text style={styles.contactLabel}>{t("hall.name")}</Text>
                <TextInput
                  value={clientName}
                  onChangeText={setClientName}
                  placeholder={t("account.namePlaceholder")}
                  placeholderTextColor={c.textSecondary}
                  style={styles.contactInput}
                />
                <Text style={styles.contactLabel}>{t("account.phone")}</Text>
                <TextInput
                  value={clientPhone}
                  onChangeText={setClientPhone}
                  placeholder="+7 (7__) ___-__-__"
                  placeholderTextColor={c.textSecondary}
                  keyboardType="phone-pad"
                  style={styles.contactInput}
                />

                <Pressable
                  style={[
                    styles.confirmBookingBtn,
                    bookingLoading && { opacity: 0.5 },
                  ]}
                  onPress={handleConfirmBooking}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? (
                    <ActivityIndicator color={c.onPrimary} />
                  ) : (
                    <Text style={styles.confirmBookingBtnText}>
                      {t("hall.confirmBooking")}
                    </Text>
                  )}
                </Pressable>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardSheetView>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (c: Palette) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: c.background,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingBottom: 120,
  },
  heroWrap: {
    width: "100%",
    height: HERO_HEIGHT,
    position: "relative",
    backgroundColor: c.surfaceElevated,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  floatingTopBar: {
    position: "absolute",
    top: 12,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screenHorizontal,
  },
  topRightBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: c.glassBackground,
    borderWidth: 1,
    borderColor: c.glassBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  photoCountBadge: {
    position: "absolute",
    bottom: 14,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: c.glassBackground,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: c.glassBorder,
  },
  photoCountText: {
    fontSize: 11,
    color: c.textPrimary,
    fontWeight: "600",
  },
  infoSection: {
    padding: spacing.screenHorizontal,
  },
  hallTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: c.textPrimary,
    marginTop: 4,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  reviewCountText: {
    fontSize: 13,
    fontWeight: "400",
    color: c.textSecondary,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  attributeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: c.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.smallChip,
    borderWidth: 1,
    borderColor: c.border,
  },
  attributeChipText: {
    fontSize: 12,
    color: c.textPrimary,
    fontWeight: "600",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  addressLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
    marginRight: 10,
  },
  addressText: {
    fontSize: 13,
    color: c.textSecondary,
    flex: 1,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: "600",
    color: c.textSecondary,
  },
  segmentedTabsWrap: {
    flexDirection: "row",
    backgroundColor: c.surface,
    borderRadius: radii.button,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: c.border,
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 10,
  },
  segmentTabActive: {
    backgroundColor: "rgba(0, 201, 104, 0.15)",
    borderWidth: 1,
    borderColor: c.primary,
  },
  segmentTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: c.textSecondary,
  },
  segmentTabTextActive: {
    color: c.primary,
    fontWeight: "700",
  },
  tabContentSection: {
    gap: 16,
  },
  aboutDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: c.textSecondary,
  },
  amenitiesHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: c.textPrimary,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.card,
  },
  amenityCard: {
    width: "22%",
    minWidth: 74,
    aspectRatio: 1,
    backgroundColor: c.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  // iPad: не растягивать плитки на всю ширину колонки — держим компактный
  // фиксированный размер, плитки прижимаются влево в сетке с переносом.
  amenityCardTablet: {
    width: 108,
    minWidth: 108,
  },
  amenityCardLabel: {
    fontSize: 11,
    color: c.textSecondary,
    fontWeight: "500",
  },
  arenaBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: c.surface,
    padding: 14,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: c.border,
    marginTop: 6,
  },
  arenaBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0, 201, 104, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  arenaBannerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  arenaBannerSub: {
    fontSize: 12,
    color: c.primary,
    marginTop: 2,
  },
  closedCard: {
    padding: 20,
    borderRadius: radii.card,
    backgroundColor: "rgba(240, 68, 82, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(240, 68, 82, 0.3)",
    alignItems: "center",
    gap: 8,
  },
  closedText: {
    color: c.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  slotChip: {
    width: "31%",
    minHeight: 46,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: radii.smallChip,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },
  slotChipDisabled: {
    opacity: 0.35,
  },
  slotChipTextFree: {
    color: c.textPrimary,
  },
  slotStatusText: {
    fontSize: 10,
    color: c.textSecondary,
    marginTop: 2,
  },
  slotsHint: {
    ...typography.caption,
    color: c.textSecondary,
    marginBottom: spacing.sm,
  },
  durationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  durationChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.smallChip,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  durationChipActive: {
    borderColor: c.primary,
    backgroundColor: c.surfaceElevated,
  },
  durationText: {
    ...typography.caption,
    fontWeight: "600",
    color: c.textSecondary,
  },
  durationTextActive: {
    color: c.primary,
  },
  contactLabel: {
    ...typography.caption,
    fontWeight: "600",
    color: c.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  contactInput: {
    height: 48,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    paddingHorizontal: spacing.lg,
    color: c.textPrimary,
    fontSize: 15,
  },
  slotChipActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  slotChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: c.textSecondary,
  },
  slotChipTextActive: {
    color: c.onPrimary,
    fontWeight: "800",
  },
  reviewCard: {
    backgroundColor: c.surface,
    padding: 14,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: c.border,
    marginBottom: 10,
  },
  reviewTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
  },
  reviewStars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  reviewScore: {
    fontSize: 13,
    fontWeight: "700",
    color: c.primary,
  },
  reviewDate: {
    fontSize: 11,
    color: c.textSecondary,
    marginTop: 2,
    marginBottom: 6,
  },
  reviewBody: {
    fontSize: 13,
    lineHeight: 18,
    color: c.textSecondary,
  },
  emptyReviewsCard: {
    backgroundColor: c.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: c.border,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.xs,
  },
  emptyReviewsTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: c.textPrimary,
    marginTop: spacing.xs,
  },
  emptyReviewsText: {
    fontSize: 13,
    color: c.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
  stickyFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: 14,
    paddingBottom: 28,
  },
  footerInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  footerPriceWrap: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  footerPriceLabel: {
    fontSize: 13,
    color: c.textSecondary,
  },
  footerPriceValue: {
    fontSize: 18,
    fontWeight: "800",
    color: c.textPrimary,
  },
  footerPriceSuffix: {
    fontSize: 13,
    color: c.textSecondary,
  },
  bookButton: {
    backgroundColor: c.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: radii.button,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: c.onPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    flex: 1,
  },
  bookingSheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: radii.modal,
    borderTopRightRadius: radii.modal,
    padding: spacing.screenHorizontal,
    borderTopWidth: 1,
    borderColor: c.border,
    paddingBottom: 32,
    maxHeight: "90%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    ...typography.sectionTitle,
    color: c.textPrimary,
  },
  modalSummaryBox: {
    backgroundColor: c.surfaceElevated,
    borderRadius: radii.card,
    padding: 16,
    borderWidth: 1,
    borderColor: c.border,
    marginBottom: 20,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: c.textPrimary,
  },
  summarySub: {
    fontSize: 12,
    color: c.textSecondary,
    marginBottom: 6,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 13,
    color: c.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "600",
    color: c.textPrimary,
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: "800",
    color: c.primary,
  },
  confirmBookingBtn: {
    backgroundColor: c.primary,
    borderRadius: radii.button,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmBookingBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: c.onPrimary,
  },
});
