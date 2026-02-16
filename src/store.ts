import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { User, Message, Chat, Settings, Gift, Screen, StickerPack, Sticker } from './types';
import { pickRandomGift } from './gifts';

const STORAGE_PREFIX = 'piexa_';
const TEST_BOT_ID = 'test-bot-001';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(STORAGE_PREFIX + key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function saveToStorage(key: string, data: unknown) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
  } catch { /* storage full */ }
}

function createTestBot(): User {
  return {
    id: TEST_BOT_ID,
    nickname: 'TEST',
    username: 'test',
    bio: 'I am a test bot. Send me a message!',
    avatar: null,
    banner: null,
    bannerVideo: null,
    bannerEffect: 'gradient',
    profileMusic: null,
    profileMusicName: null,
    online: true,
    lastSeen: Date.now(),
    gifts: [],
    displayGifts: [],
    stickerPacks: [],
    isBot: true,
    createdAt: Date.now(),
  };
}

interface AppStore {
  screen: Screen;
  currentUserId: string | null;
  users: Record<string, User>;
  chats: Record<string, Chat>;
  messages: Record<string, Message[]>;
  blockedUsers: string[];
  settings: Settings;
  activeChatId: string | null;
  showSettings: boolean;
  showProfile: boolean;
  showGiftPanel: boolean;
  showUserProfile: string | null;
  searchQuery: string;
  typingUsers: Record<string, boolean>;

  register: (nickname: string, username: string) => string | null;
  isUsernameTaken: (username: string, excludeId?: string) => boolean;
  updateProfile: (updates: Partial<User>) => void;
  updateSettings: (updates: Partial<Settings>) => void;
  setScreen: (s: Screen) => void;
  setActiveChat: (id: string | null) => void;
  setShowSettings: (v: boolean) => void;
  setShowProfile: (v: boolean) => void;
  setShowGiftPanel: (v: boolean) => void;
  setShowUserProfile: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  sendMessage: (chatId: string, text: string, image?: string | null, sticker?: string | null) => void;
  startChat: (userId: string) => string;
  deleteChat: (chatId: string) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  isBlocked: (userId: string) => boolean;
  sendGift: (toUserId: string) => Gift;
  toggleDisplayGift: (giftId: string) => void;
  addStickerPack: (name: string) => StickerPack;
  addStickerToPack: (packId: string, sticker: Omit<Sticker, 'id'>) => void;
  deleteStickerPack: (packId: string) => void;
  markAsRead: (chatId: string) => void;
  searchUsers: (query: string) => User[];
  getChatPartner: (chatId: string) => User | null;
  getUnreadCount: (chatId: string) => number;
  logout: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  myMessageColor: '#8B5CF6',
  myMessageColor2: '#6366F1',
  theirMessageColor: '#1e1e2e',
  theirMessageColor2: '#2a2a3e',
  themeColor: '#8B5CF6',
  font: 'Inter',
  gradientMessages: true,
  chatBackground: 'default',
  customBgImage: null,
  particleColor: '#8B5CF6',
  language: 'English',
};

// Ensure test bot exists in users
function ensureTestBot(users: Record<string, User>): Record<string, User> {
  if (!users[TEST_BOT_ID]) {
    return { ...users, [TEST_BOT_ID]: createTestBot() };
  }
  return users;
}

export const useStore = create<AppStore>((set, get) => {
  const loadedUsers = loadFromStorage<Record<string, User>>('users', {});
  const initialUsers = ensureTestBot(loadedUsers);

  return {
    screen: loadFromStorage<Screen>('screen', 'register'),
    currentUserId: loadFromStorage<string | null>('currentUserId', null),
    users: initialUsers,
    chats: loadFromStorage<Record<string, Chat>>('chats', {}),
    messages: loadFromStorage<Record<string, Message[]>>('messages', {}),
    blockedUsers: loadFromStorage<string[]>('blockedUsers', []),
    settings: { ...DEFAULT_SETTINGS, ...loadFromStorage<Partial<Settings>>('settings', {}) },
    activeChatId: null,
    showSettings: false,
    showProfile: false,
    showGiftPanel: false,
    showUserProfile: null,
    searchQuery: '',
    typingUsers: {},

    register: (nickname, username) => {
      const state = get();
      const lowerUsername = username.toLowerCase();
      if (nickname.length < 4) return 'Nickname must be at least 4 characters';
      if (username.length < 4) return 'Username must be at least 4 characters';
      if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Username: letters, numbers, underscores only';
      if (state.isUsernameTaken(lowerUsername)) return 'Username is already taken';

      const id = uuidv4();
      const user: User = {
        id, nickname, username: lowerUsername, bio: '',
        avatar: null, banner: null, bannerVideo: null, bannerEffect: 'gradient',
        profileMusic: null, profileMusicName: null,
        online: true, lastSeen: Date.now(), gifts: [], displayGifts: [],
        stickerPacks: [], createdAt: Date.now(),
      };

      const newUsers = ensureTestBot({ ...state.users, [id]: user });
      set({ currentUserId: id, users: newUsers, screen: 'main' });
      saveToStorage('currentUserId', id);
      saveToStorage('users', newUsers);
      saveToStorage('screen', 'main');
      return null;
    },

    isUsernameTaken: (username, excludeId) => {
      const users = get().users;
      return Object.values(users).some(u => u.username === username.toLowerCase() && u.id !== excludeId);
    },

    updateProfile: (updates) => {
      const state = get();
      if (!state.currentUserId) return;
      if (updates.username && state.isUsernameTaken(updates.username, state.currentUserId)) return;
      const user = state.users[state.currentUserId];
      if (!user) return;
      const newUsers = { ...state.users, [state.currentUserId]: { ...user, ...updates } };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
    },

    updateSettings: (updates) => {
      const newSettings = { ...get().settings, ...updates };
      set({ settings: newSettings });
      saveToStorage('settings', newSettings);
    },

    setScreen: (screen) => { set({ screen }); saveToStorage('screen', screen); },
    setActiveChat: (id) => { set({ activeChatId: id }); if (id) get().markAsRead(id); },
    setShowSettings: (v) => set({ showSettings: v }),
    setShowProfile: (v) => set({ showProfile: v }),
    setShowGiftPanel: (v) => set({ showGiftPanel: v }),
    setShowUserProfile: (id) => set({ showUserProfile: id }),
    setSearchQuery: (q) => set({ searchQuery: q }),

    sendMessage: (chatId, text, image, sticker) => {
      const state = get();
      if (!state.currentUserId || (!text.trim() && !image && !sticker)) return;
      const msg: Message = {
        id: uuidv4(), chatId, senderId: state.currentUserId,
        text: text.trim(), image: image || null, sticker: sticker || null,
        timestamp: Date.now(), read: false,
      };
      const chatMsgs = [...(state.messages[chatId] || []), msg];
      const newMessages = { ...state.messages, [chatId]: chatMsgs };
      const chat = state.chats[chatId];
      if (!chat) return;
      const newChats = { ...state.chats, [chatId]: { ...chat, lastMessage: msg } };
      set({ messages: newMessages, chats: newChats });
      saveToStorage('messages', newMessages);
      saveToStorage('chats', newChats);

      // Bot auto-reply
      const partnerId = chat.participants.find(p => p !== state.currentUserId);
      if (partnerId === TEST_BOT_ID) {
        // Show typing
        set({ typingUsers: { ...get().typingUsers, [TEST_BOT_ID]: true } });
        setTimeout(() => {
          const replies = [
            'Hello! 👋', 'How are you?', 'Nice to meet you!', 'That\'s interesting!',
            'Tell me more!', '😊', 'Got it!', 'Thanks!', 'Cool! 🎉', 'I see!',
            'Sure thing!', 'Absolutely! ✨', 'Great point!', 'Haha 😄', 'Noted!',
          ];
          const reply = replies[Math.floor(Math.random() * replies.length)];
          const botMsg: Message = {
            id: uuidv4(), chatId, senderId: TEST_BOT_ID,
            text: reply, image: null, sticker: null,
            timestamp: Date.now(), read: false,
          };
          const updatedMsgs = [...(get().messages[chatId] || []), botMsg];
          const updatedMessages = { ...get().messages, [chatId]: updatedMsgs };
          const updatedChats = { ...get().chats, [chatId]: { ...get().chats[chatId], lastMessage: botMsg } };
          set({
            messages: updatedMessages,
            chats: updatedChats,
            typingUsers: { ...get().typingUsers, [TEST_BOT_ID]: false },
          });
          saveToStorage('messages', updatedMessages);
          saveToStorage('chats', updatedChats);
        }, 1000 + Math.random() * 1500);
      }
    },

    startChat: (userId) => {
      const state = get();
      if (!state.currentUserId) return '';
      const existing = Object.values(state.chats).find(c =>
        c.participants.includes(state.currentUserId!) && c.participants.includes(userId)
      );
      if (existing) return existing.id;
      const id = uuidv4();
      const chat: Chat = { id, participants: [state.currentUserId, userId], lastMessage: null, createdAt: Date.now() };
      const newChats = { ...state.chats, [id]: chat };
      set({ chats: newChats });
      saveToStorage('chats', newChats);
      return id;
    },

    deleteChat: (chatId) => {
      const state = get();
      const newChats = { ...state.chats };
      delete newChats[chatId];
      const newMessages = { ...state.messages };
      delete newMessages[chatId];
      set({ chats: newChats, messages: newMessages, activeChatId: state.activeChatId === chatId ? null : state.activeChatId });
      saveToStorage('chats', newChats);
      saveToStorage('messages', newMessages);
    },

    blockUser: (userId) => {
      const blocked = [...new Set([...get().blockedUsers, userId])];
      set({ blockedUsers: blocked });
      saveToStorage('blockedUsers', blocked);
    },

    unblockUser: (userId) => {
      const blocked = get().blockedUsers.filter(id => id !== userId);
      set({ blockedUsers: blocked });
      saveToStorage('blockedUsers', blocked);
    },

    isBlocked: (userId) => get().blockedUsers.includes(userId),

    sendGift: (toUserId) => {
      const state = get();
      const giftData = pickRandomGift(state.currentUserId!, state.users[state.currentUserId!]?.username || 'unknown');
      const gift: Gift = {
        id: uuidv4(),
        ...giftData,
        timestamp: Date.now(),
      };
      const user = state.users[toUserId];
      if (!user) return gift;
      const newUsers = { ...state.users, [toUserId]: { ...user, gifts: [...user.gifts, gift] } };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
      return gift;
    },

    toggleDisplayGift: (giftId) => {
      const state = get();
      if (!state.currentUserId) return;
      const user = state.users[state.currentUserId];
      if (!user) return;
      const current = user.displayGifts || [];
      let updated: string[];
      if (current.includes(giftId)) {
        updated = current.filter(id => id !== giftId);
      } else {
        if (current.length >= 4) return; // max 4
        updated = [...current, giftId];
      }
      const newUsers = { ...state.users, [state.currentUserId]: { ...user, displayGifts: updated } };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
    },

    addStickerPack: (name) => {
      const state = get();
      if (!state.currentUserId) return { id: '', name: '', stickers: [] };
      const user = state.users[state.currentUserId];
      if (!user) return { id: '', name: '', stickers: [] };
      const pack: StickerPack = { id: uuidv4(), name, stickers: [] };
      const newUsers = {
        ...state.users,
        [state.currentUserId]: { ...user, stickerPacks: [...(user.stickerPacks || []), pack] },
      };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
      return pack;
    },

    addStickerToPack: (packId, stickerData) => {
      const state = get();
      if (!state.currentUserId) return;
      const user = state.users[state.currentUserId];
      if (!user) return;
      const sticker: Sticker = { id: uuidv4(), ...stickerData };
      const packs = (user.stickerPacks || []).map(p =>
        p.id === packId ? { ...p, stickers: [...p.stickers, sticker] } : p
      );
      const newUsers = { ...state.users, [state.currentUserId]: { ...user, stickerPacks: packs } };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
    },

    deleteStickerPack: (packId) => {
      const state = get();
      if (!state.currentUserId) return;
      const user = state.users[state.currentUserId];
      if (!user) return;
      const packs = (user.stickerPacks || []).filter(p => p.id !== packId);
      const newUsers = { ...state.users, [state.currentUserId]: { ...user, stickerPacks: packs } };
      set({ users: newUsers });
      saveToStorage('users', newUsers);
    },

    markAsRead: (chatId) => {
      const state = get();
      const msgs = state.messages[chatId];
      if (!msgs) return;
      const updated = msgs.map(m => m.senderId !== state.currentUserId ? { ...m, read: true } : m);
      const newMessages = { ...state.messages, [chatId]: updated };
      set({ messages: newMessages });
      saveToStorage('messages', newMessages);
    },

    searchUsers: (query) => {
      const state = get();
      if (!query.trim()) return [];
      const q = query.toLowerCase().replace('@', '');
      return Object.values(state.users).filter(u =>
        u.id !== state.currentUserId &&
        (u.username.includes(q) || u.nickname.toLowerCase().includes(q))
      );
    },

    getChatPartner: (chatId) => {
      const state = get();
      const chat = state.chats[chatId];
      if (!chat || !state.currentUserId) return null;
      const partnerId = chat.participants.find(p => p !== state.currentUserId);
      return partnerId ? state.users[partnerId] || null : null;
    },

    getUnreadCount: (chatId) => {
      const state = get();
      const msgs = state.messages[chatId] || [];
      return msgs.filter(m => !m.read && m.senderId !== state.currentUserId).length;
    },

    logout: () => {
      Object.keys(localStorage).forEach(k => { if (k.startsWith(STORAGE_PREFIX)) localStorage.removeItem(k); });
      set({
        screen: 'register', currentUserId: null, users: ensureTestBot({}), chats: {}, messages: {},
        blockedUsers: [], settings: DEFAULT_SETTINGS, activeChatId: null,
        showSettings: false, showProfile: false, showGiftPanel: false, showUserProfile: null,
      });
    },
  };
});
