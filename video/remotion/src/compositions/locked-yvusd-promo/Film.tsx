import type {FC} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';

export {FPS};
export const FRAMES = FPS * 4;
export const RATE = '10%+';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const coast = {...clamp, easing: Easing.out(Easing.cubic)};
const seal = staticFile('tokens/yvusd-token-official.png');

export const Film: FC<{keepLogo?: boolean}> = ({keepLogo = false}) => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const x = interpolate(frame, [0, 14], [-318, 0], {...clamp, easing: Easing.in(Easing.quad)});
  const y = interpolate(frame, [0, 14], [97, 0], {...clamp, easing: Easing.in(Easing.quad)});
  const tilt = interpolate(frame, [0, 14], [-46, 0], clamp);
  const flip = interpolate(frame, [12, 26], [0, Math.PI], clamp);
  const showSeal = flip >= Math.PI / 2;
  const faceWidth = Math.max(0.055, Math.abs(Math.cos(flip)));
  const size = interpolate(frame, [0, 14, 24, 32, 40], [0.56, 0.67, 1.12, 0.975, 1], clamp);
  const rateScale = interpolate(frame, [0, 5, 11, 18, 30], [0.91, 1.04, 1, 1.05, 1], clamp);
  const symbolOpacity = keepLogo ? 0.85 : interpolate(frame, [12, 19], [0.85, 0], clamp);
  const gateOpacity = interpolate(frame, [0, 11, 19, 27], [0.85, 1, 0.8, 0], clamp);
  const burst = interpolate(frame, [12, 17, 41], [0, 0.95, 0], clamp);
  const wave = interpolate(frame, [15, 42], [0.52, 1.52], coast);
  const trailOpacity = interpolate(frame, [0, 8, 15, 24], [0.45, 0.85, 1, 0], clamp);
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: 'Aeonik'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 415px 245px at 50% 75%, #142748 0%, transparent 100%)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 72, left: 80, width: 82, opacity: symbolOpacity}}/>

      <div style={{position: 'absolute', top: 193, width: '100%', textAlign: 'center'}}>
        <div style={{fontSize: 61, fontWeight: 700, color: C.ink}}>Locked yvUSD</div>
        <div style={{fontFamily: 'AeonikFono', fontSize: 235, fontWeight: 700, lineHeight: 1.09, color: C.blue, transform: `scale(${rateScale})`}}>{RATE}</div>
        <div style={{fontFamily: 'AeonikMono', fontSize: 44, color: C.ink}}>est APY</div>
      </div>

      <div style={{position: 'absolute', top: 631, left: 389, width: 302, height: 302}}>
        <svg width="302" height="302" viewBox="0 0 302 302" style={{position: 'absolute', opacity: gateOpacity}} aria-hidden>
          <circle cx="151" cy="151" r="120" fill="#0D1C32" fillOpacity="0.75" stroke="#336FC3" strokeWidth="2"/>
          <path d="M31 151A120 120 0 0 1 151 31M271 151A120 120 0 0 1 151 271" fill="none" stroke="#459BFF" strokeWidth="6" strokeLinecap="round"/>
          <path d="M116 138v-29a35 35 0 0 1 70 0v29" fill="none" stroke="#459BFF" strokeWidth="12"/>
          <rect x="96" y="127" width="110" height="83" rx="17" fill={C.blue}/>
          <path d="M151 160v19" stroke={C.ink} strokeWidth="8" strokeLinecap="round"/>
        </svg>
        <div style={{position: 'absolute', inset: 4, border: '4px solid #5AA7FF', borderRadius: '50%', boxShadow: '0 0 34px #167DFF', opacity: burst, transform: `scale(${wave})`}}/>
        <svg width="230" height="85" viewBox="0 0 230 85" style={{position: 'absolute', top: 151 + y, left: x - 77, opacity: trailOpacity, transform: 'rotate(-17deg)', transformOrigin: 'right center'}} aria-hidden>
          <defs>
            <linearGradient id="usdc-trail">
              <stop stopColor="#0875F9" stopOpacity="0"/>
              <stop offset="1" stopColor="#5AA7FF"/>
            </linearGradient>
          </defs>
          <path d="M0 22H215M35 43H215M80 64H215" stroke="url(#usdc-trail)" strokeWidth="5" strokeLinecap="round"/>
        </svg>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${size}) scaleX(${faceWidth})`}}>
          <Img src={showSeal ? seal : assets.usdc} style={{width: '100%', height: '100%', display: 'block', borderRadius: '50%', objectFit: 'cover', boxShadow: '0 14px 35px #0008'}}/>
        </div>
      </div>
    </AbsoluteFill>
  );
};
