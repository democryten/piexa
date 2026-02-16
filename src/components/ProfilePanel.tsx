import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { BannerEffect } from './BannerEffect';
import { GiftCard, GiftDetail, GiftMiniIcon } from './GiftModel';
import { getGiftVariation } from '../gifts';
import type { Gift, User } from '../types';
import { X, Camera, Music, Type, FileText, Sparkles, Gift as GiftIcon, Video, Check } from 'lucide-react';

export function ProfilePanel() {
  const { users, currentUserId, showProfile, setShowProfile, updateProfile, isUsernameTaken, setShowGiftPanel, settings, toggleDisplayGift } = useStore();
  const user = currentUserId ? users[currentUserId] : null;
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [showDisplayPicker, setShowDisplayPicker] = useState(false);
  const [closing, setClosing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const musicRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const lang = settings.language;
  const themeColor = settings.themeColor;

  useEffect(() => {
    if (showProfile) setClosing(false);
  }, [showProfile]);

  if (!showProfile && !closing) return null;
  if (!user) return null;

  const handleClose = () => {
    setClosing(true);
    setEditing(null);
    setTimeout(() => {
      setShowProfile(false);
      setClosing(false);
    }, 300);
  };

  const startEdit = (field: string, value: string) => { setEditing(field); setEditValue(value); };
  const saveEdit = () => {
    if (!editing) return;
    if (editing === 'username') {
      if (editValue.length < 4 || isUsernameTaken(editValue, currentUserId!)) return;
      updateProfile({ username: editValue.toLowerCase() });
    } else if (editing === 'nickname') {
      if (editValue.length < 4) return;
      updateProfile({ nickname: editValue });
    } else if (editing === 'bio') {
      updateProfile({ bio: editValue });
    }
    setEditing(null);
  };

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateProfile({ avatar: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const handleBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateProfile({ banner: ev.target?.result as string, bannerVideo: null });
    reader.readAsDataURL(file);
  };

  const handleVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateProfile({ bannerVideo: ev.target?.result as string, banner: null });
    reader.readAsDataURL(file);
  };

  const handleMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateProfile({ profileMusic: ev.target?.result as string, profileMusicName: file.name });
    reader.readAsDataURL(file);
  };

  const effects: Array<{ id: string; label: string }> = [
    { id: 'gradient', label: '🎨 Gradient' },
    { id: 'waves', label: '🌊 Waves' },
    { id: 'particles', label: '✨ Particles' },
    { id: 'aurora', label: '🌌 Aurora' },
    { id: 'none', label: '⬜ None' },
  ];

  const displayGiftIds = user.displayGifts || [];
  const displayGifts = user.gifts.filter(g => displayGiftIds.includes(g.id));

  const isVisible = showProfile && !closing;

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      />
      <div className={`fixed left-0 top-0 bottom-0 w-full max-w-md z-[60] transition-transform duration-300 ease-out ${isVisible ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full bg-[#0d0d15] border-r border-white/[0.06] overflow-y-auto">
          {/* Banner */}
          <div className="relative h-44 overflow-hidden">
            {user.bannerVideo ? (
              <video src={user.bannerVideo} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : user.banner ? (
              <img src={user.banner} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${themeColor}30, ${themeColor}10, #0d0d15)` }} />
            )}
            {!user.bannerVideo && <BannerEffect effect={user.bannerEffect} color={themeColor} />}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d15] via-transparent to-transparent" />

            <button onClick={handleClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all duration-300 z-10">
              <X size={18} />
            </button>

            <div className="absolute top-4 left-4 flex gap-2 z-10">
              <button onClick={() => bannerRef.current?.click()}
                className="px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-md text-white/50 text-xs hover:bg-white/10 transition-all duration-300 flex items-center gap-1">
                <Camera size={12} /> {t('banner', lang)}
              </button>
              <button onClick={() => videoRef.current?.click()}
                className="px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-md text-white/50 text-xs hover:bg-white/10 transition-all duration-300 flex items-center gap-1">
                <Video size={12} /> {t('video', lang)}
              </button>
            </div>
            <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBanner} />
            <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideo} />
          </div>

          {/* Avatar with display gifts */}
          <div className="px-6 -mt-14 relative z-10">
            <div className="relative inline-block group">
              <div className="w-28 h-28 rounded-3xl overflow-hidden border-4 border-[#0d0d15] cursor-pointer transition-all duration-500 group-hover:scale-105"
                onClick={() => fileRef.current?.click()}
                style={{
                  background: user.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)`,
                  boxShadow: `0 0 30px ${themeColor}20`
                }}>
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">
                    {user.nickname[0].toUpperCase()}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl">
                  <Camera size={24} className="text-white" />
                </div>
              </div>

              {/* Display gifts near PFP */}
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

              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
            </div>
          </div>

          {/* Info */}
          <div className="px-6 mt-4 space-y-5 pb-8">
            {/* Nickname */}
            <div>
              <label className="text-white/30 text-[10px] uppercase tracking-widest flex items-center gap-1">
                <Type size={10} /> {t('nickname', lang)}
              </label>
              {editing === 'nickname' ? (
                <div className="flex gap-2 mt-1">
                  <input value={editValue} onChange={e => setEditValue(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                    autoFocus onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  <button onClick={saveEdit} className="px-3 py-2 rounded-xl text-white text-xs" style={{ background: themeColor }}>{t('save', lang)}</button>
                </div>
              ) : (
                <p onClick={() => startEdit('nickname', user.nickname)}
                  className="text-white text-lg font-semibold mt-0.5 cursor-pointer hover:opacity-70 transition-opacity">
                  {user.nickname}
                </p>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="text-white/30 text-[10px] uppercase tracking-widest">{t('username', lang)}</label>
              {editing === 'username' ? (
                <div className="flex gap-2 mt-1">
                  <input value={editValue} onChange={e => setEditValue(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                    autoFocus onKeyDown={e => e.key === 'Enter' && saveEdit()} />
                  <button onClick={saveEdit} className="px-3 py-2 rounded-xl text-white text-xs" style={{ background: themeColor }}>{t('save', lang)}</button>
                </div>
              ) : (
                <p onClick={() => startEdit('username', user.username)}
                  className="text-white/60 text-sm mt-0.5 cursor-pointer hover:opacity-70 transition-colors">
                  @{user.username}
                </p>
              )}
            </div>

            {/* Bio */}
            <div>
              <label className="text-white/30 text-[10px] uppercase tracking-widest flex items-center gap-1">
                <FileText size={10} /> {t('bio', lang)}
              </label>
              {editing === 'bio' ? (
                <div className="flex flex-col gap-2 mt-1">
                  <textarea value={editValue} onChange={e => setEditValue(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm resize-none h-20"
                    autoFocus />
                  <button onClick={saveEdit} className="self-end px-3 py-2 rounded-xl text-white text-xs" style={{ background: themeColor }}>{t('save', lang)}</button>
                </div>
              ) : (
                <p onClick={() => startEdit('bio', user.bio)}
                  className="text-white/40 text-sm mt-0.5 cursor-pointer hover:opacity-70 transition-colors min-h-[20px]">
                  {user.bio || t('clickToAddBio', lang)}
                </p>
              )}
            </div>

            {/* Music */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 transition-all duration-300 hover:border-white/[0.12]">
              <label className="text-white/30 text-[10px] uppercase tracking-widest flex items-center gap-1 mb-2">
                <Music size={10} /> {t('profileMusic', lang)}
              </label>
              {user.profileMusic ? (
                <div className="space-y-2">
                  <p className="text-white/60 text-xs truncate">{user.profileMusicName}</p>
                  <audio controls src={user.profileMusic} className="w-full h-8 opacity-70" />
                  <button onClick={() => updateProfile({ profileMusic: null, profileMusicName: null })}
                    className="text-red-400/60 text-xs hover:text-red-400 transition-colors">{t('remove', lang)}</button>
                </div>
              ) : (
                <button onClick={() => musicRef.current?.click()}
                  className="w-full py-3 rounded-xl border border-dashed border-white/10 text-white/30 text-xs hover:border-white/20 hover:text-white/50 transition-all duration-300">
                  {t('uploadMusic', lang)}
                </button>
              )}
              <input ref={musicRef} type="file" accept="audio/*" className="hidden" onChange={handleMusic} />
            </div>

            {/* Banner Effect */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 transition-all duration-300 hover:border-white/[0.12]">
              <label className="text-white/30 text-[10px] uppercase tracking-widest flex items-center gap-1 mb-3">
                <Sparkles size={10} /> {t('bannerEffect', lang)}
              </label>
              <div className="flex flex-wrap gap-2">
                {effects.map(ef => (
                  <button key={ef.id}
                    onClick={() => updateProfile({ bannerEffect: ef.id as User['bannerEffect'] })}
                    className="px-3 py-1.5 rounded-lg text-xs transition-all duration-300"
                    style={user.bannerEffect === ef.id
                      ? { background: themeColor, color: 'white' }
                      : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)' }
                    }>
                    {ef.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Send Gift */}
            <button
              onClick={() => { handleClose(); setTimeout(() => setShowGiftPanel(true), 350); }}
              className="w-full py-3.5 rounded-2xl text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 group"
              style={{
                background: `linear-gradient(135deg, ${themeColor}30, #ec489930)`,
                border: `1px solid ${themeColor}30`,
                color: themeColor
              }}>
              <GiftIcon size={16} className="group-hover:animate-bounce" /> {t('sendGift', lang)}
            </button>

            {/* Gifts */}
            {user.gifts.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-white/30 text-[10px] uppercase tracking-widest">
                    🎁 {t('myGifts', lang)} ({user.gifts.length})
                  </label>
                  <button onClick={() => setShowDisplayPicker(!showDisplayPicker)}
                    className="text-[10px] px-2 py-1 rounded-lg transition-all"
                    style={{ color: themeColor, background: `${themeColor}15` }}>
                    {t('displayGifts', lang)}
                  </button>
                </div>

                {/* Display gift picker */}
                {showDisplayPicker && (
                  <div className="mb-4 p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl animate-slide-up">
                    <p className="text-white/30 text-[10px] mb-2">{t('displayGiftsDesc', lang)}</p>
                    <div className="flex flex-wrap gap-2">
                      {user.gifts.map(g => {
                        const isDisplay = displayGiftIds.includes(g.id);
                        const variation = getGiftVariation(g.type);
                        return (
                          <button key={g.id}
                            onClick={() => toggleDisplayGift(g.id)}
                            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all hover:scale-110"
                            style={{
                              background: isDisplay ? `${g.bgColor}40` : 'rgba(255,255,255,0.03)',
                              border: isDisplay ? `2px solid ${g.bgColor}` : '1px solid rgba(255,255,255,0.06)',
                              boxShadow: isDisplay ? `0 0 12px ${g.bgColor}40` : 'none',
                            }}>
                            {variation.emoji}
                            {isDisplay && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center" style={{ background: themeColor }}>
                                <Check size={10} className="text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-white/20 text-[10px] mt-2">{displayGiftIds.length}/4 {t('gifts', lang)}</p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  {user.gifts.map(g => (
                    <GiftCard key={g.id} gift={g} onClick={() => setSelectedGift(g)} />
                  ))}
                </div>
              </div>
            )}

            {/* Logout */}
            <button
              onClick={() => useStore.getState().logout()}
              className="w-full py-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm hover:bg-red-500/20 transition-all duration-300">
              {t('logOut', lang)}
            </button>
          </div>
        </div>
      </div>

      {selectedGift && <GiftDetail gift={selectedGift} onClose={() => setSelectedGift(null)} />}
    </>
  );
}
