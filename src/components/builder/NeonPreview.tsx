'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NEON_COLORS, FONT_OPTIONS } from '@/data/products';
import { validateSize } from '@/lib/pathAnalysis';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NeonMetrics {
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  paths: number;
  areaCm2: number;
  sizeValid: boolean;
  sizeErrors: string[];
  aspectRatio?: number;
}

interface Props {
  text: string;
  colorKey: string;
  fontId: string;
  widthCm: number;
  heightCm: number;
  svgContent?: string | null;
  mode: 'text' | 'logo';
  showPlexi?: boolean;
  onMetricsChange?: (m: NeonMetrics) => void;
  bgImage?: string | null;
  roomWidthCm?: number;
  roomHeightCm?: number;
}

// ─── Visual constants ─────────────────────────────────────────────────────────

const VP_W = 720;
const VP_H = 280;
const PAD  = 30;

// All proportional to fontSizePx so scaling is consistent
const TUBE_RATIO         = 0.065;   // neon tube = 6.5% of font size
const PLEXI_EXPAND_RATIO = 0.06;    // plexi dilation = 6% of font size (tight!)
const PLEXI_FILL_RATIO   = 0.15;    // stroke that fills counters = 15%

// ═══ PER-FONT CUT TABLES ═════════════════════════════════════════════════════
// Chunky Retro: real data from fonttools TTFont analysis
// Others: standard Latin glyph contour conventions

const CHUNKY_RETRO: Record<string, number> = {
  'A':2,'B':2,'C':2,'D':1,'E':2,'F':2,'G':2,'H':2,'I':1,'J':2,'K':1,'L':2,
  'M':2,'N':1,'O':3,'P':1,'Q':4,'R':1,'S':2,'T':1,'U':1,'V':1,'W':1,'X':1,'Y':1,'Z':2,
  'a':2,'b':2,'c':1,'d':2,'e':2,'f':2,'g':2,'h':1,'i':2,'j':2,'k':2,'l':1,
  'm':1,'n':1,'o':2,'p':2,'q':2,'r':1,'s':2,'t':1,'u':1,'v':1,'w':1,'x':1,'y':1,'z':1,
  '0':2,'1':1,'2':1,'3':1,'4':2,'5':1,'6':2,'7':1,'8':3,'9':2,
  '!':2,'?':2,'.':1,',':1,':':2,';':2,"'":1,'"':2,'-':1,'@':2,'&':3,'#':2,'%':5,
};

const STANDARD: Record<string, number> = {
  'A':2,'B':3,'C':1,'D':2,'E':1,'F':1,'G':1,'H':1,'I':1,'J':1,'K':1,'L':1,
  'M':1,'N':1,'O':2,'P':2,'Q':2,'R':2,'S':1,'T':1,'U':1,'V':1,'W':1,'X':1,'Y':1,'Z':1,
  'a':2,'b':2,'c':1,'d':2,'e':2,'f':1,'g':2,'h':1,'i':2,'j':2,'k':1,'l':1,
  'm':1,'n':1,'o':2,'p':2,'q':2,'r':1,'s':1,'t':1,'u':1,'v':1,'w':1,'x':1,'y':1,'z':1,
  '0':2,'1':1,'2':1,'3':1,'4':2,'5':1,'6':2,'7':1,'8':3,'9':2,
  '!':2,'?':2,'.':1,',':1,':':2,';':2,"'":1,'"':2,'-':1,'@':2,'&':2,'#':1,'%':3,
};

const SCRIPT: Record<string, number> = {
  ...STANDARD,
  'a':2,'b':2,'c':1,'d':2,'e':2,'f':1,'g':2,'h':1,'i':2,'j':2,'k':1,'l':1,
  'm':1,'n':1,'o':2,'p':2,'q':2,'r':1,'s':1,'t':1,'u':1,'v':1,'w':1,'x':1,'y':1,'z':1,
};

const ORBITRON: Record<string, number> = { ...STANDARD, '4':1, 'Q':3 };

const FONT_CUT_TABLES: Record<string, Record<string, number>> = {
  'chunky-retro': CHUNKY_RETRO,
  'pacifico': SCRIPT, 'satisfy': SCRIPT,
  'poppins': STANDARD, 'montserrat': STANDARD,
  'orbitron': ORBITRON, 'raleway': STANDARD,
};

function countCuts(text: string, fontId: string): number {
  const table = FONT_CUT_TABLES[fontId] ?? STANDARD;
  let total = 0;
  for (const ch of text) {
    if (ch === ' ') continue;
    total += table[ch] ?? 1;
  }
  return Math.max(1, total);
}

function cutBreakdown(text: string, fontId: string): Array<{ char: string; paths: number }> {
  const table = FONT_CUT_TABLES[fontId] ?? STANDARD;
  const result: Array<{ char: string; paths: number }> = [];
  for (const ch of text) {
    if (ch === ' ') continue;
    result.push({ char: ch, paths: table[ch] ?? 1 });
  }
  return result;
}

function estimateNeonPx(text: string, fontSizePx: number, strokeFactor: number): number {
  const COMPLEX = new Set('mwMW@&%8BGHQgq');
  let total = 0;
  for (const ch of text) {
    if (ch === ' ') continue;
    total += fontSizePx * strokeFactor * (COMPLEX.has(ch) ? 1.35 : 1.0);
  }
  return total;
}

// ─── SVG path extraction ──────────────────────────────────────────────────────

interface ExtractedSVG {
  pathsD: string[];       // all path d attributes
  viewBox: string;        // original viewBox
  width: number;
  height: number;
  totalPathCount: number;
}

function extractSVGPaths(svgString: string): ExtractedSVG | null {
  if (typeof window === 'undefined') return null;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return null;

    const vb = svg.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
    const w = vb?.[2] ?? parseFloat(svg.getAttribute('width') ?? '100');
    const h = vb?.[3] ?? parseFloat(svg.getAttribute('height') ?? '100');

    const pathsD: string[] = [];

    // Extract <path> d attributes
    svg.querySelectorAll('path').forEach(p => {
      const d = p.getAttribute('d');
      if (d && d.trim()) pathsD.push(d);
    });

    // Convert basic shapes to path data
    svg.querySelectorAll('rect, circle, ellipse, polygon, polyline, line').forEach(el => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'circle') {
        const cx = parseFloat(el.getAttribute('cx') ?? '0');
        const cy = parseFloat(el.getAttribute('cy') ?? '0');
        const r = parseFloat(el.getAttribute('r') ?? '10');
        pathsD.push(`M${cx-r},${cy} A${r},${r} 0 1,0 ${cx+r},${cy} A${r},${r} 0 1,0 ${cx-r},${cy}Z`);
      } else if (tag === 'ellipse') {
        const cx = parseFloat(el.getAttribute('cx') ?? '0');
        const cy = parseFloat(el.getAttribute('cy') ?? '0');
        const rx = parseFloat(el.getAttribute('rx') ?? '10');
        const ry = parseFloat(el.getAttribute('ry') ?? '10');
        pathsD.push(`M${cx-rx},${cy} A${rx},${ry} 0 1,0 ${cx+rx},${cy} A${rx},${ry} 0 1,0 ${cx-rx},${cy}Z`);
      } else if (tag === 'rect') {
        const x = parseFloat(el.getAttribute('x') ?? '0');
        const y = parseFloat(el.getAttribute('y') ?? '0');
        const rw = parseFloat(el.getAttribute('width') ?? '10');
        const rh = parseFloat(el.getAttribute('height') ?? '10');
        pathsD.push(`M${x},${y} L${x+rw},${y} L${x+rw},${y+rh} L${x},${y+rh}Z`);
      } else if (tag === 'polygon' || tag === 'polyline') {
        const pts = el.getAttribute('points')?.trim();
        if (pts) {
          const pairs = pts.split(/[\s,]+/);
          let d = '';
          for (let i = 0; i < pairs.length - 1; i += 2) {
            d += (i === 0 ? 'M' : 'L') + pairs[i] + ',' + pairs[i + 1] + ' ';
          }
          if (tag === 'polygon') d += 'Z';
          pathsD.push(d);
        }
      }
    });

    return {
      pathsD,
      viewBox: `0 0 ${w} ${h}`,
      width: w,
      height: h,
      totalPathCount: pathsD.length,
    };
  } catch {
    return null;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function NeonPreview({
  text, colorKey, fontId, widthCm, heightCm,
  svgContent, mode, showPlexi = true, onMetricsChange,
  bgImage, roomWidthCm, roomHeightCm,
}: Props) {
  const color   = NEON_COLORS[colorKey] ?? NEON_COLORS.red;
  const font    = FONT_OPTIONS.find(f => f.id === fontId) ?? FONT_OPTIONS[0];
  const display = (text || '').trim() || 'Your Text';

  // Parsed SVG data for logo mode
  const [parsedSvg, setParsedSvg] = useState<ExtractedSVG | null>(null);

  useEffect(() => {
    if (mode === 'logo' && svgContent) {
      setParsedSvg(extractSVGPaths(svgContent));
    } else {
      setParsedSvg(null);
    }
  }, [svgContent, mode]);

  const fontFamily = font.id === 'chunky-retro'
    ? "'Chunky Retro', 'Poppins', cursive"
    : `"${font.googleFamily.split(':')[0]}", cursive, sans-serif`;
  const fontWeight = font.id === 'chunky-retro' ? 400
    : font.googleFamily.includes('700') ? 700
    : font.googleFamily.includes('600') ? 600 : 400;

  const designW = VP_W - PAD * 2;
  const fontSizePx = Math.max(28, Math.min(170,
    designW * 0.92 / Math.max(display.length, 1) * 1.42
  ));

  const tubeStrokePx   = Math.max(3, fontSizePx * TUBE_RATIO);
  const plexiExpandPx  = Math.max(3, fontSizePx * PLEXI_EXPAND_RATIO);
  const plexiFillStroke = fontSizePx * PLEXI_FILL_RATIO;

  const pxPerCm = designW / (widthCm || 60);

  // Logo mode: compute tube stroke relative to SVG viewBox size
  const logoStrokePx = parsedSvg ? Math.max(1.5, Math.min(8, parsedSvg.width * 0.015)) : 4;
  const logoPlexiExpand = parsedSvg ? Math.max(2, parsedSvg.width * 0.025) : 6;
  const logoPlexiFill = parsedSvg ? Math.max(1, parsedSvg.width * 0.01) : 3;

  // Text dimension estimates
  const estTextW = useMemo(() => {
    const cc = display.replace(/\s/g, '').length;
    const sc = Math.max(0, display.split(' ').length - 1);
    return cc * font.avgCharWidthFactor * fontSizePx + sc * font.spaceWidthFactor * fontSizePx;
  }, [display, font, fontSizePx]);
  const estTextH = fontSizePx * font.heightFactor;
  const textAspect = estTextW / Math.max(estTextH, 1);

  // Logo aspect ratio
  const logoAspect = parsedSvg ? parsedSvg.width / Math.max(parsedSvg.height, 1) : 2;

  const aspect = mode === 'logo' && parsedSvg ? logoAspect : textAspect;
  const derivedHeightCm = (widthCm || 60) / aspect;

  // ─── Emit metrics ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!onMetricsChange) return;
    const w = widthCm || 60;
    const hCm = w / aspect;

    if (mode === 'text') {
      const cuts = countCuts(display, fontId);
      const neonLenCm = estimateNeonPx(display, fontSizePx, font.strokeFactor) / pxPerCm;
      const validation = validateSize(w, hCm);
      onMetricsChange({
        widthCm: w, heightCm: hCm, lengthCm: neonLenCm,
        paths: cuts, areaCm2: validation.areaCm2,
        sizeValid: validation.valid, sizeErrors: validation.errors,
        aspectRatio: aspect,
      });
    } else {
      // Logo mode — path count from parsed SVG
      const pathCount = parsedSvg?.totalPathCount ?? 1;
      const validation = validateSize(w, hCm);
      // Rough neon length estimate for logos
      const neonLenCm = (w + hCm) * 2.5;
      onMetricsChange({
        widthCm: w, heightCm: hCm, lengthCm: neonLenCm,
        paths: pathCount, areaCm2: validation.areaCm2,
        sizeValid: validation.valid, sizeErrors: validation.errors,
        aspectRatio: aspect,
      });
    }
  }, [display, fontId, mode, widthCm, derivedHeightCm, fontSizePx, pxPerCm, font, aspect, parsedSvg, onMetricsChange]);

  // Proportional scaling: when room dims provided, sign occupies widthCm/roomWidthCm of preview
  const hasRoom = !!(roomWidthCm && roomHeightCm && roomWidthCm > 0 && roomHeightCm > 0);
  const scalePct = roomWidthCm && roomWidthCm > 0
    ? Math.min(100, Math.max(10, (widthCm / roomWidthCm) * 100))
    : 100;

  // ─── Drag to reposition ────────────────────────────────────────────────────
  const [signPos, setSignPos] = useState({ x: 50, y: 50 }); // % of container
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startY: 0, posX: 50, posY: 50 });

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!drag.current.active || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dx = ((e.clientX - drag.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - drag.current.startY) / rect.height) * 100;
    setSignPos({
      x: Math.max(5, Math.min(95, drag.current.posX + dx)),
      y: Math.max(5, Math.min(95, drag.current.posY + dy)),
    });
  }, []);

  const onMouseUp = useCallback(() => {
    drag.current.active = false;
    setIsDragging(false);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, posX: signPos.x, posY: signPos.y };
    setIsDragging(true);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [signPos, onMouseMove, onMouseUp]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    drag.current = { active: true, startX: t.clientX, startY: t.clientY, posX: signPos.x, posY: signPos.y };
    setIsDragging(true);
  }, [signPos]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!drag.current.active || !containerRef.current) return;
    e.preventDefault();
    const t = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const dx = ((t.clientX - drag.current.startX) / rect.width) * 100;
    const dy = ((t.clientY - drag.current.startY) / rect.height) * 100;
    setSignPos({
      x: Math.max(5, Math.min(95, drag.current.posX + dx)),
      y: Math.max(5, Math.min(95, drag.current.posY + dy)),
    });
  }, []);

  const onTouchEnd = useCallback(() => {
    drag.current.active = false;
    setIsDragging(false);
  }, []);

  // Clean up window listeners on unmount
  useEffect(() => () => {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove, onMouseUp]);

  const uid = colorKey + fontId + mode;
  const plexiId = `plexi-${uid}`;
  const glowId  = `glow-${uid}`;

  // ─── Logo mode viewBox ──────────────────────────────────────────────────────
  const logoVB = parsedSvg
    ? (() => {
        const m = logoPlexiExpand + 10;
        return `${-m} ${-m} ${parsedSvg.width + m * 2} ${parsedSvg.height + m * 2}`;
      })()
    : `0 0 ${VP_W} ${VP_H}`;

  return (
    <div style={{
      position: 'relative', width: '100%',
      background: bgImage ? 'transparent' : '#050505',
      borderRadius: 20,
      border: `1.5px solid ${color.hex}28`,
      boxShadow: `0 0 64px ${color.hex}0F, inset 0 0 80px rgba(0,0,0,0.95)`,
      overflow: 'hidden',
      minHeight: hasRoom ? undefined : 280,
      ...(hasRoom ? { aspectRatio: `${roomWidthCm} / ${roomHeightCm}` } : {}),
    }}>

      {/* Background image */}
      {bgImage && <>
        <div style={{ position:'absolute', inset:0, backgroundImage:`url(${bgImage})`,
          backgroundSize:'cover', backgroundPosition:'center', zIndex:0 }} />
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.45)', zIndex:0 }} />
      </>}

      {/* Wall texture */}
      <div style={{ position:'absolute', inset:0, opacity:0.025, pointerEvents:'none', zIndex:1,
        backgroundImage:'radial-gradient(circle,#fff 1px,transparent 1px)', backgroundSize:'26px 26px' }} />
      {/* Ambient glow */}
      <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
        width:460, height:240, borderRadius:'50%', zIndex:1,
        background:`radial-gradient(ellipse,${color.hex}22,transparent 70%)`,
        filter:'blur(40px)', pointerEvents:'none' }} />

      {/* ── Drag area ── fills everything above the specs strip */}
      <div ref={containerRef} style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 32,
        zIndex: 2,
      }}>
        {/* Draggable sign */}
        <div
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          style={{
            position: 'absolute',
            left: `${signPos.x}%`,
            top: `${signPos.y}%`,
            transform: 'translate(-50%, -50%)',
            width: `${scalePct}%`,
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            touchAction: 'none',
          }}
        >

          {/* ═══ TEXT MODE SVG ═══ */}
          {mode === 'text' && (
            <svg viewBox={`0 0 ${VP_W} ${VP_H}`} preserveAspectRatio="xMidYMid meet"
              style={{ display:'block', width:'100%', overflow:'visible' }}
              xmlns="http://www.w3.org/2000/svg">
              <defs>
                <style>{`
                  @font-face {
                    font-family: 'Chunky Retro';
                    src: url('/fonts/Chunky_Retro-Demo.ttf') format('truetype');
                    font-weight: normal; font-display: swap;
                  }
                `}</style>
                <filter id={plexiId} x="-30%" y="-50%" width="160%" height="200%" colorInterpolationFilters="sRGB">
                  <feMorphology in="SourceAlpha" operator="dilate" radius={plexiExpandPx} result="expanded" />
                  <feGaussianBlur in="expanded" stdDeviation="1.5" result="softened" />
                  <feComponentTransfer in="softened" result="hardened">
                    <feFuncA type="discrete" tableValues="0 1" />
                  </feComponentTransfer>
                  <feFlood floodColor="rgba(225,230,255,0.09)" result="plexiColor" />
                  <feComposite in="plexiColor" in2="hardened" operator="in" result="plexiFill" />
                  <feFlood floodColor={`${color.hex}30`} result="borderColor" />
                  <feComposite in="borderColor" in2="hardened" operator="in" result="borderFill" />
                  <feMorphology in="hardened" operator="erode" radius="0.8" result="inner" />
                  <feComposite in="borderFill" in2="inner" operator="out" result="borderOnly" />
                  <feMerge><feMergeNode in="plexiFill" /><feMergeNode in="borderOnly" /></feMerge>
                </filter>
                <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2"  result="b1" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="7"  result="b2" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b3" />
                  <feMerge><feMergeNode in="b3" /><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {showPlexi && (
                <text x={VP_W/2} y={VP_H/2} textAnchor="middle" dominantBaseline="central"
                  filter={`url(#${plexiId})`}
                  style={{ fontFamily, fontSize:`${fontSizePx}px`, fontWeight, letterSpacing:'0.04em',
                    fill:'#ffffff', stroke:'#ffffff', strokeWidth:`${plexiFillStroke}px`,
                    strokeLinejoin:'round', strokeLinecap:'round' }}>
                  {display}
                </text>
              )}
              <text x={VP_W/2} y={VP_H/2} textAnchor="middle" dominantBaseline="central"
                filter={`url(#${glowId})`}
                style={{ fontFamily, fontSize:`${fontSizePx}px`, fontWeight, letterSpacing:'0.04em',
                  fill:'none', stroke:color.hex, strokeWidth:`${tubeStrokePx}px`,
                  strokeLinejoin:'round', strokeLinecap:'round' }}>
                {display}
              </text>
              <text x={VP_W/2} y={VP_H/2} textAnchor="middle" dominantBaseline="central"
                style={{ fontFamily, fontSize:`${fontSizePx}px`, fontWeight, letterSpacing:'0.04em',
                  fill:'none', stroke:color.hex, strokeWidth:`${tubeStrokePx}px`,
                  strokeLinejoin:'round', strokeLinecap:'round' }}>
                {display}
              </text>
              <text x={VP_W/2} y={VP_H/2} textAnchor="middle" dominantBaseline="central"
                style={{ fontFamily, fontSize:`${fontSizePx}px`, fontWeight, letterSpacing:'0.04em',
                  fill:'none', stroke:'#fff', strokeWidth:`${tubeStrokePx*0.22}px`,
                  strokeLinejoin:'round', strokeLinecap:'round', opacity:0.55 }}>
                {display}
              </text>

            </svg>
          )}

          {/* ═══ LOGO/SVG MODE ═══ */}
          {mode === 'logo' && (
            <svg viewBox={parsedSvg ? logoVB : `0 0 ${VP_W} ${VP_H}`}
              preserveAspectRatio="xMidYMid meet"
              style={{ display:'block', width:'100%', overflow:'visible' }}
              xmlns="http://www.w3.org/2000/svg">
              <defs>
                <filter id={`${plexiId}-logo`} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
                  <feMorphology in="SourceAlpha" operator="dilate" radius={logoPlexiExpand} result="expanded" />
                  <feGaussianBlur in="expanded" stdDeviation="1.5" result="softened" />
                  <feComponentTransfer in="softened" result="hardened">
                    <feFuncA type="discrete" tableValues="0 1" />
                  </feComponentTransfer>
                  <feFlood floodColor="rgba(225,230,255,0.09)" result="plexiColor" />
                  <feComposite in="plexiColor" in2="hardened" operator="in" result="plexiFill" />
                  <feFlood floodColor={`${color.hex}30`} result="borderColor" />
                  <feComposite in="borderColor" in2="hardened" operator="in" result="borderFill" />
                  <feMorphology in="hardened" operator="erode" radius="0.5" result="inner" />
                  <feComposite in="borderFill" in2="inner" operator="out" result="borderOnly" />
                  <feMerge><feMergeNode in="plexiFill" /><feMergeNode in="borderOnly" /></feMerge>
                </filter>
                <filter id={`${glowId}-logo`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b1" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="5"   result="b2" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="14"  result="b3" />
                  <feMerge><feMergeNode in="b3" /><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {parsedSvg && parsedSvg.pathsD.length > 0 ? (
                <>
                  {showPlexi && (
                    <g filter={`url(#${plexiId}-logo)`}>
                      {parsedSvg.pathsD.map((d, i) => (
                        <path key={`p-${i}`} d={d} fill="#ffffff" stroke="#ffffff"
                          strokeWidth={logoPlexiFill} strokeLinejoin="round" strokeLinecap="round" />
                      ))}
                    </g>
                  )}
                  <g filter={`url(#${glowId}-logo)`}>
                    {parsedSvg.pathsD.map((d, i) => (
                      <path key={`g-${i}`} d={d} fill="none" stroke={color.hex}
                        strokeWidth={logoStrokePx} strokeLinejoin="round" strokeLinecap="round" />
                    ))}
                  </g>
                  <g>
                    {parsedSvg.pathsD.map((d, i) => (
                      <path key={`s-${i}`} d={d} fill="none" stroke={color.hex}
                        strokeWidth={logoStrokePx} strokeLinejoin="round" strokeLinecap="round" />
                    ))}
                  </g>
                  <g opacity={0.5}>
                    {parsedSvg.pathsD.map((d, i) => (
                      <path key={`h-${i}`} d={d} fill="none" stroke="#ffffff"
                        strokeWidth={logoStrokePx * 0.22} strokeLinejoin="round" strokeLinecap="round" />
                    ))}
                  </g>
                </>
              ) : (
                <text x={VP_W/2} y={VP_H/2} textAnchor="middle" dominantBaseline="middle"
                  style={{ fontFamily:"'Poppins',sans-serif", fontSize:'13px', fill:'rgba(255,255,255,0.28)' }}>
                  {svgContent ? 'Processing SVG…' : 'Upload your SVG logo'}
                </text>
              )}
            </svg>
          )}

        </div>{/* end draggable sign */}
      </div>{/* end drag area */}

      {/* Specs strip — fixed at bottom */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        textAlign:'center', padding:'4px 16px 10px',
        fontFamily:"'Poppins',sans-serif", fontSize:10.5,
        color:'rgba(255,255,255,0.40)', letterSpacing:'0.05em',
        background: 'linear-gradient(transparent, rgba(0,0,0,0.55))',
        zIndex: 3, pointerEvents: 'none',
      }}>
        {(widthCm ?? 0).toFixed(0)} × {(derivedHeightCm ?? 0).toFixed(0)} cm
        {' · '}{mode === 'text' ? font.name : 'Custom Logo'}
        {mode === 'text' && ` · ${countCuts(display, fontId)} cuts`}
        {mode === 'logo' && parsedSvg && ` · ${parsedSvg.totalPathCount} paths`}
      </div>
    </div>
  );
}

export { countCuts, cutBreakdown };
