import { useState, useEffect } from 'react';
import { listModels, testOllamaConnection } from '@/lib/ollama';
import useSettingsStore from '@/stores/settingsStore';
import {
  Palette,
  Bot,
  Type,
  Check,
  Moon,
  Sun,
  Monitor,
  Thermometer,
  Wifi,
  WifiOff,
  Loader2,
} from 'lucide-react';

function SettingsPage() {
  const settings = useSettingsStore();
  const [localTheme, setLocalTheme] = useState(settings.theme);
  const [localFontSize, setLocalFontSize] = useState(settings.fontSize);
  const [ollamaModels, setOllamaModels] = useState([]);
  const [ollamaConnected, setOllamaConnected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Fetch Ollama models + test connection
    async function init() {
      const [models, conn] = await Promise.all([
        listModels(),
        testOllamaConnection(),
      ]);
      setOllamaModels(models);
      setOllamaConnected(conn.ok);
      setLoading(false);
    }
    init();
  }, []);

  const handleSave = () => {
    useSettingsStore.getState().setTheme(localTheme);
    useSettingsStore.getState().setFontSize(localFontSize);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleModelChange = (modelId) => {
    useSettingsStore.getState().setAiModel(modelId);
  };

  const handleTempChange = (val) => {
    useSettingsStore.getState().setTemperature(parseFloat(val));
  };

  const themes = [
    { id: 'dark', label: 'Dark', icon: Moon, color: 'from-gray-700 to-gray-900' },
    { id: 'light', label: 'Light', icon: Sun, color: 'from-gray-100 to-gray-300' },
    { id: 'system', label: 'System', icon: Monitor, color: 'from-blue-500 to-purple-600' },
  ];

  // Show Ollama models if available, otherwise show defaults
  const models = ollamaModels.length > 0
    ? ollamaModels.map((m) => ({
        id: m.name,
        label: m.name,
        desc: `${(m.size / 1e9).toFixed(1)}GB · ${m.details?.parameter_size || '?'} · ${m.details?.quantization_level || '?'}`,
      }))
    : [
        { id: 'qwen3.6:27b', label: 'Qwen 3.6 (27B)', desc: 'Default — Fast & Smart' },
        { id: 'llama3.3:70b', label: 'Llama 3.3 (70B)', desc: 'Powerful reasoning' },
      ];

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2">Settings</h1>
          <p className="text-text-secondary text-sm">
            Sesuaikan tampilan dan perilaku workspace Anda.
          </p>
        </div>

        {/* Ollama Connection Status */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Wifi className="w-5 h-5 text-accent" />
            Koneksi Ollama
          </h2>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {loading ? (
                  <Loader2 className="w-5 h-5 text-accent animate-spin" />
                ) : ollamaConnected ? (
                  <Wifi className="w-5 h-5 text-green-400" />
                ) : (
                  <WifiOff className="w-5 h-5 text-red-400" />
                )}
                <div>
                  <p className="text-text-primary font-medium">
                    {loading ? 'Testing...' : ollamaConnected ? 'Connected' : 'Disconnected'}
                  </p>
                  <p className="text-xs text-text-muted">
                    {ollamaConnected
                      ? `${ollamaModels.length} model tersedia`
                      : 'Pastikan cloudflared tunnel berjalan'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Theme */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Palette className="w-5 h-5 text-accent" />
            Tampilan
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t) => {
              const Icon = t.icon;
              const active = localTheme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setLocalTheme(t.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-center
                    ${active
                      ? 'border-accent bg-accent-glow'
                      : 'border-border bg-surface hover:border-text-muted'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 mx-auto mb-2 ${active ? 'text-accent' : 'text-text-secondary'}`} />
                  <span className="text-sm text-text-primary">{t.label}</span>
                  {active && <Check className="w-4 h-4 text-accent mx-auto mt-1" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* AI Model */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Bot className="w-5 h-5 text-accent" />
            Model AI
          </h2>
          <div className="space-y-2">
            {models.map((m) => {
              const active = settings.aiModel === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleModelChange(m.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all
                    ${active
                      ? 'border-accent bg-accent-glow'
                      : 'border-border bg-surface hover:border-text-muted'
                    }
                  `}
                >
                  <div className="text-left">
                    <p className="text-text-primary font-medium">{m.label}</p>
                    <p className="text-sm text-text-muted">{m.desc}</p>
                  </div>
                  {active && <Check className="w-5 h-5 text-accent flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Temperature */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Thermometer className="w-5 h-5 text-accent" />
            Temperature
          </h2>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-text-muted">Kreativitas response</span>
              <span className="text-lg font-mono text-accent">{settings.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => handleTempChange(e.target.value)}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-xs text-text-muted mt-1">
              <span>Presisi</span>
              <span>Kreatif</span>
            </div>
          </div>
        </section>

        {/* Font Size */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Type className="w-5 h-5 text-accent" />
            Ukuran Teks
          </h2>
          <div className="flex items-center gap-4 bg-surface border border-border rounded-xl p-4">
            <button
              onClick={() => setLocalFontSize(Math.max(12, localFontSize - 1))}
              className="w-8 h-8 rounded-lg bg-surface-hover hover:bg-surface-raised
                flex items-center justify-center text-text-primary transition-colors
              "
            >
              A-
            </button>
            <div className="flex-1 text-center">
              <span className="text-2xl font-mono">{localFontSize}px</span>
              <p className="text-xs text-text-muted mt-1" style={{ fontSize: `${localFontSize}px` }}>
                Contoh preview teks
              </p>
            </div>
            <button
              onClick={() => setLocalFontSize(Math.min(24, localFontSize + 1))}
              className="w-8 h-8 rounded-lg bg-surface-hover hover:bg-surface-raised
                flex items-center justify-center text-text-primary transition-colors
              "
            >
              A+
            </button>
          </div>
        </section>

        {/* Save */}
        <button
          onClick={handleSave}
          className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2
            ${saved
              ? 'bg-green-600 text-white'
              : 'bg-accent hover:bg-accent-hover text-white shadow-glow'
            }
          `}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Tersimpan!
            </>
          ) : (
            'Simpan Perubahan'
          )}
        </button>
      </div>
    </div>
  );
}

export default SettingsPage;
