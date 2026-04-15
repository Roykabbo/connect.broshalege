import { create } from "zustand";

interface MessageState {
  activeConversationId: string | null;
  typingUsers: Record<string, boolean>; // keyed by `${conversationId}:${userId}`
  unreadCount: number;
  setActiveConversation: (id: string | null) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  setUnreadCount: (count: number) => void;
  decrementUnread: (amount?: number) => void;
  incrementUnread: () => void;
}

export const useMessageStore = create<MessageState>()((set) => ({
  activeConversationId: null,
  typingUsers: {},
  unreadCount: 0,
  setActiveConversation: (id) => set({ activeConversationId: id }),
  setTyping: (conversationId, userId, isTyping) =>
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [`${conversationId}:${userId}`]: isTyping,
      },
    })),
  setUnreadCount: (count) => set({ unreadCount: count }),
  decrementUnread: (amount = 1) =>
    set((state) => ({ unreadCount: Math.max(0, state.unreadCount - amount) })),
  incrementUnread: () =>
    set((state) => ({ unreadCount: state.unreadCount + 1 })),
}));
