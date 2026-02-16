import { useState } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { GiftModel } from './GiftModel';
import { GIFT_VARIATIONS, getGiftVariation, RARITY_COLORS } from '../gifts';
import type { Gift } from '../types';
import { X, Gift as GiftIcon, Send } from 'lucide-react';

export function GiftPanel() {
  const { showGiftPanel, setShowGiftPanel, users, currentUserId, chats, sendGift, settings } = useStore();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [sentGift, setSentGift] = useState<Gift | null>(null);
  const [sending, setSending] = useState(false);
  const themeColor = settings.themeColor;
  const lang = settings.language;

  if (!showGiftPanel || !currentUserId) return null;

  const giftTargets: Array<{ id: string; label: string }> = [
    { id: currentUserId, label: `${t('myself', lang)} (${users[currentUserId]?.nickname})` },
  ];

  Object.values(chats).forEach(chat => {
    const partnerId = chat.participants.find(p => p !== currentUserId);
    if (partnerId && users[partnerId]) {
      giftTargets.push({ id: partnerId, label: `${users[partnerId].nickname} (@${users[partnerId].username})` });
    }
  });

  const handleSend = () => {
    if (!selectedUser) return;
    setSending(true);
    setTimeout(() => {
      const gift = sendGift(selectedUser);
      setSentGift(gift);
      setSending(false);
    }, 1500);
  };

  const handleClose = () => {
    setShowGiftPanel(false);
    setSentGift(null);
    setSelectedUser(null);
  };

  // Show a sample of available gifts grouped by rarity
  const rarities = ['common', 'rare', 'epic', 'legendary'] as const;

  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm animate-fade-in" onClick={handleClose} />
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={handleClose}>
        <div className="w-full max-w-md max-h-[90vh] bg-[#12121c] rounded-3xl border border-white/[0.06] overflow-hidden animate-bounce-in flex flex-col"
          onClick={e => e.stopPropagation()}>

          <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06] flex-shrink-0">
            <div className="flex items-center gap-2">
              <GiftIcon size={20} style={{ color: themeColor }} />
              <h2 className="text-white text-lg font-semibold" style={{ fontFamily: 'Space Grotesk' }}>{t('sendGift', lang)}</h2>
            </div>
            <button onClick={handleClose}
              className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all">
              <X size={18} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1">
            {sentGift ? (
              <div className="flex flex-col items-center gap-6 py-8 animate-bounce-in">
                <div className="relative">
                  <GiftModel gift={sentGift} size="lg" />
                  <div className="absolute -top-4 -right-4 text-4xl animate-bounce">🎉</div>
                </div>
                <div className="text-center">
                  <p className="text-white text-xl font-semibold">{t('giftSent', lang)}</p>
                  <p className="text-sm mt-2 px-3 py-1 rounded-full inline-block"
                    style={{ color: RARITY_COLORS[sentGift.rarity], background: `${RARITY_COLORS[sentGift.rarity]}15` }}>
                    {getGiftVariation(sentGift.type).name} • {sentGift.rarity.toUpperCase()}
                  </p>
                  <p className="text-white/40 text-sm mt-2">
                    {t('sentTo', lang)} {selectedUser === currentUserId ? t('yourself', lang) : users[selectedUser!]?.nickname}
                  </p>
                </div>
                <button onClick={handleClose}
                  className="px-8 py-3 rounded-2xl text-white font-medium hover:brightness-110 transition-all duration-300"
                  style={{ background: `linear-gradient(135deg, ${themeColor}, #EC4899)` }}>
                  {t('awesome', lang)}
                </button>
              </div>
            ) : (
              <>
                <p className="text-white/40 text-sm mb-4">{t('giftDescription', lang)}</p>

                {/* Gift preview grid by rarity */}
                <div className="mb-5 space-y-3">
                  {rarities.map(rarity => {
                    const items = GIFT_VARIATIONS.filter(v => v.rarity === rarity);
                    return (
                      <div key={rarity}>
                        <p className="text-[10px] uppercase tracking-widest mb-1.5 font-medium"
                          style={{ color: RARITY_COLORS[rarity] }}>
                          {t(rarity, lang)} ({items.length})
                        </p>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {items.map((v, i) => (
                            <div key={v.key}
                              className="flex flex-col items-center gap-0.5 flex-shrink-0 animate-slide-up"
                              style={{ animationDelay: `${i * 50}ms` }}>
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg animate-float"
                                style={{ animationDelay: `${i * 0.3}s`, background: `${RARITY_COLORS[rarity]}10`, border: `1px solid ${RARITY_COLORS[rarity]}20` }}>
                                {v.emoji}
                              </div>
                              <span className="text-white/25 text-[8px] max-w-[48px] truncate text-center">{v.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <label className="text-white/30 text-[10px] uppercase tracking-widest mb-2 block">{t('sendTo', lang)}</label>
                <div className="space-y-2 max-h-40 overflow-y-auto mb-6">
                  {giftTargets.map(tg => (
                    <button key={tg.id}
                      onClick={() => setSelectedUser(tg.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-left"
                      style={selectedUser === tg.id
                        ? { background: `${themeColor}20`, border: `1px solid ${themeColor}40` }
                        : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }
                      }>
                      <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0"
                        style={{ background: users[tg.id]?.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
                        {users[tg.id]?.avatar ? <img src={users[tg.id].avatar!} className="w-full h-full object-cover" alt="" /> :
                          <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                            {users[tg.id]?.nickname[0]}
                          </div>}
                      </div>
                      <span className="text-white/70 text-sm">{tg.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleSend}
                  disabled={!selectedUser || sending}
                  className="w-full py-3.5 rounded-2xl text-white font-medium
                    disabled:opacity-30 hover:brightness-110 transition-all duration-300
                    flex items-center justify-center gap-2"
                  style={{ background: `linear-gradient(135deg, ${themeColor}, #EC4899)` }}>
                  {sending ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Send size={16} /> {t('sendRandomGift', lang)}</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
