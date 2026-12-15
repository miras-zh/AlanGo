import { useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Platform,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardSheetView } from "@/components/KeyboardSheetView";
import { Ionicons } from "@expo/vector-icons";
import { Booking } from "@/lib/sportRentData";
import { hapticSelection, hapticImpact } from "@/lib/haptics";

import { usePalette, useThemedStyles, type Palette } from "@/theme/palette";
import { displayDate } from "@/lib/dataLabels";
import { useT, type MessageKey } from "@/lib/i18n";

interface RejectBookingModalProps {
  visible: boolean;
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  useModal?: boolean;
}

// The chosen reason is sent in the owner's current language.
const REASONS: MessageKey[] = [
  "reject.maintenance",
  "reject.regularTeam",
  "reject.noPhone",
  "reject.outage",
  "reject.other",
];

export function RejectBookingModal({
  visible,
  booking,
  onClose,
  onConfirm,
  useModal = true,
}: RejectBookingModalProps) {
  const c = usePalette();
  const t = useT();
  const styles = useThemedStyles(createStyles);
  const [selectedReason, setSelectedReason] = useState(REASONS[0]);
  const [customComment, setCustomComment] = useState("");

  const handleConfirm = () => {
    hapticImpact();
    const finalReason =
      selectedReason === "reject.other" && customComment.trim()
        ? customComment.trim()
        : t(selectedReason);
    onConfirm(finalReason);
    onClose();
  };

  if (!booking || (!useModal && !visible)) return null;

  const content = (
    <KeyboardSheetView style={styles.overlay}>
      <Pressable style={{ flex: 1 }} onPress={onClose} accessible={false} />
      <SafeAreaView style={styles.sheetContainer}>
        <Pressable onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="close-circle" size={22} color={c.error} />
              <Text style={styles.headerTitle}>{t("reject.title")}</Text>
            </View>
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

          <ScrollView
            style={{ flexShrink: 1 }}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
          <View style={styles.body}>
            {/* Booking summary box */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryHall}>{booking.hallTitle}</Text>
              <Text style={styles.summaryDetails}>
                {booking.clientName} · {displayDate(booking.date, t)}, {booking.timeSlot}
              </Text>
            </View>

            <Text style={styles.sectionLabel}>{t("reject.chooseReason")}</Text>
            <View style={styles.reasonsList}>
              {REASONS.map((r) => {
                const active = selectedReason === r;
                return (
                  <Pressable
                    key={r}
                    style={[styles.reasonRow, active && styles.reasonRowActive]}
                    onPress={() => {
                      hapticSelection();
                      setSelectedReason(r);
                    }}
                  >
                    <Ionicons
                      name={active ? "radio-button-on" : "radio-button-off"}
                      size={18}
                      color={active ? c.error : c.textMuted}
                    />
                    <Text style={[styles.reasonText, active && styles.reasonTextActive]}>
                      {t(r)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedReason === "reject.other" && (
              <TextInput
                style={styles.customInput}
                value={customComment}
                onChangeText={setCustomComment}
                placeholder={t("reject.commentPlaceholder")}
                placeholderTextColor={c.textMuted}
                multiline
              />
            )}
          </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.rejectBtn} onPress={handleConfirm}>
              <Ionicons name="close" size={18} color={c.textPrimary} />
              <Text style={styles.rejectBtnText}>{t("reject.submit")}</Text>
            </Pressable>
          </View>
        </Pressable>
      </SafeAreaView>
    </KeyboardSheetView>
  );

  if (!useModal) {
    return <View style={StyleSheet.absoluteFill}>{content}</View>;
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      {content}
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
    maxHeight: "85%",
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
    fontSize: 18,
    fontWeight: "700",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: c.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: c.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: c.surfaceElevated,
  },
  summaryHall: {
    color: c.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  summaryDetails: {
    color: c.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  sectionLabel: {
    color: c.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  reasonsList: {
    gap: 8,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  reasonRowActive: {
    borderColor: "rgba(239, 68, 68, 0.4)",
    backgroundColor: "rgba(239, 68, 68, 0.06)",
  },
  reasonText: {
    color: c.textSecondary,
    fontSize: 13,
  },
  reasonTextActive: {
    color: c.textPrimary,
    fontWeight: "600",
  },
  customInput: {
    backgroundColor: c.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.surfaceElevated,
    padding: 12,
    color: c.textPrimary,
    fontSize: 13,
    minHeight: 60,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 14 : 20,
    borderTopWidth: 1,
    borderTopColor: c.surfaceElevated,
  },
  rejectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: c.error,
    paddingVertical: 14,
    borderRadius: 14,
  },
  rejectBtnText: {
    color: c.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
});

