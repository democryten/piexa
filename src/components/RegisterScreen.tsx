import { useState } from 'react';
import { useStore } from '../store';
import { StarField } from './StarField';

export function RegisterScreen() {
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const register = useStore(s => s.register);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const err = register(nickname, username);
      if (err) { setError(err); setLoading(false); }
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-[#07070d] flex items-center justify-center overflow-hidden">
      <StarField variant="stars" color="#8B5CF6" count={120} />

      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] animate-float" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-indigo-600/8 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 w-full max-w-md px-6 animate-slide-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 mb-6 animate-pulse-glow">
            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <circle cx="9" cy="10" r="1" fill="currentColor" />
              <circle cx="12" cy="10" r="1" fill="currentColor" />
              <circle cx="15" cy="10" r="1" fill="currentColor" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
            Piexa
          </h1>
          <p className="text-white/40 mt-2 text-sm">Connect. Express. Create.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-white/50 text-xs font-medium uppercase tracking-wider pl-1">Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="Your display name (min 4 chars)"
              className="w-full px-5 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white
                placeholder:text-white/20 transition-all duration-300
                focus:border-violet-500/50 focus:bg-white/[0.06] focus:shadow-[0_0_30px_rgba(139,92,246,0.1)]"
              minLength={4}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-white/50 text-xs font-medium uppercase tracking-wider pl-1">Username</label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30">@</span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="unique_username (min 4 chars)"
                className="w-full pl-10 pr-5 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white
                  placeholder:text-white/20 transition-all duration-300
                  focus:border-violet-500/50 focus:bg-white/[0.06] focus:shadow-[0_0_30px_rgba(139,92,246,0.1)]"
                minLength={4}
                required
              />
            </div>
          </div>

          {error && (
            <div className="animate-slide-up px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold
              transition-all duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.3)] hover:scale-[1.02]
              active:scale-[0.98] disabled:opacity-50 relative overflow-hidden group"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Creating account...</span>
              </div>
            ) : (
              <>
                <span className="relative z-10">Join Piexa</span>
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-white/20 text-xs mt-8">
          By joining, you agree to create something beautiful ✨
        </p>
      </div>
    </div>
  );
}
