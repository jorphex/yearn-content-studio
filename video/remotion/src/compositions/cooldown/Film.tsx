import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {HEADLINE, SUB, SNAP_LABEL, BASE_NAME, BASE_RATE, LOCKED_NAME, LOCKED_RATE, DAY_LABELS, MARKERS, COPY} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const pulse = (frame: number, start: number, dur = 22) => Math.sin(Math.PI * ease((frame - start) / dur));
const fade = (frame: number, start: number, dur = 12) => ease((frame - start) / dur);

// Rate rows scale: 9.2% maps to BAR_MAX; 6.65% keeps the same scale. Timeline 14+5 days to scale.
const BAR_X = 340;
const BAR_MAX = 560;
const BASE_W = 404;
const BAR_H = 44;
const ROW1 = 344;
const ROW2 = 404;
const TL_X = 88;
const CD_W = 666;
const WIN_W = 238;
const TL_TOP = 600;
const TL_H = 64;
const PX = 88;

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const baseIn = fade(frame, 28, 18);
  const lockedIn = fade(frame, 46, 18);
  const cdP = ease((frame - 112) / 30);
  const winP = ease((frame - 164) / 30);
  const headlineIn = back((frame - 2) / 14);
  const p1 = pulse(frame, 64);
  const p2 = pulse(frame, 112);
  const p3 = pulse(frame, 164);
  const copyOp = [
    fade(frame, 64, 10) * (1 - fade(frame, 104, 8)),
    fade(frame, 112, 10) * (1 - fade(frame, 156, 8)),
    fade(frame, 164, 10) * (1 - fade(frame, 208, 8)),
    fade(frame, 216, 10),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10)}}/>

      <div style={{position: 'absolute', left: PX, top: 150, fontFamily: 'Aeonik', fontSize: 56, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: fade(frame, 2, 10), transform: `translateY(${(1 - headlineIn) * 36}px)`}}>{HEADLINE}</div>
      <div style={{position: 'absolute', left: PX, top: 216, fontFamily: 'AeonikMono', fontSize: 30, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 16, 10)}}>{SUB}</div>
      <div style={{position: 'absolute', left: PX, top: 300, fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 22, 10)}}>{SNAP_LABEL}</div>

      <div style={{position: 'absolute', left: PX, top: ROW1 + 10, fontFamily: 'AeonikMono', fontSize: 26, color: C.ink, whiteSpace: 'nowrap', opacity: baseIn}}>{BASE_NAME}</div>
      <div style={{position: 'absolute', left: BAR_X, top: ROW1, height: BAR_H, width: Math.round(BASE_W * baseIn), backgroundColor: C.steel, opacity: baseIn}}/>
      <div style={{position: 'absolute', left: 920, top: ROW1 + 9, fontFamily: 'AeonikMono', fontSize: 28, color: C.ink, whiteSpace: 'nowrap', opacity: baseIn}}>{BASE_RATE}</div>

      <div style={{position: 'absolute', left: PX, top: ROW2 + 10, fontFamily: 'AeonikMono', fontSize: 26, color: C.ink, whiteSpace: 'nowrap', opacity: lockedIn}}>{LOCKED_NAME}</div>
      <div style={{position: 'absolute', left: BAR_X, top: ROW2, height: BAR_H, width: Math.round(BAR_MAX * lockedIn), backgroundColor: C.blue, opacity: lockedIn, transform: `scale(${1 + 0.05 * p1})`, transformOrigin: 'left center', boxShadow: `0 0 ${Math.round(24 * p1)}px rgba(6, 117, 249, ${0.9 * p1})`}}/>
      <div style={{position: 'absolute', left: 920, top: ROW2 + 9, fontFamily: 'AeonikMono', fontSize: 28, color: C.ink, whiteSpace: 'nowrap', opacity: lockedIn, textShadow: `0 0 ${Math.round(16 * p1)}px rgba(6, 117, 249, ${0.9 * p1})`}}>{LOCKED_RATE}</div>

      {cdP > 0 && (
        <div style={{position: 'absolute', left: TL_X, top: 566, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 112, 10)}}>{MARKERS[0]}</div>
      )}
      {winP > 0 && (
        <div style={{position: 'absolute', left: 689, top: 566, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 164, 10)}}>{MARKERS[1]}</div>
      )}
      {cdP > 0 && (
        <div style={{position: 'absolute', left: TL_X, top: TL_TOP, height: TL_H, width: Math.round(CD_W * cdP), backgroundColor: C.blue, transform: `scaleY(${1 + 0.06 * p2})`, boxShadow: `0 0 ${Math.round(20 * p2)}px rgba(6, 117, 249, ${0.85 * p2})`}}/>
      )}
      {winP > 0 && (
        <div style={{position: 'absolute', left: TL_X + CD_W, top: TL_TOP, height: TL_H, width: Math.round(WIN_W * winP), backgroundColor: C.ink, transform: `scaleY(${1 + 0.06 * p3})`, boxShadow: `0 0 ${Math.round(20 * p3)}px rgba(245, 241, 232, ${0.85 * p3})`}}/>
      )}
      {cdP > 0 && (
        <div style={{position: 'absolute', left: 361, top: TL_TOP + 18, fontFamily: 'AeonikMono', fontSize: 26, color: C.ink, whiteSpace: 'nowrap', opacity: cdP}}>{'cooldown'}</div>
      )}
      {winP > 0 && (
        <div style={{position: 'absolute', left: 788, top: TL_TOP + 21, fontFamily: 'AeonikMono', fontSize: 20, color: C.bg, whiteSpace: 'nowrap', opacity: winP}}>{'withdraw window'}</div>
      )}
      {cdP > 0 && (
        <div style={{position: 'absolute', left: TL_X, top: 686, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 112, 10)}}>{DAY_LABELS[0]}</div>
      )}
      {cdP > 0 && (
        <div style={{position: 'absolute', left: 689, top: 686, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 112, 10)}}>{DAY_LABELS[1]}</div>
      )}
      {winP > 0 && (
        <div style={{position: 'absolute', left: 922, top: 686, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap', opacity: fade(frame, 164, 10)}}>{DAY_LABELS[2]}</div>
      )}

      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PX, top: 940, fontFamily: 'Aeonik', fontSize: 44, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 12}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}

      <AbsoluteFill style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`, backgroundSize: '280px 280px', opacity: 0.05, mixBlendMode: 'overlay'}}/>
    </AbsoluteFill>
  );
};
