import type {CSSProperties, FC} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';
import {SwanCoin} from './SwanCoin';

export {FPS};
export const FRAMES = 4 * FPS;
export const RATE = '468%';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const settle = {...clamp, easing: Easing.inOut(Easing.cubic)};
const captionFace: CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden'};

export const Film: FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const rateScale = interpolate(frame, [0, 6, 14, 23, 39], [0.92, 1.035, 1, 1.045, 1], clamp);
  const closeY = interpolate(frame, [49, 71], [18, 0], settle);
  const closeOpacity = interpolate(frame, [48, 70], [0, 1], settle);
  const flip = interpolate(frame, [86, 100], [0, 180], settle);
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, color: C.ink, fontFamily: 'Aeonik'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 415px 245px at 50% 75%, #142748 0%, transparent 100%)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 72, left: 80, width: 82, opacity: 0.85}}/>

      <div style={{position: 'absolute', top: 193, width: '100%', textAlign: 'center'}}>
        <div style={{fontSize: 61, fontWeight: 700}}>yvSWAN</div>
        <div style={{fontFamily: 'AeonikFono', fontSize: 235, fontWeight: 700, lineHeight: 1.09, color: C.blue, transform: `scale(${rateScale})`}}>{RATE}</div>
        <div style={{fontFamily: 'AeonikMono', fontSize: 44}}>est. APY</div>
      </div>

      <SwanCoin frame={frame}/>
      <div style={{position: 'absolute', top: 955, width: '100%', height: 55, textAlign: 'center', fontSize: 36, lineHeight: '55px', perspective: 460, opacity: closeOpacity, transform: `translateY(${closeY}px)`}}>
        <div style={{...captionFace, transform: `rotateX(${flip}deg)`}}>Auto-compound SWAN</div>
        <div style={{...captionFace, fontWeight: 700, transform: `rotateX(${flip - 180}deg)`}}>Only on Yearn</div>
      </div>
    </AbsoluteFill>
  );
};
