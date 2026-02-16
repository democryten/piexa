import { useState, useEffect } from 'react';
import type { Gift } from '../types';
import { getGiftVariation, GIFT_PATTERNS, RARITY_COLORS, RARITY_GLOW } from '../gifts';

function AnimatedGiftIcon({ gift, size }: { gift: Gift; size: 'sm' | 'md' | 'lg' }) {
  const [frame, setFrame] = useState(0);
  const variation = getGiftVariation(gift.type);

  useEffect(() => {
    const interval = setInterval(() => setFrame(f => f + 1), 50);
    return () => clearInterval(interval);
  }, []);

  const dims = size === 'sm' ? 40 : size === 'md' ? 80 : 140;
  const emojiSize = size === 'sm' ? 20 : size === 'md' ? 36 : 64;

  // 3D-like transforms based on animation frame
  const t = frame * 0.04;
  const rotateY = Math.sin(t) * 15;
  const rotateX = Math.cos(t * 0.7) * 8;
  const scale = 1 + Math.sin(t * 1.5) * 0.05;
  const translateY = Math.sin(t * 0.8) * (size === 'sm' ? 2 : 4);

  // Shadow for 3D depth effect
  const shadowX = Math.sin(t) * 3;
  const shadowBlur = 10 + Math.sin(t * 2) * 5;

  // Glow pulse
  const glowIntensity = 0.4 + Math.sin(t * 2) * 0.2;

  return (
    <div
      style={{
        width: dims,
        height: dims,
        perspective: '200px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontSize: emojiSize,
          transform: `perspective(200px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale}) translateY(${translateY}px)`,
          transition: 'transform 0.1s linear',
          filter: `drop-shadow(${shadowX}px 4px ${shadowBlur}px ${gift.bgColor}${Math.floor(glowIntensity * 255).toString(16).padStart(2, '0')})`,
          lineHeight: 1,
        }}
      >
        {variation.emoji}
      </div>
      {/* Sparkle particles around the gift */}
      {size !== 'sm' && (
        <div className="absolute inset-0 pointer-events-none">
          {[0, 1, 2, 3].map(i => {
            const angle = (t * 0.5 + i * Math.PI / 2);
            const radius = dims * 0.35 + Math.sin(t * 2 + i) * 5;
            const px = Math.cos(angle) * radius + dims / 2;
            const py = Math.sin(angle) * radius + dims / 2;
            const sparkleOpacity = 0.3 + Math.sin(t * 3 + i * 1.5) * 0.3;
            return (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  left: px - 2,
                  top: py - 2,
                  width: 4,
                  height: 4,
                  background: gift.modelColor || gift.bgColor,
                  opacity: sparkleOpacity,
                  boxShadow: `0 0 6px ${gift.modelColor || gift.bgColor}`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GiftModel({ gift, size = 'md' }: { gift: Gift; size?: 'sm' | 'md' | 'lg' }) {
  const variation = getGiftVariation(gift.type);
  const dims = size === 'sm' ? 'w-12 h-12' : size === 'md' ? 'w-24 h-24' : 'w-40 h-40';
  const patternStr = GIFT_PATTERNS[gift.pattern % GIFT_PATTERNS.length];
  const rarityColor = RARITY_COLORS[variation.rarity] || RARITY_COLORS.common;
  const rarityGlow = RARITY_GLOW[variation.rarity] || RARITY_GLOW.common;

  return (
    <div
      className={`${dims} rounded-2xl flex items-center justify-center relative overflow-hidden cursor-pointer
        transition-all duration-500 hover:scale-110`}
      style={{
        background: `linear-gradient(135deg, ${gift.bgColor}50, ${gift.bgColor}20)`,
        border: `1px solid ${gift.bgColor}60`,
        boxShadow: rarityGlow,
      }}
    >
      {/* Pattern background */}
      <div className="absolute inset-0" style={{ backgroundImage: patternStr, backgroundSize: size === 'sm' ? '10px 10px' : '20px 20px' }} />
      {/* Rarity shine border */}
      <div className="absolute inset-0 rounded-2xl" style={{
        border: `1px solid ${rarityColor}40`,
        boxShadow: `inset 0 0 20px ${rarityColor}10`,
      }} />
      {/* Animated gift */}
      <AnimatedGiftIcon gift={gift} size={size} />
    </div>
  );
}

export function GiftMiniIcon({ gift }: { gift: Gift }) {
  const variation = getGiftVariation(gift.type);
  return (
    <div
      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] flex-shrink-0 transition-all hover:scale-125"
      style={{
        background: `${gift.bgColor}40`,
        boxShadow: `0 0 8px ${gift.bgColor}50`,
        border: `1px solid ${gift.bgColor}50`,
      }}
      title={`${variation.name} from @${gift.fromUsername}`}
    >
      {variation.emoji}
    </div>
  );
}

export function GiftCard({ gift, onClick }: { gift: Gift; onClick?: () => void }) {
  const variation = getGiftVariation(gift.type);
  const rarityColor = RARITY_COLORS[variation.rarity];

  return (
    <div
      onClick={onClick}
      className="glass rounded-2xl p-3 flex flex-col items-center gap-2 cursor-pointer
        transition-all duration-300 hover:scale-105 hover:border-white/20"
    >
      <GiftModel gift={gift} size="md" />
      <span className="text-white/70 text-xs font-medium">{variation.name}</span>
      <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ color: rarityColor, background: `${rarityColor}15` }}>
        {variation.rarity.charAt(0).toUpperCase() + variation.rarity.slice(1)}
      </span>
      <span className="text-white/30 text-[10px]">@{gift.fromUsername}</span>
    </div>
  );
}

export function GiftDetail({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  const variation = getGiftVariation(gift.type);
  const rarityColor = RARITY_COLORS[variation.rarity];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="animate-bounce-in flex flex-col items-center gap-6 p-8" onClick={e => e.stopPropagation()}>
        <GiftModel gift={gift} size="lg" />
        <div className="text-center">
          <p className="text-white text-xl font-semibold">{variation.name}</p>
          <p className="text-[12px] px-3 py-1 rounded-full mt-2 inline-block" style={{ color: rarityColor, background: `${rarityColor}15`, border: `1px solid ${rarityColor}30` }}>
            {variation.rarity.toUpperCase()}
          </p>
          <p className="text-white/50 text-sm mt-3">From @{gift.fromUsername}</p>
          <p className="text-white/30 text-xs mt-1">{new Date(gift.timestamp).toLocaleString()}</p>
          <div className="flex items-center gap-3 mt-3 justify-center">
            <div className="flex items-center gap-1.5">
              <span className="text-white/40 text-xs">Color:</span>
              <div className="w-4 h-4 rounded-full border border-white/20" style={{ background: gift.bgColor }} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/40 text-xs">Model:</span>
              <div className="w-4 h-4 rounded-full border border-white/20" style={{ background: gift.modelColor }} />
            </div>
            <span className="text-white/40 text-xs">Pattern #{gift.pattern + 1}</span>
          </div>
        </div>
        <button onClick={onClose} className="px-6 py-2 rounded-xl glass text-white/60 text-sm hover:bg-white/10 transition-all">
          Close
        </button>
      </div>
    </div>
  );
}
