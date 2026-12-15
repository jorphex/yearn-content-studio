import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {HEADLINE, VAULT, LANES, COPY, Lane} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const fade = (frame: number, start: number, dur = 20) => ease((frame - start) / dur);
const wobble = (frame: number, start: number) => 8 * Math.sin((frame - start) * 0.55);

const PX = 88, LANE_TOP = 330, LANE_H = 76, LANE_GAP = 22;
const SAFE_C1 = 540, SAFE_C2 = 136, SAFE_Y = 530, SAFE_SIZE = 96;
const ICON_CX = 560, ICON_R = 34, ICON_IMG = 40, NAME_X = 610;
const laneMid = (i: number) => LANE_TOP + i * (LANE_H + LANE_GAP) + LANE_H / 2;

const Coin: React.FC<{x: number; y: number; size: number; src: string; opacity: number; rot: number}> = ({x, y, size, src, opacity, rot}) => (
  <Img src={src} style={{position: 'absolute', left: x, top: y, width: size, height: size, opacity, transform: `rotate(${rot}deg)`}}/>
);

const IconRow: React.FC<{lane: Lane; index: number; frame: number; icon: string}> = ({lane, index, frame, icon}) => {
  const top = LANE_TOP + index * (LANE_H + LANE_GAP);
  const inOp = fade(frame, 195 + index * 8, 24);
  const glow = fade(frame, 260 + index * 9, 6) * (1 - fade(frame, 278 + index * 9, 18));
  const rot = 6 * Math.sin((frame - 258) * 0.5 + index * 1.1) * (1 - fade(frame, 332, 18));
  const land = 200 + index * 10 + 34;
  const countT = ease((frame - land) / 20);
  const value = `$${(lane.debt * countT / 1e6).toFixed(2)}M`;
  return (
    <div style={{position: 'absolute', left: PX, top, width: 904, height: LANE_H, opacity: inOp}}>
      <div style={{position: 'absolute', left: ICON_CX - ICON_R - PX, top: LANE_H / 2 - ICON_R, width: ICON_R * 2, height: ICON_R * 2, borderRadius: ICON_R, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.35)', boxShadow: glow > 0 ? `0 0 ${18 * glow}px rgba(6, 117, 249, ${0.8 * glow})` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={icon} style={{width: ICON_IMG, transform: `rotate(${rot}deg)`}}/>
      </div>
      <div style={{position: 'absolute', left: NAME_X - PX, top: 16, width: 382, fontFamily: 'Aeonik', fontSize: 22, color: C.ink, whiteSpace: 'nowrap'}}>{lane.name}</div>
      <div style={{position: 'absolute', left: NAME_X - PX, top: 40, fontFamily: 'AeonikMono', fontSize: 20, color: C.ink}}>{value}</div>
    </div>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const base = fade(frame, 0, 20);
  const boxOp = fade(frame, 10, 20);
  const safeIn = fade(frame, 8, 14);
  const moveX = ease((frame - 130) / 60);
  const safeCx = SAFE_C1 - (SAFE_C1 - SAFE_C2) * moveX;
  const nodePulse = fade(frame, 65, 8) * (1 - fade(frame, 90, 20)) + fade(frame, 435, 8) * (1 - fade(frame, 458, 22));
  const tickT = ease((frame - 430) / 40);
  const price = (1.123514 + 0.0001 * tickT).toFixed(6);
  const chipOp = fade(frame, 420, 18);
  const chipDrift = ease((frame - 420) / 80);
  const copyOp = [
    fade(frame, 10, 15) * (1 - fade(frame, 110, 18)),
    fade(frame, 130, 18) * (1 - fade(frame, 243, 18)),
    fade(frame, 258, 18) * (1 - fade(frame, 332, 18)),
    fade(frame, 345, 18),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * base}}/>

      <div style={{position: 'absolute', left: 88, top: 166, fontFamily: 'Aeonik', fontSize: 52, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: boxOp}}>{HEADLINE}</div>

      <div style={{position: 'absolute', left: safeCx - 60, top: 586, width: 120, textAlign: 'center', fontFamily: 'AeonikMono', fontSize: 20, color: C.ink, opacity: safeIn}}>{VAULT.symbol}</div>

      <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {LANES.map((lane, i) => {
          const t = ease((frame - 190) / 40);
          if (t <= 0) return null;
          const mid = laneMid(i);
          return <line key={i} x1={184} y1={SAFE_Y} x2={Math.max(184, Math.round(184 + 342 * t) - 2)} y2={Math.round(SAFE_Y + (mid - SAFE_Y) * t)} stroke={C.blue} strokeWidth={3} strokeLinecap="butt"/>;
        })}
      </svg>

      {LANES.map((lane, i) => <IconRow key={i} lane={lane} index={i} frame={frame} icon={assets.icons[i]}/>)}

      <div style={{position: 'absolute', left: safeCx - SAFE_SIZE / 2, top: SAFE_Y - SAFE_SIZE / 2, width: SAFE_SIZE, height: SAFE_SIZE, borderRadius: SAFE_SIZE / 2, boxShadow: nodePulse > 0 ? `0 0 ${30 * nodePulse}px rgba(6, 117, 249, ${0.8 * nodePulse})` : 'none', opacity: safeIn}}>
        <Img src={assets.vault} style={{width: SAFE_SIZE, height: SAFE_SIZE}}/>
      </div>

      {[0, 1, 2, 3, 4].map((i) => {
        const start = 10 + i * 10;
        const t = ease((frame - start) / 38);
        if (t <= 0 || t >= 1) return null;
        const op = Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.85) / 0.15));
        return <Coin key={i} x={-60 + 528 * t} y={SAFE_Y - 24} size={48} src={assets.usdc} opacity={op} rot={wobble(frame, start)}/>;
      })}

      {[0, 1, 2].map((i) => {
        const start = 65 + i * 28;
        const t = ease((frame - start) / 42);
        if (t <= 0 || t >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: SAFE_C1 + SAFE_SIZE / 2 + 8 + 280 * t, top: SAFE_Y - 26, height: 52, borderRadius: 26, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.4)', padding: '0 16px 0 10px', display: 'flex', alignItems: 'center', gap: 10, opacity: Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.9) / 0.1)), whiteSpace: 'nowrap'}}>
            <div style={{position: 'relative', width: 40, height: 40, flexShrink: 0}}>
              <Img src={assets.usdc} style={{width: 40, height: 40}}/>
              <div style={{position: 'absolute', right: -3, bottom: -3, width: 20, height: 20, borderRadius: 10, backgroundColor: C.bg, border: `1px solid ${C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Img src={assets.symbol} style={{width: 12}}/>
              </div>
            </div>
            <span style={{fontFamily: 'AeonikMono', fontSize: 18, color: C.ink}}>yvUSDC-1</span>
          </div>
        );
      })}

      {LANES.map((lane, i) => [0, 1].map((j) => {
        const start = 200 + i * 10 + j * 6;
        const t = ease((frame - start) / 34);
        if (t <= 0 || t >= 1) return null;
        const mid = laneMid(i);
        const cx = 184 + 342 * t;
        const cy = SAFE_Y - (SAFE_Y - mid) * t;
        const op = Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.9) / 0.1));
        return <Coin key={`${i}${j}`} x={cx - 14} y={cy - 14} size={28} src={assets.usdc} opacity={op} rot={wobble(frame, start)}/>;
      }))}

      {LANES.map((lane, i) => [0, 1].map((j) => {
        const start = 350 + i * 12 + j * 7;
        const t = ease((frame - start) / 40);
        if (t <= 0 || t >= 1) return null;
        const mid = laneMid(i);
        const cx = ICON_CX - ICON_R - 342 * t;
        const cy = mid - (mid - SAFE_Y) * t;
        const op = Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.85) / 0.15));
        return <Coin key={`${i}${j}`} x={cx - 16} y={cy - 16} size={32} src={assets.usdc} opacity={op} rot={wobble(frame, start)}/>;
      }))}

      <div style={{position: 'absolute', left: 88 + 32 * (1 - chipDrift), top: 801, height: 48, borderRadius: 24, border: `2px solid ${C.blue}`, backgroundColor: 'rgba(35, 38, 46, 0.4)', padding: '0 16px', display: 'flex', alignItems: 'center', fontFamily: 'AeonikMono', fontSize: 24, color: C.ink, whiteSpace: 'nowrap', opacity: chipOp}}>
        {`1 share = ${price} USDC`}
      </div>

      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PX, top: 948, fontFamily: 'Aeonik', fontSize: 44, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 10}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}
    </AbsoluteFill>
  );
};
