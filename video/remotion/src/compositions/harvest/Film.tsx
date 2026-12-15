import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {HEADLINE, COPY, RECEIPT, UNLOCK_LABEL} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const fade = (frame: number, start: number, dur = 12) => ease((frame - start) / dur);
const pulse = (frame: number, start: number, rise = 5, fall = 12) => fade(frame, start, rise) * (1 - fade(frame, start + rise, fall));
const wobble = (frame: number, start: number) => 10 * Math.sin((frame - start) * 0.6);
const typed = (s: string, frame: number, start: number, step = 2) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((frame - start) / step))));

const SAFE_C = {x: 912, y: 470};
const SAFE_R = 64;
const PX = 88;

const norm = (dx: number, dy: number) => {const l = Math.hypot(dx, dy); return {x: dx / l, y: dy / l};};
const u2 = norm(SAFE_C.x - 740, SAFE_C.y - 450);
const on = (a: {x: number; y: number}, b: {x: number; y: number}, t: number) => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
// Coins launch from the receipt card's right edge (740, 450) and land on the safe.
const COIN_FROM = {x: 740, y: 450};
const COIN_TO = {x: SAFE_C.x - SAFE_R * u2.x, y: SAFE_C.y - SAFE_R * u2.y};

const Coin: React.FC<{x: number; y: number; size: number; src: string; opacity: number; rot: number}> = ({x, y, size, src, opacity, rot}) => (
  <Img src={src} style={{position: 'absolute', left: x, top: y, width: size, height: size, opacity, transform: `rotate(${rot}deg)`}}/>
);

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const base = fade(frame, 0, 12);
  const headlineOp = fade(frame, 8, 12);
  // Receipt card slides up, types the verified rows, then settles as the anchor.
  const cardIn = back((frame - 22) / 24);
  const cardRise = (1 - cardIn) * 560;
  const cardDip = ease((frame - 224) / 30) * 40; // settles lower, stays on screen
  const headerOp = fade(frame, 42, 8);
  const rowStarts = [62, 94, 114, 126, 142];
  // Safe slides in late; coins stream card edge to safe; time axis sweeps.
  const safeIn = fade(frame, 252, 10);
  const safePulse = Math.max(pulse(frame, 288, 6, 18), pulse(frame, 330, 6, 18), pulse(frame, 364, 6, 18), pulse(frame, 396, 6, 18));
  const safeScale = 1 + 0.04 * safePulse;
  // Time axis: unlocked profit rises as a filled area from day 0 to full unlock over profitMaxUnlockTime.
  const axisIn = fade(frame, 254, 8);
  const markerT = Math.min(1, Math.max(0, (frame - 260) / 80));
  const labelOp = fade(frame, 280, 10);
  const copyOp = [
    fade(frame, 18, 10) * (1 - fade(frame, 66, 8)),
    fade(frame, 80, 10) * (1 - fade(frame, 220, 8)),
    fade(frame, 240, 10) * (1 - fade(frame, 316, 8)),
    fade(frame, 320, 10),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      {safeIn > 0 && (
        <div style={{position: 'absolute', left: SAFE_C.x - SAFE_R, top: SAFE_C.y - SAFE_R, width: SAFE_R * 2, height: SAFE_R * 2, opacity: safeIn, transform: `scale(${safeScale}) translateX(${(1 - safeIn) * 60}px) perspective(900px) rotateY(${(1 - safeIn) * 32}deg)`}}>
          <Img src={assets.vault} style={{width: SAFE_R * 2, height: SAFE_R * 2}}/>
        </div>
      )}

      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((i) => {
        const start = 262 + i * 8;
        const t = ease((frame - start) / 24);
        if (t <= 0 || t >= 1) return null;
        const arc = Math.sin(t * Math.PI) * -24;
        const mainP = on(COIN_FROM, COIN_TO, t);
        const op = Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.85) / 0.15));
        const size = 38 + (i % 3) * 4;
        return (
          <React.Fragment key={i}>
            {[0.08, 0.16].map((off, e) => {
              const tE = t - off;
              if (tE <= 0 || tE >= 1) return null;
              const pE = on(COIN_FROM, COIN_TO, tE);
              return <Coin key={e} x={pE.x - 22} y={pE.y - 22 + Math.sin(tE * Math.PI) * -24} size={size * (0.8 - e * 0.2)} src={assets.usdc} opacity={op * (0.35 - e * 0.15)} rot={wobble(frame, start)}/>;
            })}
            <Coin x={mainP.x - 22} y={mainP.y - 22 + arc} size={size} src={assets.usdc} opacity={op} rot={wobble(frame, start)}/>
          </React.Fragment>
        );
      })}

      {axisIn > 0 && (
        <div style={{position: 'absolute', left: 260, top: 760, width: 480, height: 4, backgroundColor: C.blue, opacity: axisIn}}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} style={{position: 'absolute', left: i * (480 / 7), top: 0, width: 2, height: 12, backgroundColor: C.line}}/>
          ))}
        </div>
      )}
      {axisIn > 0 && (
        <div style={{position: 'absolute', left: 220, top: 778, width: 80, textAlign: 'center', fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, opacity: 0.9 * axisIn, whiteSpace: 'nowrap'}}>day 0</div>
      )}
      {axisIn > 0 && (
        <div style={{position: 'absolute', left: 660, top: 778, width: 160, textAlign: 'center', fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, opacity: 0.9 * axisIn, whiteSpace: 'nowrap'}}>full unlock</div>
      )}
      {axisIn > 0 && (
        <svg style={{position: 'absolute', left: 260, top: 680, width: 480, height: 80, opacity: axisIn}} viewBox="0 0 480 80" width={480} height={80}>
          <polygon points={`0,80 ${480 * markerT},80 ${480 * markerT},${80 - 80 * markerT}`} fill={C.blue} opacity={0.26}/>
          <line x1={0} y1={80} x2={480 * markerT} y2={80 - 80 * markerT} stroke={C.blue} strokeWidth={3}/>
          <circle cx={480 * markerT} cy={80 - 80 * markerT} r={6} fill={C.blue} opacity={0.3}/>
          <circle cx={480 * markerT} cy={80 - 80 * markerT} r={6.5} fill="none" stroke={C.blue} strokeWidth={2}/>
        </svg>
      )}
      {labelOp > 0 && (
        <div style={{position: 'absolute', left: 260, top: 804, width: 480, textAlign: 'center', fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim, opacity: 0.95 * labelOp, whiteSpace: 'nowrap'}}>{UNLOCK_LABEL}</div>
      )}

      {cardOpFix(frame) > 0 && (
        <div style={{position: 'absolute', left: 260, top: 340 - cardDip, width: 480, height: 300, borderRadius: 10, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.6)', backdropFilter: 'blur(12px)', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)', transform: `translateY(${cardRise}px)`, opacity: cardOpFix(frame)}}>
          <div style={{position: 'absolute', left: 40, top: 18, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, opacity: headerOp, whiteSpace: 'nowrap'}}>{RECEIPT.title}</div>
          <div style={{position: 'absolute', left: 40, top: 46, fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, opacity: 0.9 * headerOp, whiteSpace: 'nowrap'}}>{RECEIPT.time}</div>
          {RECEIPT.rows.map((row, i) => {
            const op = fade(frame, rowStarts[i], 8);
            if (op <= 0) return null;
            const val = typed(row.value, frame, rowStarts[i]);
            return (
              <div key={row.label} style={{position: 'absolute', left: 40, right: 40, top: 84 + i * 40, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', opacity: op}}>
                <span style={{fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim}}>{row.label}</span>
                <span style={{fontFamily: 'AeonikMono', fontSize: 28, color: C.ink, whiteSpace: 'nowrap'}}>{val}</span>
              </div>
            );
          })}
        </div>
      )}

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * base}}/>
      <div style={{position: 'absolute', left: PX, top: 158, fontFamily: 'Aeonik', fontSize: 56, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineOp}}>{HEADLINE}</div>
      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PX, top: 940, fontFamily: 'Aeonik', fontSize: 48, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 12}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}

      <AbsoluteFill style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`, backgroundSize: '280px 280px', opacity: 0.05, mixBlendMode: 'overlay'}}/>
    </AbsoluteFill>
  );
};

const cardOpFix = (frame: number) => fade(frame, 22, 10);
