import { Link } from 'react-router-dom';
import { Brain, Home } from 'lucide-react';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <Brain className="w-16 h-16 text-accent/30 mx-auto mb-4" />
        <h1 className="text-6xl font-bold text-text-muted mb-2">404</h1>
        <p className="text-text-secondary mb-6">Halaman tidak ditemukan</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover
            text-white rounded-xl transition-all shadow-glow
          "
        >
          <Home className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
