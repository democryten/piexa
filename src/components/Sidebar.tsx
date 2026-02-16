import { useState } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { GiftMiniIcon } from './GiftModel';
import { Search, Settings, MessageCircle } from 'lucide-react';

export function Sidebar() {
  const {
    users, currentUserId, chats, settings, activeChatId,
    setActiveChat, setShowSettings, setShowProfile,
    searchUsers, startChat, getChatPartner, getUnreadCount
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<ReturnType<typeof searchUsers>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const lang = settings.language;
  const themeColor = settings.themeColor;

  const currentUser = currentUserId ? users[currentUserId] : null;

  const sortedChats = Object.values(chats)
    .filter(c => c.participants.includes(currentUserId!))
    .sort((a, b) => {
      const aTime = a.lastMessage?.timestamp || a.createdAt;
      const bTime = b.lastMessage?.timestamp || b.createdAt;
      return bTime - aTime;
    });

  const handleSearch = (q: string) => {
    setSearchText(q);
    if (q.trim()) {
      setIsSearching(true);
      setSearchResults(searchUsers(q));
    } else {
      setIsSearching(false);
      setSearchResults([]);
    }
  };

  const handleSearchSelect = (userId: string) => {
    const chatId = startChat(userId);
    setActiveChat(chatId);
    setSearchText('');
    setIsSearching(false);
    setSearchResults([]);
  };

  const getUserDisplayGifts = (user: { gifts: import('../types').Gift[]; displayGifts?: string[] }) => {
    const displayIds = user.displayGifts || [];
    return user.gifts.filter(g => displayIds.includes(g.id)).slice(0, 4);
  };

  const renderAvatar = (u: typeof currentUser, size: 'sm' | 'md' = 'md', clickable = true) => {
    if (!u) return null;
    const displayGifts = getUserDisplayGifts(u);
    const dim = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12';
    const textSize = size === 'sm' ? 'text-sm' : 'text-base';

    return (
      <div className="relative flex-shrink-0">
        <div className={`${dim} rounded-xl overflow-hidden transition-transform duration-300 ${clickable ? 'group-hover:scale-105' : ''}`}
          style={{ background: u.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
          {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" alt="" /> :
            <div className={`w-full h-full flex items-center justify-center text-white font-bold ${textSize}`}>
              {u.nickname[0].toUpperCase()}
            </div>}
        </div>
        {/* Online indicator */}
        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0b0b13]`}
          style={{ background: u.online ? themeColor : 'rgba(255,255,255,0.2)',
            boxShadow: u.online ? `0 0 6px ${themeColor}80` : 'none' }} />
        {/* Gift badges near PFP */}
        {displayGifts.length > 0 && (
          <div className="absolute -top-1 -right-1 flex flex-col gap-0.5">
            {displayGifts.slice(0, 2).map(g => (
              <GiftMiniIcon key={g.id} gift={g} />
            ))}
          </div>
        )}
        {displayGifts.length > 2 && (
          <div className="absolute -bottom-1 -left-1 flex flex-col gap-0.5">
            {displayGifts.slice(2, 4).map(g => (
              <GiftMiniIcon key={g.id} gift={g} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`w-full md:w-80 lg:w-96 h-full flex flex-col bg-[#0b0b13] border-r border-white/[0.04]
      ${activeChatId ? 'hidden md:flex' : 'flex'}`}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-4 flex-shrink-0">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setShowProfile(true)}>
          {currentUser && renderAvatar(currentUser, 'sm')}
          <div className="hidden sm:block">
            <p className="text-white text-sm font-semibold group-hover:opacity-80 transition-opacity">{currentUser?.nickname}</p>
            <p className="text-white/30 text-xs">@{currentUser?.username}</p>
          </div>
        </div>

        <button onClick={() => setShowSettings(true)}
          className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-white/40
            hover:text-white hover:bg-white/[0.06] transition-all duration-300 hover:rotate-90 hover:border-white/[0.12]">
          <Settings size={18} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 sm:px-4 mb-3 flex-shrink-0">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            value={searchText}
            onChange={e => handleSearch(e.target.value)}
            placeholder={t('searchUsers', lang)}
            className="w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-white text-sm
              placeholder:text-white/20 transition-all duration-300 focus:bg-white/[0.05]"
            style={{ fontFamily: settings.font, borderColor: searchText ? `${themeColor}30` : undefined }}
          />
        </div>
      </div>

      {/* Search Results */}
      {isSearching && (
        <div className="px-3 sm:px-4 mb-3 animate-slide-up flex-shrink-0">
          <p className="text-white/20 text-[10px] uppercase tracking-widest px-2 mb-2">{t('searchResults', lang)}</p>
          {searchResults.length === 0 ? (
            <p className="text-white/20 text-sm px-2 py-4 text-center">{t('noUsersFound', lang)}</p>
          ) : (
            <div className="space-y-1">
              {searchResults.map(u => (
                <button key={u.id}
                  onClick={() => handleSearchSelect(u.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-all duration-200 group">
                  {renderAvatar(u, 'sm', false)}
                  <div className="text-left min-w-0">
                    <p className="text-white text-sm font-medium truncate group-hover:opacity-80 transition-opacity">{u.nickname}</p>
                    <p className="text-white/30 text-xs truncate">@{u.username}</p>
                  </div>
                  {u.gifts.length > 0 && (
                    <span className="text-[10px] text-white/20 ml-auto flex-shrink-0">🎁 {u.gifts.length}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-2 sm:px-3">
        {!isSearching && sortedChats.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center mb-4 animate-float">
              <MessageCircle size={28} className="text-white/10" />
            </div>
            <p className="text-white/20 text-sm">{t('noConversations', lang)}</p>
            <p className="text-white/10 text-xs mt-1">{t('searchToStart', lang)}</p>
          </div>
        )}

        {!isSearching && sortedChats.map((chat, i) => {
          const partner = getChatPartner(chat.id);
          if (!partner) return null;
          const unread = getUnreadCount(chat.id);
          const isActive = activeChatId === chat.id;

          return (
            <button key={chat.id}
              onClick={() => setActiveChat(chat.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl mb-1 transition-all duration-300 group
                animate-slide-up ${isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'}`}
              style={{ animationDelay: `${i * 40}ms` }}>

              {renderAvatar(partner, 'md', false)}

              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-medium truncate transition-colors ${
                    isActive ? 'text-white' : 'text-white/80 group-hover:text-white'
                  }`}>{partner.nickname}</p>
                  {chat.lastMessage && (
                    <span className="text-white/20 text-[10px] flex-shrink-0 ml-2">
                      {new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-white/30 text-xs truncate pr-2">
                    {chat.lastMessage
                      ? `${chat.lastMessage.senderId === currentUserId ? t('you', lang) + ': ' : ''}${chat.lastMessage.sticker ? '🖼 ' + t('sticker', lang) : ''}${chat.lastMessage.image ? '📷 ' + t('photo', lang) : ''}${chat.lastMessage.text}`
                      : t('noMessages', lang).replace(' 👋', '')}
                  </p>
                  {unread > 0 && (
                    <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center text-[10px] font-bold text-white animate-bounce-in"
                      style={{ background: themeColor }}>
                      {unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
