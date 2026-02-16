import { useState, useRef } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { X, Plus, Trash2, Smile } from 'lucide-react';

const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉',
  '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛',
  '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨',
  '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😮‍💨', '🤥', '😌',
  '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🥵',
  '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐',
  '😕', '😟', '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧',
  '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓',
  '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀',
  '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖', '😺', '😸',
  '👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞',
  '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '👍', '👎',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
  '💕', '💞', '💓', '💗', '💖', '💘', '💝', '🔥', '⭐', '🌟',
  '✨', '💫', '🎉', '🎊', '🎁', '🎈', '🎀', '🎂', '🍰', '🧁',
];

interface Props {
  onSelect: (data: string, type: 'emoji' | 'sticker') => void;
  onClose: () => void;
}

export function StickerPanel({ onSelect, onClose }: Props) {
  const { users, currentUserId, settings, addStickerPack, addStickerToPack, deleteStickerPack } = useStore();
  const user = currentUserId ? users[currentUserId] : null;
  const [tab, setTab] = useState<'emoji' | 'stickers'>('emoji');
  const [creating, setCreating] = useState(false);
  const [packName, setPackName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [addToPackId, setAddToPackId] = useState<string | null>(null);
  const themeColor = settings.themeColor;
  const lang = settings.language;

  const handleCreatePack = () => {
    if (packName.trim().length < 2) return;
    addStickerPack(packName.trim());
    setPackName('');
    setCreating(false);
  };

  const handleStickerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !addToPackId) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      addStickerToPack(addToPackId, { image: ev.target?.result as string });
      setAddToPackId(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const packs = user?.stickerPacks || [];

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 z-50 animate-slide-up">
      <div className="mx-2 bg-[#12121e] border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl max-h-80">
        {/* Tabs */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06]">
          <div className="flex gap-1">
            <button
              onClick={() => setTab('emoji')}
              className="px-3 py-1.5 rounded-lg text-xs transition-all"
              style={tab === 'emoji' ? { background: themeColor, color: 'white' } : { color: 'rgba(255,255,255,0.4)' }}
            >
              <Smile size={14} className="inline mr-1" /> {t('emoji', lang)}
            </button>
            <button
              onClick={() => setTab('stickers')}
              className="px-3 py-1.5 rounded-lg text-xs transition-all"
              style={tab === 'stickers' ? { background: themeColor, color: 'white' } : { color: 'rgba(255,255,255,0.4)' }}
            >
              🖼 {t('stickers', lang)}
            </button>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all">
            <X size={14} />
          </button>
        </div>

        <div className="overflow-y-auto max-h-60 p-2">
          {tab === 'emoji' ? (
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-0.5">
              {EMOJI_LIST.map((emoji, i) => (
                <button
                  key={i}
                  onClick={() => onSelect(emoji, 'emoji')}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-xl hover:bg-white/10 transition-all hover:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Create pack button */}
              {!creating ? (
                <button
                  onClick={() => setCreating(true)}
                  className="w-full py-2 rounded-xl border border-dashed border-white/10 text-white/30 text-xs hover:border-white/20 hover:text-white/50 transition-all flex items-center justify-center gap-1"
                >
                  <Plus size={14} /> {t('createStickerPack', lang)}
                </button>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={packName}
                    onChange={e => setPackName(e.target.value)}
                    placeholder={t('packName', lang)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs"
                    autoFocus
                    onKeyDown={e => e.key === 'Enter' && handleCreatePack()}
                  />
                  <button onClick={handleCreatePack} className="px-3 py-2 rounded-xl text-xs text-white" style={{ background: themeColor }}>
                    {t('save', lang)}
                  </button>
                  <button onClick={() => setCreating(false)} className="px-2 py-2 rounded-xl text-xs text-white/40 hover:text-white/60">
                    <X size={14} />
                  </button>
                </div>
              )}

              {packs.length === 0 && !creating && (
                <p className="text-white/20 text-xs text-center py-4">{t('noStickerPacks', lang)}</p>
              )}

              {packs.map(pack => (
                <div key={pack.id} className="bg-white/[0.03] rounded-xl p-2">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-white/50 text-xs font-medium">{pack.name}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => { setAddToPackId(pack.id); fileRef.current?.click(); }}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-all"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        onClick={() => deleteStickerPack(pack.id)}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {pack.stickers.map(sticker => (
                      <button
                        key={sticker.id}
                        onClick={() => onSelect(sticker.image, 'sticker')}
                        className="aspect-square rounded-lg overflow-hidden hover:scale-110 transition-transform bg-white/[0.03] hover:bg-white/10"
                      >
                        <img src={sticker.image} alt="" className="w-full h-full object-contain p-1" />
                      </button>
                    ))}
                    {pack.stickers.length === 0 && (
                      <p className="col-span-5 text-white/15 text-[10px] text-center py-3">{t('addSticker', lang)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleStickerUpload} />
    </div>
  );
}
