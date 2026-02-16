// Gift model definitions with many variations
export interface GiftVariation {
  key: string;
  name: string;
  emoji: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  chance: number; // weight for random selection
}

export const GIFT_VARIATIONS: GiftVariation[] = [
  // Common (50% total)
  { key: 'rose', name: 'Rose', emoji: '🌹', rarity: 'common', chance: 10 },
  { key: 'cake', name: 'Birthday Cake', emoji: '🎂', rarity: 'common', chance: 10 },
  { key: 'tulip', name: 'Tulip', emoji: '🌷', rarity: 'common', chance: 8 },
  { key: 'cookie', name: 'Cookie', emoji: '🍪', rarity: 'common', chance: 8 },
  { key: 'balloon', name: 'Balloon', emoji: '🎈', rarity: 'common', chance: 7 },
  { key: 'candy', name: 'Sweet Candy', emoji: '🍬', rarity: 'common', chance: 7 },
  // Rare (30% total)
  { key: 'star', name: 'Golden Star', emoji: '⭐', rarity: 'rare', chance: 6 },
  { key: 'heart_crystal', name: 'Crystal Heart', emoji: '💖', rarity: 'rare', chance: 5 },
  { key: 'crown', name: 'Royal Crown', emoji: '👑', rarity: 'rare', chance: 5 },
  { key: 'fire', name: 'Blazing Fire', emoji: '🔥', rarity: 'rare', chance: 5 },
  { key: 'butterfly', name: 'Neon Butterfly', emoji: '🦋', rarity: 'rare', chance: 4 },
  { key: 'rainbow', name: 'Rainbow Arc', emoji: '🌈', rarity: 'rare', chance: 5 },
  // Epic (15% total)
  { key: 'diamond', name: 'Diamond Star', emoji: '💎', rarity: 'epic', chance: 3 },
  { key: 'ruby', name: 'Ruby Diamond', emoji: '❤️‍🔥', rarity: 'epic', chance: 3 },
  { key: 'emerald', name: 'Emerald Shard', emoji: '🟢', rarity: 'epic', chance: 3 },
  { key: 'unicorn', name: 'Mythic Unicorn', emoji: '🦄', rarity: 'epic', chance: 2 },
  { key: 'dragon', name: 'Dragon Flame', emoji: '🐉', rarity: 'epic', chance: 2 },
  { key: 'lightning', name: 'Thunder Bolt', emoji: '⚡', rarity: 'epic', chance: 2 },
  // Legendary (5% total)
  { key: 'phoenix', name: 'Phoenix Feather', emoji: '🔮', rarity: 'legendary', chance: 1.5 },
  { key: 'cosmic', name: 'Cosmic Nebula', emoji: '🌌', rarity: 'legendary', chance: 1 },
  { key: 'aurora_gift', name: 'Aurora Borealis', emoji: '✨', rarity: 'legendary', chance: 1 },
  { key: 'plastic_star', name: 'Plastic Shard Star', emoji: '💫', rarity: 'legendary', chance: 0.8 },
  { key: 'void_crystal', name: 'Void Crystal', emoji: '🖤', rarity: 'legendary', chance: 0.7 },
];

// 30 background colors for gifts
export const GIFT_BG_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F1948A', '#82E0AA', '#F0B27A', '#AED6F1', '#D7BDE2',
  '#A3E4D7', '#FAD7A0', '#F5B7B1', '#A9CCE3', '#D5F5E3',
  '#FADBD8', '#D4E6F1', '#E8DAEF', '#D5D8DC', '#FCF3CF',
  '#ABEBC6', '#F9E79F', '#F5CBA7', '#D2B4DE', '#AEB6BF',
];

// 12+ background patterns as SVG-style CSS
export const GIFT_PATTERNS = [
  // 0: Dots
  'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
  // 1: Diagonal stripes
  'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(255,255,255,0.06) 8px, rgba(255,255,255,0.06) 16px)',
  // 2: Trees/triangles
  'conic-gradient(from 0deg at 50% 100%, rgba(255,255,255,0.08) 0deg, transparent 60deg, transparent 300deg, rgba(255,255,255,0.08) 360deg)',
  // 3: Circles
  'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 0%, transparent 30%), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 0%, transparent 30%)',
  // 4: Crosshatch
  'repeating-linear-gradient(0deg, transparent, transparent 12px, rgba(255,255,255,0.04) 12px, rgba(255,255,255,0.04) 24px), repeating-linear-gradient(90deg, transparent, transparent 12px, rgba(255,255,255,0.04) 12px, rgba(255,255,255,0.04) 24px)',
  // 5: Waves
  'repeating-linear-gradient(110deg, transparent, transparent 6px, rgba(255,255,255,0.05) 6px, rgba(255,255,255,0.05) 12px)',
  // 6: Stars burst
  'conic-gradient(from 45deg, transparent 0deg, rgba(255,255,255,0.06) 30deg, transparent 60deg, rgba(255,255,255,0.06) 90deg, transparent 120deg, rgba(255,255,255,0.06) 150deg, transparent 180deg)',
  // 7: Checkerboard
  'repeating-conic-gradient(rgba(255,255,255,0.04) 0% 25%, transparent 0% 50%) 0 0 / 20px 20px',
  // 8: Diamond shapes
  'repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 10px)',
  // 9: Radial burst
  'radial-gradient(circle at center, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 30%, transparent 60%)',
  // 10: Horizontal lines
  'repeating-linear-gradient(0deg, transparent, transparent 6px, rgba(255,255,255,0.05) 6px, rgba(255,255,255,0.05) 7px)',
  // 11: Confetti-like
  'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.1) 0%, transparent 8%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.1) 0%, transparent 8%), radial-gradient(circle at 50% 10%, rgba(255,255,255,0.1) 0%, transparent 8%)',
  // 12: Zigzag
  'repeating-linear-gradient(135deg, transparent, transparent 5px, rgba(255,255,255,0.04) 5px, rgba(255,255,255,0.04) 10px), repeating-linear-gradient(225deg, transparent, transparent 5px, rgba(255,255,255,0.04) 5px, rgba(255,255,255,0.04) 10px)',
  // 13: Snowflakes
  'radial-gradient(circle at 30% 40%, rgba(255,255,255,0.08) 2px, transparent 2px), radial-gradient(circle at 70% 20%, rgba(255,255,255,0.08) 2px, transparent 2px), radial-gradient(circle at 50% 80%, rgba(255,255,255,0.08) 2px, transparent 2px), radial-gradient(circle at 10% 70%, rgba(255,255,255,0.08) 2px, transparent 2px)',
  // 14: Sunburst
  'conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.06) 10deg, transparent 20deg)',
];

// Model colors for gift items
export const GIFT_MODEL_COLORS = [
  '#FF4757', '#FF6B81', '#FF3838', '#FF9FF3', '#F368E0',
  '#5F27CD', '#341F97', '#54A0FF', '#2E86DE', '#0ABDE3',
  '#10AC84', '#01A3A4', '#FECA57', '#FF9F43', '#EE5A24',
  '#C44569', '#574B90', '#303952', '#E15F41', '#D63031',
];

export function pickRandomGift(currentUserId: string, currentUsername: string) {
  // Weighted random selection
  const totalWeight = GIFT_VARIATIONS.reduce((s, v) => s + v.chance, 0);
  let rand = Math.random() * totalWeight;
  let selectedVariation = GIFT_VARIATIONS[0];
  for (const v of GIFT_VARIATIONS) {
    rand -= v.chance;
    if (rand <= 0) { selectedVariation = v; break; }
  }

  return {
    type: selectedVariation.key,
    rarity: selectedVariation.rarity,
    pattern: Math.floor(Math.random() * GIFT_PATTERNS.length),
    bgColor: GIFT_BG_COLORS[Math.floor(Math.random() * GIFT_BG_COLORS.length)],
    modelColor: GIFT_MODEL_COLORS[Math.floor(Math.random() * GIFT_MODEL_COLORS.length)],
    fromUserId: currentUserId,
    fromUsername: currentUsername,
  };
}

export function getGiftVariation(key: string): GiftVariation {
  return GIFT_VARIATIONS.find(v => v.key === key) || GIFT_VARIATIONS[0];
}

export const RARITY_COLORS: Record<string, string> = {
  common: '#9CA3AF',
  rare: '#3B82F6',
  epic: '#A855F7',
  legendary: '#F59E0B',
};

export const RARITY_GLOW: Record<string, string> = {
  common: '0 0 10px rgba(156,163,175,0.3)',
  rare: '0 0 15px rgba(59,130,246,0.4)',
  epic: '0 0 20px rgba(168,85,247,0.5)',
  legendary: '0 0 30px rgba(245,158,11,0.6), 0 0 60px rgba(245,158,11,0.2)',
};
