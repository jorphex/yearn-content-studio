import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const symbolIn = ease(frame / 12);
  const rise = ease((frame - 6) / 16);
  const barIn = ease((frame - 24) / 14);
  const subIn = ease((frame - 38) / 14);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>
      <Img src={assets.symbol} style={{position: 'absolute', top: 56, right: 64, width: 96, opacity: 0.85 * symbolIn}}/>
      <div style={{position: 'absolute', inset: 0, padding: '0 88px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontFamily: 'AeonikMono', fontSize: 34, fontWeight: 400, letterSpacing: 6, textTransform: 'uppercase', color: C.inkDim, transform: `translateY(${(1 - rise) * 24}px)`}}>YEARN VAULTS</div>
        <div style={{fontFamily: 'Aeonik', fontSize: 104, fontWeight: 700, lineHeight: 1.08, color: C.ink, marginTop: 24, opacity: rise, transform: `translateY(${(1 - rise) * 40}px)`}}>Earn on your crypto</div>
        <div style={{width: 300 * barIn, height: 10, backgroundColor: C.blue, marginTop: 36}}/>
        <div style={{fontFamily: 'Aeonik', fontSize: 40, fontWeight: 400, color: C.inkDim, marginTop: 44, opacity: subIn}}>DeFi's most battle tested yield aggregator</div>
      </div>
      <div style={{position: 'absolute', left: 88, bottom: 64, fontFamily: 'AeonikMono', fontSize: 32, fontWeight: 400, color: C.steel}}>yearn.fi</div>
    </AbsoluteFill>
  );
};
