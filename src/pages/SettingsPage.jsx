import { useState } from 'react';
import {
  Palette,
  Bot,
  Type,
  Check,
  Bell,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';

function SettingsPage() {
  const [theme, setTheme] = useState('dark');
  const [model, setModel] = useState('qwen3.6:27b');
  const [fontSize, setFontSize] = useState(16);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const themes = [
    { id: 'dark', label: 'Dark', icon: Moon, color: 'from-gray-700 to-gray-900' },
    { id: 'light', label: 'Light', icon: Sun, color: 'from-gray-100 to-gray-300' },
    { id: 'system', label: 'System', icon: Monitor, color: 'from-blue-500 to-purple-600' },
  ];

  const models = [
    { id: 'qwen3.6:27b', label: 'Qwen 3.6 (27B)', desc: 'Default — Fast & Smart' },
    { id: 'llama3.3:70b', label: 'Llama 3.3 (70B)', desc: 'Powerful reasoning' },
    { id: 'mistral:7b', label: 'Mistral (7B)', desc: 'Lightweight & quick' },
    { id: 'gpt-4o', label: 'GPT-4o', desc: 'OpenAI (requires API key)' },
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

        {/* Theme */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Palette className="w-5 h-5 text-accent" />
            Tampilan
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t) => {
              const Icon = t.icon;
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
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
              const active = model === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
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

        {/* Font Size */}
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Type className="w-5 h-5 text-accent" />
            Ukuran Teks
          </h2>
          <div className="flex items-center gap-4 bg-surface border border-border rounded-xl p-4">
            <button
              onClick={() => setFontSize(Math.max(12, fontSize - 1))}
              className="w-8 h-8 rounded-lg bg-surface-hover hover:bg-surface-raised
                flex items-center justify-center text-text-primary transition-colors
              "
            >
              A-
            </button>
            <div className="flex-1 text-center">
              <span className="text-2xl font-mono">{fontSize}px</span>
              <p className="text-xs text-text-muted mt-1" style={{ fontSize: `${fontSize}px` }}>
                Contoh preview teks
              </p>
            </div>
            <button
              onClick={() => setFontSize(Math.min(24, fontSize + 1))}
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
