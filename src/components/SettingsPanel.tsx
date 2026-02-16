import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { t } from '../i18n';
import { X, Palette, Globe, ShieldOff, Check, Upload } from 'lucide-react';
import type { SettingsTab } from '../types';

const FONTS = ['Inter', 'Poppins', 'Space Grotesk', 'JetBrains Mono'];
const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Russian',
  'Japanese', 'Korean', 'Chinese', 'Italian', 'Portuguese',
  'Arabic', 'Hindi', 'Turkish', 'Dutch', 'Polish',
  'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Czech',
  'Ukrainian', 'Thai', 'Vietnamese', 'Indonesian', 'Filipino',
  'Romanian', 'Hungarian', 'Greek', 'Hebrew', 'Malay',
];

const CHAT_BACKGROUNDS = [
  { id: 'default', label: 'Default Dark', preview: '#0a0a0f' },
  { id: 'starsky', label: '⭐ StarSky', preview: 'linear-gradient(to bottom, #0a0a1a, #0d0d20)' },
  { id: 'aurora', label: '🌌 Aurora', preview: 'linear-gradient(135deg, #0a1628, #1a0a28, #0a2818)' },
  { id: 'ocean', label: '🌊 Deep Ocean', preview: 'linear-gradient(to bottom, #020617, #0c1929)' },
  { id: 'forest', label: '🌲 Forest', preview: 'linear-gradient(to bottom, #030a06, #0a1a0f)' },
  { id: 'sunset', label: '🌅 Sunset', preview: 'linear-gradient(to bottom, #1a0a0a, #0a0a1a)' },
  { id: 'nebula', label: '🔮 Nebula', preview: 'linear-gradient(135deg, #120a20, #200a15)' },
  { id: 'midnight', label: '🌙 Midnight', preview: 'linear-gradient(to bottom, #05051a, #0a0a12)' },
];

const PRESET_COLORS = ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#6366F1', '#F97316', '#14B8A6', '#A855F7', '#F43F5E'];

export function SettingsPanel() {
  const { showSettings, setShowSettings, settings, updateSettings, blockedUsers, unblockUser, users } = useStore();
  const [tab, setTab] = useState<SettingsTab>('customization');
  const [closing, setClosing] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  const [rgbValues, setRgbValues] = useState({ r: 139, g: 92, b: 246 });
  const bgUploadRef = useRef<HTMLInputElement>(null);
  const lang = settings.language;
  const themeColor = settings.themeColor;

  useEffect(() => {
    if (showSettings) setClosing(false);
  }, [showSettings]);

  if (!showSettings && !closing) return null;

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setShowSettings(false);
      setClosing(false);
    }, 300);
  };

  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    return { r, g, b };
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('');
  };

  const openColorPicker = (field: string, currentColor: string) => {
    setShowColorPicker(field);
    setRgbValues(hexToRgb(currentColor));
  };

  const applyColor = (field: string) => {
    const hex = rgbToHex(rgbValues.r, rgbValues.g, rgbValues.b);
    if (field === 'themeColor') {
      updateSettings({ themeColor: hex, particleColor: hex });
    } else {
      updateSettings({ [field]: hex });
    }
    setShowColorPicker(null);
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateSettings({ chatBackground: 'custom', customBgImage: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'customization', label: t('customize', lang), icon: <Palette size={16} /> },
    { id: 'language', label: t('language', lang), icon: <Globe size={16} /> },
    { id: 'blocked', label: t('blocked', lang), icon: <ShieldOff size={16} /> },
  ];

  const isVisible = showSettings && !closing;

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      />
      <div className={`fixed right-0 top-0 bottom-0 w-full max-w-lg z-50 transition-transform duration-300 ease-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full bg-[#0d0d15] border-l border-white/[0.06] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-white/[0.06] flex-shrink-0">
            <h2 className="text-white text-base sm:text-lg font-semibold" style={{ fontFamily: 'Space Grotesk' }}>
              {t('settings', lang)}
            </h2>
            <button onClick={handleClose}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all duration-300">
              <X size={18} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex px-4 sm:px-6 pt-3 sm:pt-4 gap-1.5 sm:gap-2 flex-shrink-0">
            {tabs.map(tb => (
              <button key={tb.id}
                onClick={() => setTab(tb.id)}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-300"
                style={tab === tb.id ? { background: themeColor, color: 'white' } : { color: 'rgba(255,255,255,0.4)' }}
              >
                {tb.icon}
                <span>{tb.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
            {tab === 'customization' && (
              <div className="space-y-5 sm:space-y-6 animate-fade-in">
                {/* Message Colors */}
                <Section title={t('messageColors', lang)}>
                  <ColorRow label={t('yourMessages', lang)} value={settings.myMessageColor}
                    onClick={() => openColorPicker('myMessageColor', settings.myMessageColor)} themeColor={themeColor} lang={lang} />
                  <ColorRow label={t('theirMessages', lang)} value={settings.theirMessageColor}
                    onClick={() => openColorPicker('theirMessageColor', settings.theirMessageColor)} themeColor={themeColor} lang={lang} />
                </Section>

                {/* Gradient */}
                <Section title={t('messageGradient', lang)}>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-sm">{t('enable', lang)}</span>
                    <button
                      onClick={() => updateSettings({ gradientMessages: !settings.gradientMessages })}
                      className="w-12 h-6 rounded-full transition-all duration-300 relative"
                      style={{ background: settings.gradientMessages ? themeColor : 'rgba(255,255,255,0.1)' }}
                    >
                      <div className={`w-[18px] h-[18px] rounded-full bg-white absolute top-[3px] transition-all duration-300 ${
                        settings.gradientMessages ? 'left-[27px]' : 'left-[3px]'
                      }`} />
                    </button>
                  </div>
                  {settings.gradientMessages && (
                    <>
                      <ColorRow label={`${t('gradientColor2', lang)} (${t('yourMessages', lang).toLowerCase()})`} value={settings.myMessageColor2}
                        onClick={() => openColorPicker('myMessageColor2', settings.myMessageColor2)} themeColor={themeColor} lang={lang} />
                      <ColorRow label={`${t('gradientColor2', lang)} (${t('theirMessages', lang).toLowerCase()})`} value={settings.theirMessageColor2}
                        onClick={() => openColorPicker('theirMessageColor2', settings.theirMessageColor2)} themeColor={themeColor} lang={lang} />
                    </>
                  )}
                </Section>

                {/* Theme Color */}
                <Section title={t('themeAccent', lang)}>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map(c => (
                      <button key={c} onClick={() => updateSettings({ themeColor: c, particleColor: c })}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl transition-all duration-300 hover:scale-110 relative"
                        style={{
                          background: c,
                          boxShadow: themeColor === c ? `0 0 16px ${c}60` : 'none',
                          outline: themeColor === c ? '2px solid rgba(255,255,255,0.5)' : 'none',
                          outlineOffset: '2px'
                        }}>
                        {themeColor === c && <Check size={14} className="absolute inset-0 m-auto text-white" />}
                      </button>
                    ))}
                    <button onClick={() => openColorPicker('themeColor', themeColor)}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-white/40 transition-all">
                      <span className="text-white/40 text-lg">+</span>
                    </button>
                  </div>
                </Section>

                {/* Particle Color */}
                <Section title={t('particleColor', lang)}>
                  <ColorRow label={t('particleColor', lang)} value={settings.particleColor}
                    onClick={() => openColorPicker('particleColor', settings.particleColor)} themeColor={themeColor} lang={lang} />
                </Section>

                {/* Font */}
                <Section title={t('font', lang)}>
                  <div className="grid grid-cols-2 gap-2">
                    {FONTS.map(f => (
                      <button key={f}
                        onClick={() => updateSettings({ font: f })}
                        className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm transition-all duration-300"
                        style={settings.font === f ? { background: themeColor, color: 'white' } : {
                          background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.5)'
                        }}
                      >
                        <span style={{ fontFamily: f }}>{f}</span>
                      </button>
                    ))}
                  </div>
                </Section>

                {/* Chat Background */}
                <Section title={t('chatBackground', lang)}>
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    {CHAT_BACKGROUNDS.map(bg => (
                      <button key={bg.id}
                        onClick={() => updateSettings({ chatBackground: bg.id, customBgImage: null })}
                        className="h-20 sm:h-24 rounded-xl overflow-hidden relative transition-all duration-300 hover:scale-105"
                        style={{
                          background: bg.preview,
                          outline: settings.chatBackground === bg.id ? `2px solid ${themeColor}` : 'none',
                          outlineOffset: '2px'
                        }}>
                        <span className="absolute bottom-1.5 sm:bottom-2 left-1.5 sm:left-2 text-white/60 text-[9px] sm:text-[10px]">{bg.label}</span>
                        {settings.chatBackground === bg.id && (
                          <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: themeColor }}>
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                    <button
                      onClick={() => bgUploadRef.current?.click()}
                      className="h-20 sm:h-24 rounded-xl overflow-hidden relative transition-all duration-300 hover:scale-105 border border-dashed border-white/10 flex flex-col items-center justify-center gap-1"
                      style={{
                        background: settings.chatBackground === 'custom' && settings.customBgImage
                          ? `url(${settings.customBgImage}) center/cover` : 'rgba(255,255,255,0.02)',
                        outline: settings.chatBackground === 'custom' ? `2px solid ${themeColor}` : 'none',
                        outlineOffset: '2px'
                      }}
                    >
                      {!(settings.chatBackground === 'custom' && settings.customBgImage) && (
                        <>
                          <Upload size={16} className="text-white/30" />
                          <span className="text-white/30 text-[9px] sm:text-[10px]">{t('customBackground', lang)}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <input ref={bgUploadRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
                </Section>
              </div>
            )}

            {tab === 'language' && (
              <div className="space-y-1.5 sm:space-y-2 animate-fade-in">
                {LANGUAGES.map(lng => (
                  <button key={lng}
                    onClick={() => updateSettings({ language: lng })}
                    className="w-full flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all duration-300"
                    style={settings.language === lng ? { background: themeColor, color: 'white' } : {
                      background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.6)'
                    }}
                  >
                    <span className="text-xs sm:text-sm">{lng}</span>
                    {settings.language === lng && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}

            {tab === 'blocked' && (
              <div className="space-y-2 sm:space-y-3 animate-fade-in">
                {blockedUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <ShieldOff size={40} className="text-white/10 mx-auto mb-3" />
                    <p className="text-white/30 text-sm">{t('noBlockedUsers', lang)}</p>
                  </div>
                ) : (
                  blockedUsers.map(uid => {
                    const u = users[uid];
                    if (!u) return null;
                    return (
                      <div key={uid} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 sm:p-4 flex items-center justify-between animate-slide-up">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden flex-shrink-0"
                            style={{ background: u.avatar ? 'transparent' : `linear-gradient(135deg, ${themeColor}, ${themeColor}80)` }}>
                            {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" alt="" /> :
                              <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">{u.nickname[0]}</div>}
                          </div>
                          <div>
                            <p className="text-white text-xs sm:text-sm font-medium">{u.nickname}</p>
                            <p className="text-white/40 text-[10px] sm:text-xs">@{u.username}</p>
                          </div>
                        </div>
                        <button onClick={() => unblockUser(uid)}
                          className="px-3 py-1.5 rounded-lg text-xs transition-all duration-300 hover:brightness-110"
                          style={{ background: `${themeColor}30`, color: themeColor }}>
                          {t('unblock', lang)}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RGB Color Picker Modal */}
      {showColorPicker && (
        <>
          <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setShowColorPicker(null)} />
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={() => setShowColorPicker(null)}>
            <div className="w-full max-w-xs bg-[#16162a] rounded-3xl border border-white/[0.08] p-5 sm:p-6 animate-bounce-in" onClick={e => e.stopPropagation()}>
              <h3 className="text-white text-sm font-semibold mb-4">{t('colorPicker', lang)}</h3>

              <div className="w-full h-20 rounded-2xl mb-5 transition-colors duration-200"
                style={{ background: rgbToHex(rgbValues.r, rgbValues.g, rgbValues.b) }} />

              <div className="space-y-4">
                {(['r', 'g', 'b'] as const).map(channel => (
                  <div key={channel} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-white/40 text-xs uppercase font-medium">
                        {channel === 'r' ? 'Red' : channel === 'g' ? 'Green' : 'Blue'}
                      </span>
                      <span className="text-white/60 text-xs font-mono">{rgbValues[channel]}</span>
                    </div>
                    <input
                      type="range" min="0" max="255"
                      value={rgbValues[channel]}
                      onChange={e => setRgbValues(prev => ({ ...prev, [channel]: parseInt(e.target.value) }))}
                      className="w-full h-2 rounded-full cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, ${
                          channel === 'r' ? `rgb(0,${rgbValues.g},${rgbValues.b}), rgb(255,${rgbValues.g},${rgbValues.b})` :
                          channel === 'g' ? `rgb(${rgbValues.r},0,${rgbValues.b}), rgb(${rgbValues.r},255,${rgbValues.b})` :
                          `rgb(${rgbValues.r},${rgbValues.g},0), rgb(${rgbValues.r},${rgbValues.g},255)`
                        })`,
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2">
                <span className="text-white/30 text-xs">HEX:</span>
                <span className="text-white/70 text-xs font-mono">{rgbToHex(rgbValues.r, rgbValues.g, rgbValues.b)}</span>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {PRESET_COLORS.map(c => (
                  <button key={c} onClick={() => setRgbValues(hexToRgb(c))}
                    className="w-7 h-7 rounded-lg hover:scale-110 transition-transform" style={{ background: c }} />
                ))}
              </div>

              <div className="flex gap-2 mt-5">
                <button onClick={() => setShowColorPicker(null)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 text-white/50 text-sm hover:bg-white/10 transition-all">
                  {t('cancel', lang)}
                </button>
                <button onClick={() => applyColor(showColorPicker)}
                  className="flex-1 py-2.5 rounded-xl text-white text-sm font-medium transition-all hover:brightness-110"
                  style={{ background: themeColor }}>
                  {t('apply', lang)}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5 sm:space-y-3">
      <h3 className="text-white/30 text-[10px] uppercase tracking-widest">{title}</h3>
      {children}
    </div>
  );
}

function ColorRow({ label, value, onClick, themeColor, lang }: { label: string; value: string; onClick: () => void; themeColor: string; lang: string }) {
  return (
    <div className="flex items-center justify-between bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5 sm:p-3">
      <span className="text-white/60 text-xs sm:text-sm">{label}</span>
      <button onClick={onClick} className="flex items-center gap-2 group">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-white/10 transition-transform duration-200 group-hover:scale-110"
          style={{ background: value }} />
        <span className="text-xs transition-colors duration-200" style={{ color: themeColor }}>{t('edit', lang)}</span>
      </button>
    </div>
  );
}
