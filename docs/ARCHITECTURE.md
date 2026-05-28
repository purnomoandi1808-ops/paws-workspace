# 🏗️ PERSONAL AI WEB WORKSPACE — ARCHITECTURE BLUEPRINT

> **Kode Nama**: PAWS (Personal AI Web Workspace)
> **Visi**: Menggantikan interaksi Telegram dengan Web App mandiri ber-UI/UX premium setara ChatGPT/Claude
> **Tanggal Blueprint**: 2026-05-27
> **Arsitek**: AeroXlaw (AndiieClaw)

---

## 1. GAMBAR BESAR

```
┌─────────────────────────────────────────────────────────────┐
│                      USER BROWSER                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              React SPA (Vite + Tailwind)              │  │
│  │  ┌─────────────┐  ┌───────────────────────────────┐  │  │
│  │  │   SIDEBAR   │  │        MAIN CHAT AREA         │  │  │
│  │  │             │  │                               │  │  │
│  │  │ ● New Chat  │  │  ┌─────────────────────────┐  │  │  │
│  │  │ ● Sesi A    │  │  │  Chat Messages (scroll)  │  │  │  │
│  │  │ ● Sesi B    │  │  │  - User bubbles          │  │  │  │
│  │  │ ● Sesi C    │  │  │  - AI bubbles (stream)   │  │  │  │
│  │  │  ...        │  │  └─────────────────────────┘  │  │  │
│  │  │ [Search]    │  │                               │  │  │
│  │  │ [Settings]  │  │  ┌─────────────────────────┐  │  │  │
│  │  └─────────────┘  │  │  Input Bar (textarea)    │  │  │  │
│  │                    │  │  + Attach + Send btn     │  │  │  │
│  │                    │  └─────────────────────────┘  │  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND LAYER                            │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │  API Routes    │  │   Ollama/Live  │  │   Task/Job   │  │
│  │  (/api/chat)   │  │   Proxy Layer  │  │   Queue      │  │
│  │  (/api/sessions)│ │  (/api/proxy)  │  │  (cron mgr)  │  │
│  │  (/api/auth)   │  │                │  │              │  │
│  └────────────────┘  └────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   DATA LAYER                                │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │   Supabase     │  │   Local FS     │  │   Object     │  │
│  │   (PostgreSQL) │  │   (workspace)  │  │   Storage    │  │
│  │   - sessions   │  │   (files)      │  │   (assets)   │  │
│  │   - messages   │  │                │  │              │  │
│  │   - users      │  │                │  │              │  │
│  └────────────────┘  └────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. TECH STACK DETAIL

| Layer | Teknologi | Alasan |
|-------|-----------|--------|
| **Frontend** | React 19 + Vite 6 | Cepat, modern, HMR instan |
| **Styling** | Tailwind CSS 4 + Dark Mode native | Konsisten dengan ekosistem Warung IT |
| **State** | Zustand | Ringan, tanpa boilerplate Redux |
| **Routing** | React Router DOM v7 | SPA routing untuk sesi & halaman |
| **Database** | Supabase (PostgreSQL) | Realtime, auth built-in, serverless |
| **Auth** | Supabase Auth (Email/Pass + OAuth) | Siap produksi, aman |
| **Realtime** | Supabase Realtime + Server-Sent Events | Streaming response tanpa polling |
| **AI Proxy** | Node.js API Routes (Vite plugin) | Bridge antara frontend ↔ Ollama/OpenClaw |
| **Deploy** | Vercel (frontend) + Supabase Cloud | Zero-config, auto-deploy dari Git |
| **Markdown** | react-markdown + remarkGfm | Render kode, tabel, formatting AI |
| **Code Highlight** | SyntaxHighlighter / PrismJS | Kode AI terlihat cantik |

---

## 3. STRUKTUR FOLDER

```
personal-ai-workspace/
├── .env.example                    # Template variabel lingkungan
├── .gitignore
├── supabase/
│   ├── config.toml                 # Konfigurasi Supabase lokal
│   └── migrations/
│       └── 001_initial_schema.sql  # Skema database awal
├── docs/
│   └── ARCHITECTURE.md             # Dokumentasi arsitektur (file ini)
├── public/
│   ├── favicon.svg
│   └── manifest.json               # PWA manifest (opsional)
├── src/
│   ├── main.jsx                    # Entry point
│   ├── App.jsx                     # Root app + Router
│   ├── index.css                   # Global styles + Tailwind
│   │
│   ├── components/                 # UI Components
│   │   ├── common/                 # Komponen shared
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── Toast.jsx
│   │   ├── chat/                   # Komponen chat
│   │   │   ├── ChatWindow.jsx      # Container utama chat
│   │   │   ├── MessageBubble.jsx   # Bubble pesan (user/AI)
│   │   │   ├── MessageList.jsx     # List + scroll pesan
│   │   │   ├── ChatInput.jsx       # Textarea + tombol kirim
│   │   │   ├── StreamingText.jsx   # Efek teks mengalir
│   │   │   └── MarkdownRenderer.jsx# Render markdown AI
│   │   ├── layout/                 # Layout
│   │   │   ├── AppLayout.jsx       # Wrapper sidebar + main
│   │   │   ├── Sidebar.jsx         # Sidebar navigasi
│   │   │   ├── SidebarSession.jsx  # Item sesi di sidebar
│   │   │   └── Header.jsx          # Header atas (opsional)
│   │   └── auth/                   # Autentikasi
│   │       ├── LoginModal.jsx
│   │       ├── RegisterModal.jsx
│   │       └── AuthGuard.jsx
│   │
│   ├── pages/                      # Halaman/rute
│   │   ├── ChatPage.jsx            # Halaman chat utama
│   │   ├── LoginPage.jsx           # Halaman login
│   │   ├── SettingsPage.jsx        # Pengaturan
│   │   └── NotFoundPage.jsx        # 404
│   │
│   ├── stores/                     # State management (Zustand)
│   │   ├── chatStore.jsx           # State chat aktif
│   │   ├── sessionStore.jsx        # State daftar sesi
│   │   ├── uiStore.jsx             # State UI (sidebar, tema)
│   │   └── authStore.jsx           # State autentikasi
│   │
│   ├── lib/                        # Utility + library wrapper
│   │   ├── supabase/
│   │   │   ├── client.jsx          # Supabase browser client
│   │   │   ├── server.jsx          # Supabase server client
│   │   │   └── realtime.jsx        # Realtime subscription
│   │   ├── api/
│   │   │   ├── chat.ts             # API call ke /api/chat
│   │   │   ├── session.ts          # API call ke /api/sessions
│   │   │   └── streaming.ts        # SSE handler untuk streaming
│   │   └── utils.ts                # Helper functions
│   │
│   └── hooks/                      # Custom React hooks
│       ├── useChat.ts              # Hook untuk chat logic
│       ├── useSession.ts           # Hook untuk session management
│       ├── useStreaming.ts         # Hook untuk streaming text
│       └── useAuth.ts              # Hook untuk auth
│
├── server/                         # Backend API (Vite plugin / Node)
│   ├── api/
│   │   ├── chat.js                 # POST /api/chat — kirim pesan
│   │   ├── sessions.js             # GET/POST /api/sessions
│   │   └── proxy.js                # Proxy ke Ollama/OpenClaw
│   └── index.js                    # Server entry
│
├── vire.config.js                  # Vite konfigurasi
├── tailwind.config.js              # Tailwind konfigurasi
├── postcss.config.js               # PostCSS konfigurasi
└── package.json                    # Dependensi
```

---

## 4. DATABASE SCHEMA (Supabase / PostgreSQL)

### Tabel: `profiles`
```sql
id              UUID PRIMARY KEY (FK → auth.users)
email           TEXT
display_name    TEXT
avatar_url      TEXT
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### Tabel: `sessions`
```sql
id              UUID PRIMARY KEY
user_id         UUID FK → profiles.id
title           TEXT DEFAULT 'New Chat'
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
is_pinned       BOOLEAN DEFAULT false
```

### Tabel: `messages`
```sql
id              UUID PRIMARY KEY
session_id      UUID FK → sessions.id (ON DELETE CASCADE)
role            TEXT CHECK (role IN ('user', 'assistant', 'system'))
content         TEXT
metadata        JSONB DEFAULT '{}'
created_at      TIMESTAMPTZ DEFAULT now()
```

### Tabel: `settings`
```sql
id              UUID PRIMARY KEY
user_id         UUID FK → profiles.id (UNIQUE)
theme           TEXT DEFAULT 'dark'
model           TEXT DEFAULT 'qwen3.6:27b'
temperature     FLOAT DEFAULT 0.7
max_tokens      INT DEFAULT 4096
font_size       INT DEFAULT 16
created_at      TIMESTAMPTZ DEFAULT now()
```

---

## 5. FLOW INTERAKSI

```
User mengetik → ChatInput → POST /api/chat
                                    │
                                    ▼
                          API Route (server/api/chat.js)
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
              Supabase Save   Ollama/OpenClaw   Response Stream
              (simpan pesan)    (proses AI)       (SSE ke client)
                    │               │               │
                    └───────────────┼───────────────┘
                                    ▼
                          StreamingText.jsx
                          (animasi ketik per token)
```

---

## 6. PROTOCOL DEPLOYMENT

### Vercel (Frontend + Serverless Functions)
```
vercel.json:
  - Build: vite build
  - Output: dist/
  - Functions: server/api/*.js → Node.js serverless
  - Env: SUPABASE_URL, SUPABASE_ANON_KEY, OLLAMA_BASE_URL
```

### Cloudflare Pages (Alternatif)
```
wrangler.toml:
  - Pages build dengan Vite
  - Workers untuk API routes
  - R2 untuk storage (opsional)
```

---

## 7. MILESTONE PENGEMBANGAN

| Fase | Target | Status |
|------|--------|--------|
| **Phase 0** | Blueprint + struktur folder | 🔄 IN PROGRESS |
| **Phase 1** | Scaffold React + Vite + Tailwind | ⬜ |
| **Phase 2** | Sidebar + Chat Layout (UI skeleton) | ⬜ |
| **Phase 3** | Supabase schema + auth integration | ⬜ |
| **Phase 4** | Chat API + Ollama proxy | ⬜ |
| **Phase 5** | Streaming response + Markdown render | ⬜ |
| **Phase 6** | Session management (CRUD riwayat) | ⬜ |
| **Phase 7** | Settings page + model selector | ⬜ |
| **Phase 8** | Polish UI/UX + animasi premium | ⬜ |
| **Phase 9** | Deploy ke Vercel + DNS custom | ⬜ |

---

## 8. DESIGN TOKENS

```
┌─ Warna Utama ──────────────────────┐
│ Background:    #0a0a0a (near black)│
│ Surface:       #1a1a1a            │
│ Surface Hover: #2a2a2a            │
│ Border:        #2d2d2d            │
│ Text Primary:  #e4e4e7            │
│ Text Secondary:#a1a1aa            │
│ Accent:        #6d5acd (purple)    │
│ Accent Hover:  #7c6aef            │
│ Success:       #10b981            │
│ Error:         #ef4444            │
└────────────────────────────────────┘

┌─ Tipografi ────────────────────────┐
│ Font: Inter (Google Fonts)         │
│ Base: 16px                        │
│ Heading: 24px/20px/16px           │
│ Code: JetBrains Mono              │
└────────────────────────────────────┘

┌─ Spacing ──────────────────────────┐
│ Sidebar width: 280px              │
│ Chat max-width: 800px (centered)  │
│ Border radius: 12px (cards)       │
│ Border radius: 8px (inputs)       │
│ Shadow: subtle, layered           │
└────────────────────────────────────┘
```

---

_Created by AeroXlaw | 2026-05-27 | Blueprint v1.0_
