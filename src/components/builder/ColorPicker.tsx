'use client';
import { NEON_COLORS } from '@/data/products';

export default function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs text-white/40 uppercase tracking-widest">Neon Color</label>
        <span className="text-xs font-medium" style={{ color: NEON_COLORS[value]?.hex }}>{NEON_COLORS[value]?.name}</span>
      </div>
      <div className="flex gap-2.5 flex-wrap">
        {Object.entries(NEON_COLORS).map(([key, { hex }]) => (
          <button key={key} onClick={() => onChange(key)} title={NEON_COLORS[key].name}
            className="transition-all" style={{
              width: 34, height: 34, borderRadius: '50%', background: hex, cursor: 'pointer',
              boxShadow: value === key ? `0 0 10px ${hex}, 0 0 22px ${hex}55` : 'none',
              border: value === key ? '2.5px solid #fff' : '2.5px solid transparent',
              transform: value === key ? 'scale(1.2)' : 'scale(1)',
              outline: hex === '#FFFFFF' ? '1px solid rgba(255,255,255,0.2)' : 'none',
            }} />
        ))}
      </div>
    </div>
  );
}
