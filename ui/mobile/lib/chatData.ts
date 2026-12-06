import AsyncStorage from "@react-native-async-storage/async-storage";

export type SenderRole = "client" | "business" | "bot";

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderRole: SenderRole;
  senderName: string;
  text: string;
  createdAt: string;
  isRead: boolean;
  bookingRef?: {
    arenaTitle: string;
    hallTitle: string;
    date: string;
    timeSlot: string;
    totalPrice: number;
    status: "confirmed" | "pending" | "cancelled";
  };
}

export interface ChatDialog {
  id: string;
  arenaId: number;
  arenaTitle: string;
  arenaAvatar: string;
  clientName: string;
  clientPhone: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  online: boolean;
  botMode: "always" | "after_hours" | "delayed" | "off";
}

const CHAT_DIALOGS_KEY = "alango_chat_dialogs_v2";
const CHAT_MESSAGES_KEY_PREFIX = "alango_chat_msgs_v2_";

// Listeners
type ChatListener = () => void;
const listeners = new Set<ChatListener>();

export function subscribeToChats(fn: ChatListener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function notifySubscribers() {
  listeners.forEach((fn) => fn());
}

export async function getStoredDialogs(): Promise<ChatDialog[]> {
  try {
    const raw = await AsyncStorage.getItem(CHAT_DIALOGS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function getStoredMessages(chatId: string): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(`${CHAT_MESSAGES_KEY_PREFIX}${chatId}`);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function sendChatMessage(
  chatId: string,
  text: string,
  senderRole: SenderRole = "client",
  senderName: string = "Вы",
  bookingRef?: ChatMessage["bookingRef"],
  dialogMeta?: { arenaTitle?: string; arenaAvatar?: string; phone?: string }
): Promise<ChatMessage> {
  const messages = await getStoredMessages(chatId);
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  const newMsg: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    chatId,
    senderId: senderRole === "client" ? "client-1" : `sender-${senderRole}`,
    senderRole,
    senderName,
    text,
    createdAt: now.toISOString(),
    isRead: senderRole === "client",
    bookingRef,
  };

  const updatedMessages = [...messages, newMsg];
  await AsyncStorage.setItem(
    `${CHAT_MESSAGES_KEY_PREFIX}${chatId}`,
    JSON.stringify(updatedMessages)
  );

  // Update or create dialog entry so real chats appear in the Chats tab
  const dialogs = await getStoredDialogs();
  const dIdx = dialogs.findIndex((d) => d.id === chatId);
  if (dIdx >= 0) {
    dialogs[dIdx] = {
      ...dialogs[dIdx],
      arenaTitle: dialogMeta?.arenaTitle || dialogs[dIdx].arenaTitle,
      arenaAvatar: dialogMeta?.arenaAvatar || dialogs[dIdx].arenaAvatar,
      clientPhone: dialogMeta?.phone || dialogs[dIdx].clientPhone,
      lastMessage: text,
      lastMessageTime: timeStr,
      unreadCount: senderRole === "client" ? dialogs[dIdx].unreadCount : 0,
    };
    await AsyncStorage.setItem(CHAT_DIALOGS_KEY, JSON.stringify(dialogs));
  } else if (dialogMeta?.arenaTitle) {
    const created: ChatDialog = {
      id: chatId,
      arenaId: Number(chatId) || 0,
      arenaTitle: dialogMeta.arenaTitle,
      arenaAvatar: dialogMeta.arenaAvatar || "",
      clientName: senderName,
      clientPhone: dialogMeta.phone || "",
      lastMessage: text,
      lastMessageTime: timeStr,
      unreadCount: 0,
      online: true,
      botMode: "always",
    };
    await AsyncStorage.setItem(CHAT_DIALOGS_KEY, JSON.stringify([created, ...dialogs]));
  }

  notifySubscribers();
  return newMsg;
}

export async function markChatAsRead(chatId: string): Promise<void> {
  const dialogs = await getStoredDialogs();
  const dIdx = dialogs.findIndex((d) => d.id === chatId);
  if (dIdx >= 0 && dialogs[dIdx].unreadCount > 0) {
    dialogs[dIdx] = { ...dialogs[dIdx], unreadCount: 0 };
    await AsyncStorage.setItem(CHAT_DIALOGS_KEY, JSON.stringify(dialogs));
  }

  const messages = await getStoredMessages(chatId);
  let changed = false;
  const updated = messages.map((m) => {
    if (!m.isRead) {
      changed = true;
      return { ...m, isRead: true };
    }
    return m;
  });

  if (changed) {
    await AsyncStorage.setItem(
      `${CHAT_MESSAGES_KEY_PREFIX}${chatId}`,
      JSON.stringify(updated)
    );
  }

  notifySubscribers();
}

export async function updateArenaBotMode(
  chatId: string,
  botMode: ChatDialog["botMode"]
): Promise<void> {
  const dialogs = await getStoredDialogs();
  const dIdx = dialogs.findIndex((d) => d.id === chatId);
  if (dIdx >= 0) {
    dialogs[dIdx] = { ...dialogs[dIdx], botMode };
    await AsyncStorage.setItem(CHAT_DIALOGS_KEY, JSON.stringify(dialogs));
    notifySubscribers();
  }
}

