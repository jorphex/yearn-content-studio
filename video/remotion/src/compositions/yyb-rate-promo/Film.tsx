import type {CSSProperties, FC} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';
import {YybCoin} from './YybCoin';

export {FPS};
export const FRAMES = 4 * FPS;
export const RATE = '46.7%';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const settle = {...clamp, easing: Easing.inOut(Easing.cubic)};
const captionFace: CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden'};

export const Film: FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const rateScale = interpolate(frame, [0, 8, 24, 37, 54], [0.94, 1.035, 1, 1.025, 1], clamp);
  const closeY = interpolate(frame, [49, 71], [16, 0], settle);
  const closeOpacity = interpolate(frame, [48, 70], [0, 1], settle);
  const flip = interpolate(frame, [86, 100], [0, 180], settle);
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, color: C.ink, fontFamily: 'Aeonik'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 430px 234px at 50% 76%, #102D37, transparent)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 72, left: 80, width: 82, opacity: 0.85}}/>

      <div style={{position: 'absolute', top: 193, width: '100%', textAlign: 'center'}}>
        <div style={{fontSize: 61, fontWeight: 700}}>yYB Auto-Compounder</div>
        <div style={{fontFamily: 'AeonikFono', fontSize: 220, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-7px', color: C.blue, transform: `scale(${rateScale})`}}>{RATE}</div>
        <div style={{fontFamily: 'AeonikMono', fontSize: 44}}>est. APY</div>
      </div>

      <YybCoin frame={frame}/>
      <div style={{position: 'absolute', top: 955, width: '100%', height: 55, textAlign: 'center', fontSize: 36, lineHeight: '55px', perspective: 460, opacity: closeOpacity, transform: `translateY(${closeY}px)`}}>
        <div style={{...captionFace, transform: `rotateX(${flip}deg)`}}>Auto-compound yYB</div>
        <div style={{...captionFace, fontWeight: 700, transform: `rotateX(${flip - 180}deg)`}}>Only on Yearn</div>
      </div>
    </AbsoluteFill>
  );
};
