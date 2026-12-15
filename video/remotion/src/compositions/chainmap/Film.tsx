import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {HEADLINE, VAULT_NAME, ASSET, TOTAL_DEBT, STAMP, STRATEGIES, REMOTE_CHAIN, REMOTE_VAULT, COPY} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const fade = (frame: number, start: number, dur = 12) => ease((frame - start) / dur);
const typed = (s: string, frame: number, start: number, step = 2) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((frame - start) / step))));

// Radial map: hub card left, six funded nodes on an even fan, remote node off the Katana spoke.
const HUB = {x: 408, y: 480};
const CARD = {left: 88, top: 380, w: 320, h: 200};
const NODE_W = 300;
const NODE_H = 76;
const NODE_PAD = 14;
const REMOTE = {left: 880, top: 452, w: 190, h: 76};
const BRIDGE_Y = 490;
const PX = 88;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const base = fade(frame, 0, 12);
  const headlineOp = fade(frame, 8, 12);
  const cardIn = back((frame - 22) / 24);
  const headerOp = fade(frame, 42, 8);
  const assetOp = fade(frame, 50, 8);
  const totalOp = fade(frame, 280, 8);
  const stampOp = fade(frame, 402, 10);
  const bridgeP = ease((frame - 330) / 20);
  const remoteIn = fade(frame, 344, 8);
  const copyOp = [
    fade(frame, 70, 10) * (1 - fade(frame, 224, 8)),
    fade(frame, 240, 10) * (1 - fade(frame, 314, 8)),
    fade(frame, 322, 10) * (1 - fade(frame, 398, 8)),
    fade(frame, 402, 10),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1080}>
        {STRATEGIES.map((s, i) => {
          const start = 104 + i * 23;
          const p = ease((frame - start) / 20);
          if (p <= 0) return null;
          const spokeIn = fade(frame, start, 6);
          const x2 = lerp(HUB.x, s.cx, p);
          const y2 = lerp(HUB.y, s.cy, p);
          const w = 4 + s.weight * 20;
          return <line key={s.name} x1={HUB.x} y1={HUB.y} x2={x2} y2={y2} stroke={C.blue} strokeWidth={w} opacity={spokeIn}/>;
        })}
        {bridgeP > 0 && (
          <line x1={850} y1={BRIDGE_Y} x2={lerp(850, REMOTE.left, bridgeP)} y2={BRIDGE_Y} stroke={C.blue} strokeWidth={4} strokeDasharray="10 7" opacity={fade(frame, 330, 8)}/>
        )}
      </svg>

      {STRATEGIES.map((s, i) => {
        const start = 104 + i * 23;
        const nodeIn = fade(frame, start + 14, 8);
        if (nodeIn <= 0) return null;
        return (
          <div key={s.name} style={{position: 'absolute', left: s.cx - NODE_W / 2, top: s.cy - NODE_H / 2, width: NODE_W, height: NODE_H, borderRadius: 10, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.6)', backdropFilter: 'blur(12px)', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)', opacity: nodeIn}}>
            <div style={{position: 'absolute', left: NODE_PAD, top: 12, fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim, whiteSpace: 'nowrap'}}>{s.name}</div>
            <div style={{position: 'absolute', left: NODE_PAD, top: 38, fontFamily: 'AeonikMono', fontSize: 28, color: C.ink, whiteSpace: 'nowrap'}}>{s.debt}</div>
          </div>
        );
      })}

      {remoteIn > 0 && (
        <div style={{position: 'absolute', left: REMOTE.left, top: REMOTE.top, width: REMOTE.w, height: REMOTE.h, borderRadius: 10, border: `3px solid ${C.blue}`, backgroundColor: 'rgba(35, 38, 46, 0.6)', backdropFilter: 'blur(12px)', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)', opacity: remoteIn}}>
          <div style={{position: 'absolute', left: NODE_PAD, top: 14, fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, whiteSpace: 'nowrap'}}>{REMOTE_CHAIN}</div>
          <div style={{position: 'absolute', left: NODE_PAD, top: 40, fontFamily: 'AeonikMono', fontSize: 20, color: C.ink, whiteSpace: 'nowrap'}}>{REMOTE_VAULT}</div>
        </div>
      )}

      {cardIn > 0 && (
        <div style={{position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h, borderRadius: 10, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.6)', backdropFilter: 'blur(12px)', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)', transform: `translateY(${(1 - cardIn) * 560}px)`, opacity: fade(frame, 22, 10)}}>
          <div style={{position: 'absolute', left: 32, top: 18, fontFamily: 'AeonikMono', fontSize: 22, color: C.ink, opacity: headerOp, whiteSpace: 'nowrap'}}>{VAULT_NAME}</div>
          <div style={{position: 'absolute', left: 32, top: 46, fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, opacity: 0.9 * assetOp, whiteSpace: 'nowrap'}}>{`in ${ASSET}`}</div>
          <div style={{position: 'absolute', left: 32, top: 84, fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim, opacity: totalOp, whiteSpace: 'nowrap'}}>at work</div>
          <div style={{position: 'absolute', left: 32, top: 112, fontFamily: 'AeonikMono', fontSize: 24, color: C.ink, opacity: totalOp, whiteSpace: 'nowrap'}}>{typed(TOTAL_DEBT, frame, 300)}</div>
          <div style={{position: 'absolute', left: 32, top: 148, fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, opacity: 0.85 * stampOp, whiteSpace: 'nowrap'}}>{STAMP}</div>
        </div>
      )}

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10) * base}}/>

      <div style={{position: 'absolute', left: PX, top: 158, fontFamily: 'Aeonik', fontSize: 56, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineOp}}>{HEADLINE}</div>
      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PX, top: 940, fontFamily: 'Aeonik', fontSize: 48, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 12}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}

      <AbsoluteFill style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`, backgroundSize: '280px 280px', opacity: 0.05, mixBlendMode: 'overlay'}}/>
    </AbsoluteFill>
  );
};
