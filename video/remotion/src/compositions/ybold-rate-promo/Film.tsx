import type {FC} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';

export {FPS};
export const FRAMES = FPS * 4;

const RATE = '50%+';
const ICON = staticFile('tokens/ybold-token-official.png');
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = {...clamp, easing: Easing.out(Easing.cubic)};

export const Film: FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const hookScale = interpolate(frame, [0, 4, 10], [0.98, 1.035, 1], clamp);
  const rateOpacity = interpolate(frame, [4, 8], [0, 1], clamp);
  const rateY = interpolate(frame, [4, 12, 18], [28, -7, 0], clamp);
  const iconX = interpolate(frame, [10, 26, 33], [356, -11, 0], easeOut);
  const iconTurn = interpolate(frame, [10, 20, 33], [0.12, 0.71, 1], easeOut);
  const iconScale = interpolate(frame, [10, 26, 36], [0.79, 1.1, 1], clamp);
  const iconAngle = interpolate(frame, [10, 26, 35], [46, -9, 0], easeOut);
  const trailOpacity = interpolate(frame, [10, 15, 28], [0, 0.9, 0], clamp);
  const pulseOpacity = interpolate(frame, [22, 26, 43], [0, 0.9, 0], clamp);
  const pulseScale = interpolate(frame, [22, 43], [0.8, 1.64], easeOut);
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, color: C.ink, fontFamily: 'Aeonik'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 410px 215px at 50% 76%, #152A4C, transparent)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 72, left: 80, width: 82, opacity: 0.85}}/>

      <div style={{position: 'absolute', top: 179, width: '100%', textAlign: 'center', fontSize: 91, fontWeight: 700, letterSpacing: '-2px', transform: `scale(${hookScale})`}}>
        BOLD NUMBERS
      </div>

      <div style={{position: 'absolute', top: 296, width: '100%', textAlign: 'center', opacity: rateOpacity, transform: `translateY(${rateY}px)`}}>
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 19}}>
          <div style={{fontFamily: 'AeonikFono', fontSize: 215, lineHeight: 1.08, fontWeight: 700, color: C.blue}}>{RATE}</div>
          <div style={{fontSize: 57, fontWeight: 700}}>APY</div>
        </div>
        <div style={{fontFamily: 'AeonikMono', fontSize: 33}}>Past 7 days · annualized</div>
      </div>

      <div style={{position: 'absolute', top: 638, left: 420, width: 240, height: 240}}>
        <div style={{position: 'absolute', inset: 0, border: '3px solid #5AA7FF', borderRadius: '50%', boxShadow: '0 0 30px #0675F9', opacity: pulseOpacity, transform: `scale(${pulseScale})`}}/>
        <svg width="190" height="114" viewBox="0 0 190 114" aria-hidden style={{position: 'absolute', top: 63, left: 137 + iconX, opacity: trailOpacity}}>
          <defs>
            <linearGradient id="bold-trail">
              <stop stopColor="#58A9FF"/>
              <stop offset="1" stopColor={C.blue} stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d="M0 36h165M28 57h150M8 78h145" fill="none" stroke="url(#bold-trail)" strokeWidth="7" strokeLinecap="round"/>
        </svg>
        <div style={{position: 'absolute', inset: 0, opacity: interpolate(frame, [10, 14], [0, 1], clamp), transform: `translateX(${iconX}px) scale(${iconScale}) rotate(${iconAngle}deg) scaleX(${iconTurn})`}}>
          <Img src={ICON} style={{position: 'absolute', inset: 9, width: 222, height: 222, borderRadius: '50%', filter: 'drop-shadow(0 14px 24px #0008)'}}/>
        </div>
      </div>

      <div style={{position: 'absolute', top: 912, width: '100%', textAlign: 'center', fontSize: 44, fontWeight: 700}}>
        Staked yBOLD
      </div>
    </AbsoluteFill>
  );
};
