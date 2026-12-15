import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {
  CAP_IN,
  CAP_OUT,
  COL_IN,
  COPY,
  CLAIM_IN,
  CLAIM_LABEL,
  HEADLINE_LINES,
  LOCK_COLUMNS,
  LOCK_IN,
  LOCK_OUT,
  PROD_IN,
  PRODUCT_COLUMNS,
  RATES_IN,
  STAMP,
  STAMP_AT,
} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const fade = (frame: number, start: number, dur: number) => ease((frame - start) / dur);
const pulse = (frame: number, start: number, dur = 16) => Math.sin(Math.PI * ease((frame - start) / dur));

export const Film = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const headlineIn1 = fade(frame, 2, 14);
  const headlineIn2 = fade(frame, 6, 14);
  const lockIn = fade(frame, LOCK_IN, 10);
  const lockOut = 1 - fade(frame, LOCK_OUT, 8);
  const lockOp = lockIn * lockOut;
  const claimIn = fade(frame, CLAIM_IN, 10);
  const ratesIn = fade(frame, RATES_IN, 10);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10)}}/>

      {/* Beat 1: hook */}
      <div style={{position: 'absolute', left: 88, top: 104, fontFamily: 'Aeonik', fontSize: 64, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn1, transform: `translateY(${(1 - headlineIn1) * 30}px)`}}>{HEADLINE_LINES[0]}</div>
      <div style={{position: 'absolute', left: 88, top: 186, fontFamily: 'Aeonik', fontSize: 64, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn2, transform: `translateY(${(1 - headlineIn2) * 30}px)`}}>{HEADLINE_LINES[1]}</div>

      {/* Beat 2: the yield-on-yield card */}
      <div style={{position: 'absolute', left: 88, top: 320, width: 904, opacity: lockOp, transform: `translateY(${(1 - lockIn) * 16}px)`}}>
        <div style={{border: `2px solid ${C.line}`, borderRadius: 24, padding: '48px 52px'}}>
          <div style={{display: 'flex', gap: 40, marginTop: 8, width: 800}}>
            {LOCK_COLUMNS.map((col, i) => {
              const colIn = fade(frame, COL_IN[i], 10);
              const hot = i === 1;
              return (
                <div key={col.name} style={{width: 380, opacity: colIn, transform: `translateY(${(1 - colIn) * 12}px)`}}>
                  <div style={{fontFamily: 'AeonikMono', fontSize: 44, color: C.ink, borderBottom: `3px solid ${C.line}`, paddingBottom: 14}}>{col.name}</div>
                  {col.lines.map((line, j) => (
                    <div key={line} style={{fontFamily: 'AeonikMono', fontSize: 28, color: C.ink, marginTop: 18, lineHeight: 1.35}}>{line}</div>
                  ))}
                </div>
              );
            })}
          </div>
          <div style={{borderTop: `2px solid ${C.line}`, marginTop: 44, paddingTop: 28, opacity: claimIn, transform: `translateY(${(1 - claimIn) * 12}px)`}}>
            <div style={{fontFamily: 'Aeonik', fontSize: 38, fontWeight: 700, color: C.blue}}>{CLAIM_LABEL}</div>
          </div>
        </div>
      </div>

      {/* Beat 3: the real numbers */}
      <div style={{position: 'absolute', left: 88, top: 320, width: 904, opacity: ratesIn, transform: `translateY(${(1 - ratesIn) * 16}px)`}}>
        <div style={{border: `2px solid ${C.line}`, borderRadius: 24, padding: '44px 52px'}}>
          <div style={{display: 'flex', gap: 20, marginTop: 8, width: 800}}>
            {PRODUCT_COLUMNS.map((col, i) => {
              const colIn = fade(frame, PROD_IN[i], 10);
              const bump = pulse(frame, PROD_IN[i] + 8);
              return (
                <div key={col.name} style={{width: 390, opacity: colIn, transform: `translateY(${(1 - colIn) * 12}px)`}}>
                  <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
                    <span style={{fontFamily: 'AeonikMono', fontSize: 40, color: C.ink}}>{col.name}</span>
                  </div>
                  <div style={{borderBottom: `3px solid ${C.line}`, paddingBottom: 16, marginTop: 14}}>
                    <span style={{fontFamily: 'Aeonik', fontSize: 64, fontWeight: 700, color: C.blue, display: 'inline-block', transform: `scale(${1 + 0.06 * bump})`, transformOrigin: 'left center'}}>{col.rate}</span>
                  </div>
                  <div style={{fontFamily: 'AeonikMono', fontSize: 24, color: C.steel, marginTop: 16}}>{col.rateTag}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', right: 88, top: 832, fontFamily: 'Aeonik', fontWeight: 700, fontSize: 38, color: C.blue, opacity: fade(frame, STAMP_AT, 8)}}>{STAMP}</div>

      {COPY.map((line, i) => {
        const op = fade(frame, CAP_IN[i], 10) * (1 - fade(frame, CAP_OUT[i], 8));
        return (
          <div key={i} style={{position: 'absolute', left: 92, top: 940, fontFamily: 'Aeonik', fontSize: 44, fontWeight: 400, color: C.ink, opacity: op, transform: `translateY(${(1 - Math.min(1, op * 3)) * 10}px)`, whiteSpace: 'nowrap'}}>{line}</div>
        );
      })}
    </AbsoluteFill>
  );
};
