import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { BannerEffect } from './BannerEffect';
import { GiftCard, GiftDetail, GiftMiniIcon } from './GiftModel';
import type { Gift } from '../types';
import { X, MessageCircle, ShieldOff, ShieldCheck, Music, Pause, Play } from 'lucide-react';

export function UserProfileView() {
  const { showUserProfile, setShowUserProfile, users, settings, startChat, setActiveChat, blockUser, unblockUser, isBlocked } = useStore();
  const user = showUserProfile ? users[showUserProfile] : null;
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [playing, setPlaying] = useState(false);
  const [closing, setClosing] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const themeColor = settings.themeColor;
  const lang = settings.language;

  useEffect(() => {
    setPlaying(false);
    setClosing(false);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
  }, [showUserProfile]);

  if (!showUserProfile && !closing) return null;
  if (!user) return null;

  const blocked = isBlocked(user.id);
  const displayGiftIds = user.displayGifts || [];
  const displayGifts = user.gifts.filter(g => displayGiftIds.includes(g.id)).slice(0, 4);

  const handleClose = () => {
    if (audioRef.current) { audioRef.current.pause(); }
    setPlaying(false);
    setClosing(true);
    setTimeout(() => {
      setShowUserProfile(null);
      setClosing(false);
    }, 300);
  };

  const handleMessage = () => {
    const chatId = startChat(user.id);
    setActiveChat(chatId);
    handleClose();
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); }
    else { audioRef.current.play().catch(() => {}); }
    setPlaying(!playing);
  };

  const isVisible = !!showUserProfile && !closing;

  return (
    <>
      <div
        className={`fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      />
      <div
        className={`fixed inset-0 z-[80] flex items-center justify-center p-4 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      >
        <div className={`w-full max-w-md bg-[#12121c] rounded-3xl border border-white/[0.06] overflow-hidden transition-all duration-300 ${isVisible ? 'scale-100' : 'scale-95'}`}
          onClick={e => e.stopPropagation()}>

          {/* Banner */}
          <div className="relative h-36 overflow-hidden">
            {user.bannerVideo ? (
              <video src={user.bannerVideo} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : user.banner ? (
              <img src={user.banner} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${themeColor}30, ${themeColor}10, #12121c)` }} />
            )}
            {!user.bannerVideo && <BannerEffect effect={user.bannerEffect} color={themeColor} />}
            <div className="absolute inset-0 bg-gradient-to-t from-[#12121c] via-transparent to-transparent" />

            <button onClick={handleClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white/60 hover:text-white transition-all z-10">
              <X size={16} />
            </button>

            {/* Music button */}
            {user.profileMusic && (
              <button onClick={toggleMusic}
                className="absolute top-3 left-3 px-3 py-1.5 rounded-full backdrop-blur-md text-white/60 text-xs
                  hover:bg-white/10 transition-all duration-300 flex items-center gap-1.5 z-10"
                style={playing ? { background: `${themeColor}40`, color: 'white' } : { background: 'rgba(0,0,0,0.3)' }}>
                {playing ? <Pause size={12} /> : <Play size={12} />}
                <Music size={12} /> {playing ? '♪' : t('profileMusic', lang)}
              </button>
            )}
            {user.profileMusic && <audio ref={audioRef} src={user.profileMusic} loop />}
          </div>

          {/* Avatar & Info */}
          <div className="px-6 -mt-10 relative z-10">
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-[#12121c]"
                style={{ background: user.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="" /> :
                  <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                    {user.nickname[0].toUpperCase()}
                  </div>}
              </div>

              {/* Display gifts near avatar */}
              {displayGifts.length > 0 && (
                <>
                  <div className="absolute -top-1 -right-1 flex flex-col gap-0.5">
                    {displayGifts.slice(0, 2).map(g => (
                      <GiftMiniIcon key={g.id} gift={g} />
                    ))}
                  </div>
                  {displayGifts.length > 2 && (
                    <div className="absolute -bottom-1 -left-1 flex flex-col gap-0.5">
                      {displayGifts.slice(2, 4).map(g => (
                        <GiftMiniIcon key={g.id} gift={g} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-2">
                <h3 className="text-white text-xl font-bold">{user.nickname}</h3>
                <span className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: user.online ? themeColor : 'rgba(255,255,255,0.2)',
                    boxShadow: user.online ? `0 0 8px ${themeColor}80` : 'none',
                  }} />
              </div>
              <p className="text-white/40 text-sm">@{user.username}</p>
              {user.bio && <p className="text-white/50 text-sm mt-2">{user.bio}</p>}
              <p className="text-xs mt-1" style={{ color: themeColor + (user.online ? '' : '80') }}>
                {user.online ? t('online', lang) : `${t('lastSeen', lang)} ${new Date(user.lastSeen).toLocaleTimeString()}`}
              </p>
            </div>

            {/* Gifts */}
            {user.gifts.length > 0 && (
              <div className="mt-4">
                <p className="text-white/30 text-[10px] uppercase tracking-widest mb-2">🎁 {t('gifts', lang)} ({user.gifts.length})</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {user.gifts.slice(0, 6).map(g => (
                    <div key={g.id} className="flex-shrink-0">
                      <GiftCard gift={g} onClick={() => setSelectedGift(g)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-5 mb-6">
              <button onClick={handleMessage}
                className="flex-1 py-3 rounded-2xl text-white text-sm font-medium
                  transition-all duration-300 flex items-center justify-center gap-2 hover:brightness-110"
                style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)`,
                  boxShadow: `0 0 30px ${themeColor}20` }}>
                <MessageCircle size={16} /> {t('message', lang)}
              </button>
              <button onClick={() => blocked ? unblockUser(user.id) : blockUser(user.id)}
                className={`px-5 py-3 rounded-2xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  blocked ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-white/[0.04] border border-white/[0.06] text-white/50 hover:bg-white/[0.06]'
                }`}>
                {blocked ? <><ShieldOff size={16} /> {t('unblock', lang)}</> : <><ShieldCheck size={16} /> {t('block', lang)}</>}
              </button>
            </div>
          </div>
        </div>
      </div>
      {selectedGift && <GiftDetail gift={selectedGift} onClose={() => setSelectedGift(null)} />}
    </>
  );
}
