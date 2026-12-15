import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {HEADLINE, COPY} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const fade = (frame: number, start: number, dur = 14) => ease((frame - start) / dur);
const pulse = (frame: number, start: number, rise = 5, fall = 12) => fade(frame, start, rise) * (1 - fade(frame, start + rise, fall));
const wobble = (frame: number, start: number) => 10 * Math.sin((frame - start) * 0.6);

const ROBOT_C = {x: 160, y: 470};
const BRAIN_C = {x: 540, y: 470};
const SAFE_C = {x: 912, y: 470};
const ROBOT_R = 72, BRAIN_R = 64, SAFE_R = 64;
const PX = 88;

const norm = (dx: number, dy: number) => {const l = Math.hypot(dx, dy); return {x: dx / l, y: dy / l};};
const u1 = norm(BRAIN_C.x - ROBOT_C.x, BRAIN_C.y - ROBOT_C.y);
const u2 = norm(SAFE_C.x - BRAIN_C.x, SAFE_C.y - BRAIN_C.y);
const on = (a: {x: number; y: number}, b: {x: number; y: number}, t: number) => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const brainEdge = {x: BRAIN_C.x - BRAIN_R * u1.x, y: BRAIN_C.y - BRAIN_R * u1.y};
const COIN_FROM = {x: BRAIN_C.x + BRAIN_R * u2.x, y: BRAIN_C.y + BRAIN_R * u2.y};
const COIN_TO = {x: SAFE_C.x - SAFE_R * u2.x, y: SAFE_C.y - SAFE_R * u2.y};

const Coin: React.FC<{x: number; y: number; size: number; src: string; opacity: number; rot: number}> = ({x, y, size, src, opacity, rot}) => (
  <Img src={src} style={{position: 'absolute', left: x, top: y, width: size, height: size, opacity, transform: `rotate(${rot}deg)`}}/>
);

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const base = fade(frame, 0, 14);
  const headlineOp = fade(frame, 8, 14);
  const robotIn = fade(frame, 88, 12);
  const robotGlow = pulse(frame, 96, 6, 16);
  const lineT = ease((frame - 94) / 16);
  const reportT = back((frame - 102) / 22);
  const pStart = {x: ROBOT_C.x + ROBOT_R * u1.x, y: ROBOT_C.y + ROBOT_R * u1.y};
  const pDock = {x: BRAIN_C.x, y: BRAIN_C.y + BRAIN_R + 58};
  const pNow = on(pStart, pDock, Math.max(0, reportT));
  const reportOp = fade(frame, 100, 10);
  const sparkT = ease((frame - 100) / 24);
  const tendOp = fade(frame, 136, 8) * (1 - fade(frame, 164, 10));
  const brainWakeV = fade(frame, 124, 12);
  const sparkOp = reportOp * (1 - brainWakeV);
  const brainGlow = pulse(frame, 128, 6, 18);
  const brainScale = 1 + 0.05 * brainGlow;
  const burstT = ease((frame - 126) / 24);
  const safeIn = fade(frame, 166, 12);
  const safePulse = pulse(frame, 208, 6, 20);
  const safeScale = 1 + 0.04 * safePulse;
  const typedReport = 'report'.slice(0, Math.max(0, Math.min(6, Math.floor((frame - 100) / 3))));
  const typedTend = 'tend'.slice(0, Math.max(0, Math.min(4, Math.floor((frame - 136) / 4))));
  const harvestT = Math.max(0, Math.min(7, Math.floor((frame - 170) / 3)));
  const chipText = frame < 170 ? typedReport : 'harvest'.slice(0, harvestT);
  // Inner-frame camera: brain close-up, zoom out to robot + brain, zoom out to wide.
  const z1 = ease((frame - 88) / 14);
  const z2 = ease((frame - 166) / 14);
  const camS = 1.7 - 0.42 * z1 - 0.28 * z2;
  // Origin solved so the robot+brain pair is centered on screen in phase 2.
  const camX = 540 - 868.57 * z1 + 868.57 * z2;
  const copyOp = [
    fade(frame, 4, 12) * (1 - fade(frame, 72, 10)),
    fade(frame, 92, 12) * (1 - fade(frame, 160, 10)),
    fade(frame, 214, 12),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>
      <AbsoluteFill style={{transform: `scale(${camS})`, transformOrigin: `${camX}px 470px`}}>
        <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {lineT > 0 && <line x1={pStart.x} y1={pStart.y} x2={pStart.x + (brainEdge.x - pStart.x) * Math.max(0, lineT - 0.02)} y2={pStart.y + (brainEdge.y - pStart.y) * Math.max(0, lineT - 0.02)} stroke={C.blue} strokeWidth={4} strokeLinecap="butt"/>}
          {lineT >= 1 && <line x1={pStart.x} y1={pStart.y} x2={brainEdge.x} y2={brainEdge.y} stroke={C.blue} strokeWidth={2} strokeDasharray="3 9" strokeDashoffset={-(frame * 2) % 12} opacity={0.5}/>}
          {safeIn > 0 && <line x1={COIN_FROM.x} y1={COIN_FROM.y} x2={COIN_TO.x} y2={COIN_TO.y} stroke={C.blue} strokeWidth={4} strokeLinecap="butt"/>}
          {safeIn > 0 && <line x1={COIN_FROM.x} y1={COIN_FROM.y} x2={COIN_TO.x} y2={COIN_TO.y} stroke={C.blue} strokeWidth={2} strokeDasharray="3 9" strokeDashoffset={-(frame * 2) % 12} opacity={0.5}/>}
        </svg>

        <div style={{position: 'absolute', left: ROBOT_C.x - ROBOT_R, top: ROBOT_C.y - ROBOT_R, width: ROBOT_R * 2, height: ROBOT_R * 2, borderRadius: ROBOT_R, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.35)', boxShadow: robotGlow > 0 ? `0 0 ${28 * robotGlow}px rgba(6, 117, 249, ${0.8 * robotGlow})` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: robotIn, transform: `perspective(900px) rotateY(${(1 - robotIn) * -38}deg)`}}>
          <Img src={assets.robots[0]} style={{width: 84}}/>
        </div>

        <div style={{position: 'absolute', left: BRAIN_C.x - BRAIN_R, top: BRAIN_C.y - BRAIN_R, width: BRAIN_R * 2, height: BRAIN_R * 2, borderRadius: BRAIN_R, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.35)', boxShadow: brainGlow > 0 ? `0 0 ${30 * brainGlow}px rgba(6, 117, 249, ${0.85 * brainGlow})` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6 + 0.4 * brainWakeV, transform: `scale(${brainScale}) perspective(900px) rotateY(${(1 - brainWakeV) * 14}deg)`}}>
          <Img src={assets.icons[2]} style={{width: 76, opacity: 0.85 + 0.15 * brainWakeV}}/>
        </div>

        {burstT > 0 && burstT < 1 && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const ang = (k * 45 + (k % 2) * 12) * Math.PI / 180;
          const dist = 26 + 64 * burstT;
          const op = (1 - burstT) * 0.9;
          const size = 9 - 5 * burstT;
          return <div key={k} style={{position: 'absolute', left: BRAIN_C.x + Math.cos(ang) * dist - size / 2, top: BRAIN_C.y + Math.sin(ang) * dist - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: k % 2 ? C.blue : C.ink, opacity: op}}/>;
        })}

        {safeIn > 0 && (
          <div style={{position: 'absolute', left: SAFE_C.x - SAFE_R, top: SAFE_C.y - SAFE_R, width: SAFE_R * 2, height: SAFE_R * 2, borderRadius: SAFE_R, opacity: safeIn, transform: `scale(${safeScale}) perspective(900px) rotateY(${(1 - safeIn) * 32}deg)`}}>
            <Img src={assets.vault} style={{width: SAFE_R * 2, height: SAFE_R * 2}}/>
          </div>
        )}

        {sparkOp > 0 && (
          <div style={{position: 'absolute', left: on(pStart, brainEdge, sparkT).x - 5, top: on(pStart, brainEdge, sparkT).y - 5, width: 10, height: 10, borderRadius: 5, backgroundColor: C.blue, boxShadow: '0 0 14px 4px rgba(6, 117, 249, 0.9)', opacity: sparkOp}}/>
        )}

        {reportOp > 0 && (
          <div style={{position: 'absolute', left: pNow.x - 72, top: pNow.y - 26, width: 144, height: 52, borderRadius: 10, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.55)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'AeonikMono', fontSize: 26, lineHeight: 1.15, color: C.ink, opacity: reportOp, whiteSpace: 'nowrap'}}>{chipText}</div>
        )}
        {tendOp > 0 && (
          <div style={{position: 'absolute', left: ROBOT_C.x - 72, top: ROBOT_C.y + ROBOT_R + 32, width: 144, height: 52, borderRadius: 10, border: `2px solid ${C.line}`, backgroundColor: 'rgba(35, 38, 46, 0.55)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'AeonikMono', fontSize: 26, lineHeight: 1.15, color: C.ink, opacity: tendOp, whiteSpace: 'nowrap'}}>{typedTend}</div>
        )}

        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => {
          const start = 170 + i * 14;
          const t = ease((frame - start) / 24);
          if (t <= 0 || t >= 1) return null;
          const arc = Math.sin(t * Math.PI) * -20;
          const mainP = on(COIN_FROM, COIN_TO, t);
          const op = Math.min(1, t * 5) * (1 - Math.max(0, (t - 0.85) / 0.15));
          const size = 40 + (i % 3) * 4;
          return (
            <React.Fragment key={i}>
              {[0.08, 0.16].map((off, e) => {
                const tE = t - off;
                if (tE <= 0 || tE >= 1) return null;
                const pE = on(COIN_FROM, COIN_TO, tE);
                return <Coin key={e} x={pE.x - 22} y={pE.y - 22 + Math.sin(tE * Math.PI) * -20} size={size * (0.8 - e * 0.2)} src={assets.usdc} opacity={op * (0.35 - e * 0.15)} rot={wobble(frame, start)}/>;
              })}
              <Coin x={mainP.x - 22} y={mainP.y - 22 + arc} size={size} src={assets.usdc} opacity={op} rot={wobble(frame, start)}/>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * base}}/>
      <div style={{position: 'absolute', left: PX, top: 158, fontFamily: 'Aeonik', fontSize: 56, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineOp}}>{HEADLINE}</div>
      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PX, top: 940, fontFamily: 'Aeonik', fontSize: 48, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 12}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}

      <AbsoluteFill style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`, backgroundSize: '280px 280px', opacity: 0.05, mixBlendMode: 'overlay'}}/>
    </AbsoluteFill>
  );
};
