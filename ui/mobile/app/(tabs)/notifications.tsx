import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "@/lib/responsive";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  AppNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications";
import {
  ChatDialog,
  getStoredDialogs,
  subscribeToChats,
} from "@/lib/chatData";
import { hasRealSession } from "@/lib/auth";
import { subscribeRealtimeEvents } from "@/lib/realtime";
import { hapticImpact, hapticSelection } from "@/lib/haptics";

import { usePalette, useThemedStyles, type Palette } from "@/theme/palette";
import { useT, type MessageKey } from "@/lib/i18n";
import { chatTimeLabel, dayMonth, timeHM } from "@/lib/dataLabels";

type TabType = "chats" | "notifications";

export default function NotificationsScreen() {
  const t = useT();
  const c = usePalette();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { isTablet } = useResponsive();
  const listTabletStyle = isTablet
    ? { maxWidth: 760, alignSelf: "center" as const, width: "100%" as const }
    : null;
  const [activeTab, setActiveTab] = useState<TabType>("chats");
  const [dialogs, setDialogs] = useState<ChatDialog[]>([]);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [storedDialogs, res] = await Promise.all([
        getStoredDialogs(),
        hasRealSession()
          ? listNotifications(50, 0).catch(() => ({ items: [] as AppNotification[] }))
          : Promise.resolve({ items: [] as AppNotification[] }),
      ]);
      setDialogs(storedDialogs);
      setItems(res.items ?? []);
    } catch {
      setItems([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribeChats = subscribeToChats(() => {
      loadData();
    });
    const unsubscribeRealtime = subscribeRealtimeEvents((ev) => {
      if (ev.type === "notification.new") {
        loadData();
      }
    });
    return () => {
      unsubscribeChats();
      unsubscribeRealtime();
    };
  }, [loadData]);

  const handleMarkAll = async () => {
    hapticImpact();
    await markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleNotificationTap = async (n: AppNotification) => {
    hapticSelection();
    if (!n.is_read) {
      await markNotificationRead(n.id);
      setItems((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))
      );
    }
    if (n.type === "booking_request") router.push("/business/bookings?mode=requests");
    else if (n.type === "business_reminder") router.push("/business/reminders" as any);
    else if (n.type.startsWith("booking_") || n.type === "upcoming_game") {
      router.push("/my-bookings");
    }
  };

  const handleOpenChat = (d: ChatDialog) => {
    hapticSelection();
    router.push({
      pathname: "/chat/[id]",
      params: {
        id: d.id,
        name: d.arenaTitle,
        avatar: d.arenaAvatar,
        phone: d.clientPhone || "",
      },
    });
  };

  const totalUnreadChats = dialogs.reduce(
    (sum, d) => sum + (d.unreadCount || 0),
    0
  );
  const totalUnreadNotifs = items.filter((i) => !i.is_read).length;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: c.background }]}
      edges={["top"]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.tabsRow}>
          <Pressable
            style={[styles.tabBtn, activeTab === "chats" && styles.tabBtnActive]}
            onPress={() => {
              hapticSelection();
              setActiveTab("chats");
            }}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === "chats" && styles.tabBtnTextActive,
              ]}
            >
              {t("chats.messages")}
            </Text>
            {totalUnreadChats > 0 && (
              <View style={styles.tabBadgeCount}>
                <Text style={styles.tabBadgeCountText}>{totalUnreadChats}</Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.tabBtn,
              activeTab === "notifications" && styles.tabBtnActive,
            ]}
            onPress={() => {
              hapticSelection();
              setActiveTab("notifications");
            }}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === "notifications" && styles.tabBtnTextActive,
              ]}
            >
              {t("chats.notifications")}
            </Text>
            {totalUnreadNotifs > 0 && <View style={styles.tabBadgeDot} />}
          </Pressable>
        </View>

        {activeTab === "notifications" && totalUnreadNotifs > 0 && (
          <Pressable onPress={handleMarkAll} hitSlop={10}>
            <Text style={styles.readAllText}>{t("chats.markRead")}</Text>
          </Pressable>
        )}
      </View>

      {/* CHATS LIST */}
      {activeTab === "chats" ? (
        <FlatList
          data={dialogs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, listTabletStyle]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadData();
              }}
              tintColor={c.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="chatbubbles-outline" size={48} color={c.border} />
              <Text style={styles.emptyTitle}>{t("chats.empty")}</Text>
              <Text style={styles.emptySub}>
                {t("chats.emptyText")}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.chatCard}
              onPress={() => handleOpenChat(item)}
            >
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: item.arenaAvatar }}
                  style={styles.avatar}
                />
                {item.online && <View style={styles.onlineDot} />}
              </View>

              <View style={styles.chatBody}>
                <View style={styles.chatTitleRow}>
                  <Text style={styles.chatName} numberOfLines={1}>
                    {item.arenaTitle}
                  </Text>
                  <Text style={styles.chatTime}>{chatTimeLabel(item.lastMessageTime, t)}</Text>
                </View>
                <View style={styles.chatMsgRow}>
                  <Text style={styles.chatMessage} numberOfLines={1}>
                    {item.lastMessage}
                  </Text>
                  {item.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{item.unreadCount}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          )}
        />
      ) : (
        /* NOTIFICATIONS LIST */
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={[styles.list, listTabletStyle]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadData();
              }}
              tintColor={c.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons
                name="notifications-outline"
                size={48}
                color={c.border}
              />
              <Text style={styles.emptyTitle}>{t("chats.noNotifications")}</Text>
              <Text style={styles.emptySub}>
                {t("chats.noNotificationsText")}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.notifCard,
                !item.is_read && styles.notifCardUnread,
              ]}
              onPress={() => handleNotificationTap(item)}
            >
              <View style={styles.notifIconWrap}>
                <Ionicons
                  name={notificationIcon(item.type).icon}
                  size={20}
                  color={notificationIcon(item.type).color(c)}
                />
              </View>

              <View style={styles.notifBody}>
                <Text style={styles.notifTitle}>
                  {BOOKING_TITLE_KEYS[item.type] ? t(BOOKING_TITLE_KEYS[item.type]) : item.title}
                </Text>
                <Text style={styles.notifText}>{item.body}</Text>
                <Text style={styles.notifDate}>
                  {`${dayMonth(new Date(item.created_at), t)}, ${timeHM(new Date(item.created_at))}`}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

// Booking notifications come from the server with a Russian title; show it
// in the selected language by type (the body carries the details).
const BOOKING_TITLE_KEYS: Record<string, MessageKey> = {
  booking_request: "notif.bookingRequest",
  booking_confirmed: "notif.bookingConfirmed",
  booking_rejected: "notif.bookingRejected",
  booking_rescheduled: "notif.bookingRescheduled",
  booking_cancelled: "notif.bookingCancelled",
};

function notificationIcon(type: string): { icon: keyof typeof Ionicons.glyphMap; color: (c: Palette) => string } {
  switch (type) {
    case "booking_request":
      return { icon: "mail-unread", color: (c) => c.warning };
    case "booking_confirmed":
      return { icon: "checkmark-circle", color: (c) => c.primary };
    case "booking_rejected":
    case "booking_cancelled":
      return { icon: "close-circle", color: (c) => c.error };
    case "booking_rescheduled":
      return { icon: "swap-horizontal", color: (c) => c.warning };
    case "promo":
      return { icon: "flash", color: (c) => c.warning };
    default:
      return { icon: "trophy", color: (c) => c.primary };
  }
}

const createStyles = (c: Palette) =>
  StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: c.hairline,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 8,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.subtle,
  },
  tabBtnActive: {
    backgroundColor: c.primarySoft,
    borderColor: c.primary,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: c.textSecondary,
  },
  tabBtnTextActive: {
    color: c.primary,
    fontWeight: "700",
  },
  tabBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: c.primary,
    marginLeft: 6,
  },
  tabBadgeCount: {
    backgroundColor: c.primary,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginLeft: 6,
  },
  tabBadgeCountText: {
    fontSize: 10,
    fontWeight: "800",
    color: c.onPrimary,
  },
  readAllText: {
    fontSize: 12,
    color: c.primary,
    fontWeight: "600",
  },
  list: {
    padding: 16,
    paddingBottom: 110,
    gap: 10,
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.hairline,
    gap: 12,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: c.surfaceElevated,
  },
  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: c.primary,
    borderWidth: 2,
    borderColor: c.surface,
  },
  chatBody: {
    flex: 1,
  },
  chatTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  chatName: {
    fontSize: 15,
    fontWeight: "700",
    color: c.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  chatTime: {
    fontSize: 11,
    color: c.textMuted,
  },
  chatMsgRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chatMessage: {
    fontSize: 13,
    color: c.textSecondary,
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: c.primary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: "800",
    color: c.onPrimary,
  },
  notifCard: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.hairline,
    gap: 12,
  },
  notifCardUnread: {
    borderColor: c.primary,
    backgroundColor: c.primarySoft,
  },
  notifIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.background,
    alignItems: "center",
    justifyContent: "center",
  },
  notifBody: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: c.textPrimary,
    marginBottom: 4,
  },
  notifText: {
    fontSize: 12,
    color: c.textSecondary,
    lineHeight: 18,
  },
  notifDate: {
    fontSize: 10,
    color: c.textMuted,
    marginTop: 6,
  },
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: c.textPrimary,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 12,
    color: c.textMuted,
    marginTop: 4,
    textAlign: "center",
    maxWidth: 240,
  },
});
