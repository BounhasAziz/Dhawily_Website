import Link from 'next/link';
import { Zap, Phone, Mail, MapPin, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-dark-900 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div>
          <Link href="/" className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-neon-pink" style={{ filter:'drop-shadow(0 0 6px #FF2D78)' }} />
            <span className="font-display text-2xl text-neon-pink">Dhawily</span>
          </Link>
          <p className="text-white/40 text-sm">Custom neon flex signs crafted in Tunisia since 2019.</p>
          <a href="https://www.instagram.com/dhawily.tunisie/" target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-lg glass border border-white/10 text-white/50 hover:text-neon-pink hover:border-neon-pink/30 transition-all text-xs">
            <Instagram className="w-3.5 h-3.5" />@dhawily.tunisie
          </a>
        </div>
        <div>
          <h4 className="text-white/80 font-medium mb-4 text-sm tracking-widest uppercase">Navigate</h4>
          <ul className="space-y-3">{['/','/products','/customize','/about','/contact'].map(h => (
            <li key={h}><Link href={h} className="text-white/40 hover:text-neon-pink text-sm">{h==='/'?'Home':h.slice(1).charAt(0).toUpperCase()+h.slice(2)}</Link></li>
          ))}</ul>
        </div>
        <div>
          <h4 className="text-white/80 font-medium mb-4 text-sm tracking-widest uppercase">Services</h4>
          <ul className="space-y-3 text-white/40 text-sm">
            <li>Custom Text Signs</li><li>Logo to Neon</li><li>Business Signage</li><li>Event Decoration</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white/80 font-medium mb-4 text-sm tracking-widest uppercase">Contact</h4>
          <ul className="space-y-3">
            <li className="flex items-center gap-2 text-white/40 text-sm"><MapPin className="w-4 h-4 text-neon-pink/60" />Tunis, Tunisia</li>
            <li className="flex items-center gap-2 text-white/40 text-sm"><Phone className="w-4 h-4 text-neon-pink/60" /><a href="tel:+21654861084" className="hover:text-white">+216 54 861 084</a></li>
            <li className="flex items-center gap-2 text-white/40 text-sm"><Phone className="w-4 h-4 text-neon-pink/60" /><a href="tel:+21699056970" className="hover:text-white">+216 99 056 970</a></li>
            <li className="flex items-center gap-2 text-white/40 text-sm"><Mail className="w-4 h-4 text-neon-pink/60" /><a href="mailto:dhawily.tunisie@gmail.com" className="hover:text-white">dhawily.tunisie@gmail.com</a></li>
            <li className="flex items-center gap-2 text-white/40 text-sm"><Instagram className="w-4 h-4 text-neon-pink/60" /><a href="https://www.instagram.com/dhawily.tunisie/" target="_blank" rel="noopener noreferrer" className="hover:text-white">@dhawily.tunisie</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 px-6 py-6 text-center text-white/20 text-xs">© {new Date().getFullYear()} Dhawily · Tunisia 🇹🇳</div>
    </footer>
  );
}
