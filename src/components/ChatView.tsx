import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { StarField } from './StarField';
import { StickerPanel } from './StickerPanel';
import { GiftMiniIcon } from './GiftModel';
import { MoreVertical, ArrowLeft, Send, Trash2, ShieldOff, ShieldCheck, User, Image, Smile } from 'lucide-react';

export function ChatView() {
  const {
    activeChatId, chats, messages, currentUserId, settings, users,
    sendMessage, setActiveChat, deleteChat, blockUser, unblockUser, isBlocked,
    getChatPartner, typingUsers, setShowUserProfile
  } = useStore();

  const [text, setText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [viewImage, setViewImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const lang = settings.language;
  const themeColor = settings.themeColor;

  const chat = activeChatId ? chats[activeChatId] : null;
  const partner = activeChatId ? getChatPartner(activeChatId) : null;
  const chatMessages = activeChatId ? messages[activeChatId] || [] : [];
  const isPartnerBlocked = partner ? isBlocked(partner.id) : false;
  const isTyping = partner ? typingUsers[partner.id] : false;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
    setShowStickers(false);
  }, [activeChatId]);

  const handleSend = () => {
    if ((!text.trim() && !previewImage) || !activeChatId) return;
    sendMessage(activeChatId, text, previewImage);
    setText('');
    setPreviewImage(null);
  };

  const handleStickerSelect = (data: string, type: 'emoji' | 'sticker') => {
    if (!activeChatId) return;
    if (type === 'emoji') {
      setText(prev => prev + data);
      inputRef.current?.focus();
    } else {
      sendMessage(activeChatId, '', null, data);
      setShowStickers(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewImage(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const getBgStyle = (): React.CSSProperties => {
    const bg = settings.chatBackground;
    if (bg === 'custom' && settings.customBgImage) {
      return { backgroundImage: `url(${settings.customBgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' };
    }
    const bgs: Record<string, string> = {
      default: '#0a0a0f',
      starsky: 'linear-gradient(to bottom, #0a0a1a, #0d0d20)',
      aurora: 'linear-gradient(135deg, #0a1628, #1a0a28, #0a2818)',
      ocean: 'linear-gradient(to bottom, #020617, #0c1929)',
      forest: 'linear-gradient(to bottom, #030a06, #0a1a0f)',
      sunset: 'linear-gradient(to bottom, #1a0a0a, #0a0a1a)',
      nebula: 'linear-gradient(135deg, #120a20, #200a15)',
      midnight: 'linear-gradient(to bottom, #05051a, #0a0a12)',
    };
    const val = bgs[bg] || '#0a0a0f';
    return val.includes('gradient') ? { background: val } : { backgroundColor: val };
  };

  const showParticles = () => {
    const bg = settings.chatBackground;
    if (bg === 'starsky') return <StarField variant="stars" color={settings.particleColor} count={100} />;
    if (bg === 'aurora') return (
      <>
        <StarField variant="particles" color={settings.particleColor} count={40} />
        <div className="absolute inset-0 animate-aurora opacity-20 pointer-events-none"
          style={{ background: `linear-gradient(135deg, ${settings.particleColor}20, transparent, ${settings.particleColor}10, transparent)`,
            backgroundSize: '400% 400%' }} />
      </>
    );
    if (bg === 'ocean') return <StarField variant="bubbles" color={settings.particleColor} count={30} />;
    if (bg === 'nebula') return <StarField variant="particles" color={settings.particleColor} count={50} />;
    if (bg === 'midnight') return <StarField variant="stars" color={settings.particleColor} count={60} />;
    if (bg === 'sunset') return <StarField variant="particles" color={settings.particleColor} count={25} />;
    return null;
  };

  const getPartnerDisplayGifts = () => {
    if (!partner) return [];
    const displayIds = partner.displayGifts || [];
    return partner.gifts.filter(g => displayIds.includes(g.id)).slice(0, 4);
  };

  // No active chat
  if (!activeChatId || !chat || !partner) {
    return (
      <div className="flex-1 flex items-center justify-center relative overflow-hidden" style={getBgStyle()}>
        {showParticles()}
        <div className="text-center animate-fade-in z-10 px-6">
          <div className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-float"
            style={{ background: `linear-gradient(135deg, ${themeColor}20, ${themeColor}10)` }}>
            <svg className="w-12 h-12" style={{ color: `${themeColor}50` }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h2 className="text-white/30 text-xl font-semibold" style={{ fontFamily: 'Space Grotesk' }}>
            {t('selectConversation', lang)}
          </h2>
          <p className="text-white/15 text-sm mt-2">{t('chooseChat', lang)}</p>
        </div>
      </div>
    );
  }

  const displayGifts = getPartnerDisplayGifts();

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden" style={getBgStyle()}>
      {showParticles()}

      {/* Header */}
      <div className="relative z-30 flex items-center gap-3 px-4 sm:px-5 py-3 bg-black/30 backdrop-blur-xl border-b border-white/[0.04]">
        <button onClick={() => setActiveChat(null)}
          className="md:hidden w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all">
          <ArrowLeft size={18} />
        </button>

        <div className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer group"
          onClick={() => setShowUserProfile(partner.id)}>
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105"
              style={{ background: partner.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
              {partner.avatar ? <img src={partner.avatar} className="w-full h-full object-cover" alt="" /> :
                <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                  {partner.nickname[0].toUpperCase()}
                </div>}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0d0d15]"
              style={{ background: partner.online ? themeColor : 'rgba(255,255,255,0.2)',
                boxShadow: partner.online ? `0 0 6px ${themeColor}80` : 'none' }} />
            {/* Mini gift badges */}
            {displayGifts.length > 0 && (
              <div className="absolute -top-1 -right-1 flex gap-0.5">
                {displayGifts.slice(0, 2).map(g => (
                  <GiftMiniIcon key={g.id} gift={g} />
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-white text-sm font-semibold truncate">
              {partner.nickname}
            </h3>
            <p className="text-xs">
              {isTyping ? (
                <span style={{ color: themeColor }} className="flex items-center gap-1">
                  {t('typing', lang)}
                  <span className="flex gap-0.5">
                    <span className="w-1 h-1 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '0ms' }} />
                    <span className="w-1 h-1 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '150ms' }} />
                    <span className="w-1 h-1 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '300ms' }} />
                  </span>
                </span>
              ) : partner.online
                ? <span style={{ color: themeColor }}>{t('online', lang)}</span>
                : <span style={{ color: themeColor + '80' }}>{t('lastSeen', lang)} {new Date(partner.lastSeen).toLocaleTimeString()}</span>
              }
            </p>
          </div>
        </div>

        <div className="relative z-40">
          <button onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all">
            <MoreVertical size={18} />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-[100]" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-12 w-52 bg-[#16162a] border border-white/[0.08] rounded-2xl overflow-hidden z-[101] animate-slide-up shadow-2xl">
                <button onClick={() => { setShowUserProfile(partner.id); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-white/60 text-sm hover:bg-white/[0.06] transition-all">
                  <User size={16} /> {t('viewProfile', lang)}
                </button>
                <button onClick={() => { isPartnerBlocked ? unblockUser(partner.id) : blockUser(partner.id); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-white/60 text-sm hover:bg-white/[0.06] transition-all">
                  {isPartnerBlocked ? <><ShieldOff size={16} /> {t('unblockUser', lang)}</> : <><ShieldCheck size={16} /> {t('blockUser', lang)}</>}
                </button>
                <button onClick={() => { deleteChat(activeChatId); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-400/70 text-sm hover:bg-red-500/10 transition-all">
                  <Trash2 size={16} /> {t('deleteChat', lang)}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 relative z-10 space-y-1" style={{ fontFamily: settings.font }}>
        {chatMessages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-white/15 text-sm animate-fade-in">{t('noMessages', lang)}</p>
          </div>
        )}

        {chatMessages.map((msg, i) => {
          const isMine = msg.senderId === currentUserId;
          const showAvatar = !isMine && (i === 0 || chatMessages[i - 1]?.senderId !== msg.senderId);
          const isLast = i === chatMessages.length - 1 || chatMessages[i + 1]?.senderId !== msg.senderId;
          const sender = users[msg.senderId];

          return (
            <div key={msg.id}
              className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'} animate-slide-up`}
              style={{ animationDelay: `${Math.min(i * 15, 150)}ms` }}>

              {!isMine && (
                <div className="w-7 flex-shrink-0">
                  {showAvatar && sender && (
                    <div className="w-7 h-7 rounded-lg overflow-hidden cursor-pointer hover:scale-110 transition-transform"
                      onClick={() => setShowUserProfile(partner.id)}
                      style={{ background: sender.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
                      {sender.avatar ? <img src={sender.avatar} className="w-full h-full object-cover" alt="" /> :
                        <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold">
                          {sender.nickname[0]}
                        </div>}
                    </div>
                  )}
                </div>
              )}

              <div className={`max-w-[75%] group ${isLast ? 'mb-2' : 'mb-0.5'}`}>
                {/* Sticker message */}
                {msg.sticker && (
                  <div className={`mb-1 ${isMine ? 'flex justify-end' : ''}`}>
                    <img src={msg.sticker} alt="" className="w-28 h-28 object-contain animate-bounce-in" />
                  </div>
                )}

                {/* Image */}
                {msg.image && (
                  <div className={`mb-1 rounded-2xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity ${
                    isMine ? 'rounded-br-lg' : 'rounded-bl-lg'
                  }`} onClick={() => setViewImage(msg.image!)}>
                    <img src={msg.image} alt="" className="max-w-full max-h-64 object-cover rounded-2xl" />
                  </div>
                )}

                {/* Text */}
                {msg.text && (
                  <div
                    className={`px-4 py-2.5 text-sm leading-relaxed transition-all duration-200 hover:brightness-110 ${
                      isMine
                        ? `rounded-2xl ${isLast ? 'rounded-br-lg' : ''}`
                        : `rounded-2xl ${isLast ? 'rounded-bl-lg' : ''}`
                    }`}
                    style={{
                      background: settings.gradientMessages
                        ? isMine
                          ? `linear-gradient(135deg, ${settings.myMessageColor}, ${settings.myMessageColor2})`
                          : `linear-gradient(135deg, ${settings.theirMessageColor}, ${settings.theirMessageColor2})`
                        : isMine ? settings.myMessageColor : settings.theirMessageColor,
                      color: 'white',
                    }}>
                    <p className="break-words">{msg.text}</p>
                  </div>
                )}

                {isLast && (
                  <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
                    <span className="text-white/20 text-[10px]">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isMine && (
                      <span className="text-[10px]" style={{ color: msg.read ? themeColor : 'rgba(255,255,255,0.2)' }}>
                        {msg.read ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-end gap-2 animate-fade-in">
            <div className="w-7 h-7 rounded-lg overflow-hidden flex-shrink-0"
              style={{ background: partner.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
              {partner.avatar ? <img src={partner.avatar} className="w-full h-full object-cover" alt="" /> :
                <div className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold">
                  {partner.nickname[0]}
                </div>}
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-bl-lg"
              style={{ background: settings.gradientMessages
                ? `linear-gradient(135deg, ${settings.theirMessageColor}, ${settings.theirMessageColor2})`
                : settings.theirMessageColor }}>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: themeColor, animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Image preview */}
      {previewImage && (
        <div className="relative z-10 px-4 py-2">
          <div className="relative inline-block">
            <img src={previewImage} alt="" className="max-h-32 rounded-xl border border-white/10" />
            <button onClick={() => setPreviewImage(null)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs hover:bg-red-600 transition-colors">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      {isPartnerBlocked ? (
        <div className="relative z-10 px-4 py-4">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 py-4 text-center">
            <p className="text-white/30 text-sm">{t('youBlocked', lang)}</p>
            <button onClick={() => unblockUser(partner.id)}
              className="text-sm mt-1 transition-colors" style={{ color: themeColor }}>
              {t('unblockToSend', lang)}
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 px-3 sm:px-4 py-3">
          {/* Sticker Panel */}
          {showStickers && (
            <StickerPanel onSelect={handleStickerSelect} onClose={() => setShowStickers(false)} />
          )}

          <div className="bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-2xl flex items-center gap-2 px-3 sm:px-4 py-2">
            <button onClick={() => imageRef.current?.click()}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all flex-shrink-0">
              <Image size={18} />
            </button>
            <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            <button onClick={() => setShowStickers(!showStickers)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all flex-shrink-0"
              style={showStickers ? { color: themeColor, background: `${themeColor}15` } : {}}>
              <Smile size={18} />
            </button>

            <input
              ref={inputRef}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={t('typeMessage', lang)}
              className="flex-1 bg-transparent text-white text-sm py-2 min-w-0"
              style={{ fontFamily: settings.font }}
            />
            <button
              onClick={handleSend}
              disabled={!text.trim() && !previewImage}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all duration-300 flex-shrink-0
                disabled:opacity-20 hover:scale-105 active:scale-95"
              style={{ background: (text.trim() || previewImage) ? `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)` : 'transparent' }}
            >
              <Send size={18} className="text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Full image viewer */}
      {viewImage && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in cursor-pointer"
          onClick={() => setViewImage(null)}>
          <img src={viewImage} alt="" className="max-w-full max-h-full object-contain rounded-xl animate-bounce-in" />
        </div>
      )}
    </div>
  );
}
