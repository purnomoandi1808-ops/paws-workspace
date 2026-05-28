import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import useAuthStore from '@/stores/authStore';

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password, displayName || email.split('@')[0]);
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-pink-500 mb-4 shadow-glow">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">
            Personal AI <span className="text-accent">Workspace</span>
          </h1>
          <p className="text-text-secondary mt-2">
            {mode === 'login' ? 'Masuk ke workspace Anda' : 'Buat akun baru'}
          </p>
        </div>

        {/* Form card */}
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-sm text-text-secondary mb-1 block">
                  Nama Tampilan
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Andi Purnomo"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl
                    text-text-primary placeholder:text-text-muted
                    focus:outline-none focus:border-accent transition-colors
                  "
                />
              </div>
            )}

            <div>
              <label className="text-sm text-text-secondary mb-1 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl
                    text-text-primary placeholder:text-text-muted
                    focus:outline-none focus:border-accent transition-colors
                  "
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-text-secondary mb-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-12 py-3 bg-background border border-border rounded-xl
                    text-text-primary placeholder:text-text-muted
                    focus:outline-none focus:border-accent transition-colors
                  "
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 border border-red-900/50 rounded-lg px-4 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-accent hover:bg-accent-hover text-white
                font-medium rounded-xl transition-all shadow-glow hover:shadow-lg
                disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2
              "
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memproses...
                </>
              ) : mode === 'login' ? (
                'Masuk'
              ) : (
                'Daftar'
              )}
            </button>
          </form>

          {/* Toggle mode */}
          <div className="mt-6 text-center text-sm text-text-secondary">
            {mode === 'login' ? (
              <p>
                Belum punya akun?{' '}
                <button
                  onClick={() => { setMode('register'); setError(''); }}
                  className="text-accent hover:underline"
                >
                  Daftar sekarang
                </button>
              </p>
            ) : (
              <p>
                Sudah punya akun?{' '}
                <button
                  onClick={() => { setMode('login'); setError(''); }}
                  className="text-accent hover:underline"
                >
                  Masuk di sini
                </button>
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-text-muted mt-6">
          Dengan melanjutkan, Anda menyetujui Syarat & Ketentuan PAWS.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
