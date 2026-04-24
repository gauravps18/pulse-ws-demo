import { create } from 'zustand';
import type { Message } from '../types/message.types';

interface MessageState {
  messages: Message[];
  addPending: (msg: Message) => void;
  markDelivered: (tempId: string, serverId: string) => void;
  markFailed: (tempId: string) => void;
  clear: () => void;
}

export const useMessageStore = create<MessageState>((set) => ({
  messages: [],
  addPending: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),
  markDelivered: (tempId, serverId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.tempId === tempId ? { ...m, id: serverId, status: 'delivered' as const } : m,
      ),
    })),
  markFailed: (tempId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.tempId === tempId ? { ...m, status: 'failed' as const } : m,
      ),
    })),
  clear: () => set({ messages: [] }),
}));
