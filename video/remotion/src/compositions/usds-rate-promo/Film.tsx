import type {FC} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';

export {FPS};
export const FRAMES = 4 * FPS;
export const RATE = '7.8%';

const USDS = staticFile('tokens/usds-token-official.svg');
const MARGIN = 84;
const PLATE_WIDTH = 912;
const GUTTER = 48;
const ICON_SIZE = 152;
const ICON_WELL_WIDTH = 256;
const ICON_LEFT = ICON_WELL_WIDTH - GUTTER - ICON_SIZE;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sweep = {...clamp, easing: Easing.inOut(Easing.cubic)};
const coast = {...clamp, easing: Easing.out(Easing.cubic)};

export const Film: FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const titleY = interpolate(frame, [0, 27], [29, 0], coast);
  const plateWidth = interpolate(frame, [1, 51], [0, PLATE_WIDTH], sweep);
  const plateY = interpolate(frame, [0, 25], [22, 0], coast);
  const rateX = interpolate(frame, [0, 39], [0, GUTTER], sweep);
  const rateOpacity = interpolate(frame, [0, 9], [0.84, 1], clamp);
  const emblemX = interpolate(frame, [29, 75], [ICON_WELL_WIDTH - ICON_LEFT, 0], sweep);
  const divider = interpolate(frame, [60, 89], [0, 1], sweep);
  const sparkY = interpolate(frame, [66, 92], [56, 0], coast);
  const groveY = interpolate(frame, [73, 100], [56, 0], coast);
  if (!assets) return null;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, color: C.ink, fontFamily: 'Aeonik'}}>
      <Img src={assets.symbol} style={{position: 'absolute', top: 72, left: MARGIN, width: 82, opacity: 0.85}}/>

      <div style={{position: 'absolute', left: MARGIN, top: 209, fontSize: 88, fontWeight: 700, lineHeight: 1, letterSpacing: '-2.5px', transform: `translateY(${titleY}px)`}}>USDS-1</div>

      <div style={{position: 'absolute', left: MARGIN, top: 348, width: PLATE_WIDTH, height: 405, transform: `translateY(${plateY}px)`}}>
        <div style={{position: 'absolute', inset: '0 auto 0 0', width: plateWidth, backgroundColor: C.blue}}/>
        <div style={{position: 'absolute', top: 43, left: rateX, opacity: rateOpacity}}>
          <div style={{fontFamily: 'AeonikFono', fontSize: 234, fontWeight: 700, letterSpacing: '-8px', lineHeight: 1}}>{RATE}</div>
          <div style={{fontFamily: 'AeonikMono', fontSize: 38, marginLeft: 8, marginTop: 30}}>est APY</div>
        </div>
        <div style={{position: 'absolute', right: 0, top: 0, width: ICON_WELL_WIDTH, height: '100%', overflow: 'hidden'}}>
          <Img src={USDS} style={{position: 'absolute', left: ICON_LEFT, top: 88, width: ICON_SIZE, height: ICON_SIZE, transform: `translateX(${emblemX}px)`}}/>
        </div>
      </div>

      <div style={{position: 'absolute', top: 832, left: MARGIN + GUTTER, width: PLATE_WIDTH - 2 * GUTTER}}>
        <div style={{height: 2, width: `${100 * divider}%`, backgroundColor: '#536175'}}/>
        <div style={{position: 'relative', height: 58, marginTop: 22, overflow: 'hidden', fontSize: 39, fontWeight: 700, lineHeight: '56px'}}>
          <span style={{position: 'absolute', left: 0, transform: `translateY(${sparkY}px)`}}>Spark</span>
          <span style={{position: 'absolute', right: 0, transform: `translateY(${groveY}px)`}}>Grove</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
