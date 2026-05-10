'use client';
import { FONT_OPTIONS } from '@/data/products';

export default function FontSelector({ value, onChange, previewText='Neon' }:
  { value: string; onChange: (id: string) => void; previewText?: string }) {
  return (
    <div>
      <label className="block text-xs text-white/40 uppercase tracking-widest mb-3">Font Style</label>
      <div className="grid grid-cols-2 gap-2">
        {FONT_OPTIONS.map(f => {
          const active = value === f.id;
          const family = f.googleFamily.split(':')[0];
          return (
            <button key={f.id} onClick={() => onChange(f.id)}
              className={`relative px-3 py-3 rounded-xl border text-left transition-all overflow-hidden
                ${active ? 'border-neon-pink/40 bg-neon-pink/8' : 'border-white/8 hover:border-white/20 hover:bg-white/3'}`}>
              {active && <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-neon-pink" style={{ boxShadow:'0 0 6px #FF2D78' }} />}
              <p className="text-lg mb-0.5 truncate" style={{
                fontFamily: `"${family}", cursive, sans-serif`,
                color: active ? '#FF2D78' : 'rgba(255,255,255,0.75)',
              }}>{previewText || f.name}</p>
              <p className={`text-[10px] font-medium ${active ? 'text-neon-pink/70' : 'text-white/30'}`}>{f.name}</p>
              <p className="text-[9px] text-white/20 capitalize">{f.style}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
