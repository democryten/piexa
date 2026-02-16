export interface User {
  id: string;
  nickname: string;
  username: string;
  bio: string;
  avatar: string | null;
  banner: string | null;
  bannerVideo: string | null;
  bannerEffect: 'waves' | 'particles' | 'gradient' | 'aurora' | 'none';
  profileMusic: string | null;
  profileMusicName: string | null;
  online: boolean;
  lastSeen: number;
  gifts: Gift[];
  displayGifts: string[]; // IDs of up to 4 gifts to show near PFP
  stickerPacks: StickerPack[];
  isBot?: boolean;
  createdAt: number;
}

export interface StickerPack {
  id: string;
  name: string;
  stickers: Sticker[];
}

export interface Sticker {
  id: string;
  image: string; // data URL
  emoji?: string;
}

export interface Gift {
  id: string;
  type: string; // gift variation key
  pattern: number;
  bgColor: string;
  modelColor: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  fromUserId: string;
  fromUsername: string;
  timestamp: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  image?: string | null;
  sticker?: string | null;
  timestamp: number;
  read: boolean;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage: Message | null;
  createdAt: number;
}

export interface Settings {
  myMessageColor: string;
  myMessageColor2: string;
  theirMessageColor: string;
  theirMessageColor2: string;
  themeColor: string;
  font: string;
  gradientMessages: boolean;
  chatBackground: string;
  customBgImage: string | null;
  particleColor: string;
  language: string;
}

export type Screen = 'register' | 'main';
export type SettingsTab = 'customization' | 'language' | 'blocked';
