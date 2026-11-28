import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const sections = [
  { to: '/risk-tani', label: 'Risk & Tanı' },
  { to: '/yasam-tarzi', label: 'Yaşam Tarzı' },
  { to: '/tedavi', label: 'Tedavi' },
  { to: '/komplikasyonlar', label: 'Komplikasyonlar' },
  { to: '/ozel-durumlar', label: 'Özel Durumlar' },
  { to: '/vaka-testleri', label: 'Vaka Testleri' },
];

/* Shown for any address that is not one of the sections (old or mistyped links) */
const NotFound: React.FC = () => (
  <section className="max-w-5xl mx-auto px-4 py-16 md:py-24">
    <div className="num-outline font-mono font-bold leading-none text-[64px] md:text-[120px] select-none" aria-hidden="true">404</div>
    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 leading-[1.05] mt-4">Bu sayfa bulunamadı</h2>
    <p className="text-slate-700 mt-3 max-w-2xl md:text-lg">Bağlantı eski ya da hatalı yazılmış olabilir. Aradığınız konuya aşağıdaki bölümlerden veya üstteki aramadan ulaşabilirsiniz.</p>
    <Link to="/" className="inline-flex items-center gap-2 mt-6 px-5 py-3 bg-primary text-white font-bold border-2 border-black shadow-sm">
      Ana sayfaya dön <ArrowRight size={18} />
    </Link>
    <div className="mt-8 flex flex-wrap gap-2">
      {sections.map(s => (
        <Link key={s.to} to={s.to} className="px-3 py-1.5 text-sm font-semibold bg-white border-2 border-black hover:bg-yellow-300">{s.label}</Link>
      ))}
    </div>
  </section>
);

export default NotFound;
