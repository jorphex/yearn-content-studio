import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C, FPS} from '../../shared/theme';

export const FRAMES = 6 * FPS;
export const EXTENDED_FRAMES = 8 * FPS;
export const mono = 'AeonikMono';
export const muted = '#9ca5b3';
export const line = 'rgba(202, 219, 252, .19)';
export const green = '#75e6ba';
export const panelStyle: CSSProperties = {
  border: `1px solid ${line}`,
  borderRadius: 12,
  background: 'linear-gradient(152deg, #171f2b, #0e131c 70%)',
  boxShadow: '0 30px 78px #0009, 0 1px 0 #ffffff12 inset',
};

const enterEase = Easing.out(Easing.cubic);

export function ease(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

export function Stage({headlines, route, immediate = false, children}: {
  headlines: readonly {start: number; lines: readonly [string, string]}[];
  route: string;
  immediate?: boolean;
  children: ReactNode;
}) {
  const assets = useAssets();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const logo = immediate ? 1 : ease(frame, 0, 11, enterEase);
  const footer = immediate ? 1 : ease(frame, 0, 17, enterEase);
  if (!assets) return null;
  return (
    <AbsoluteFill style={{
      backgroundColor:'#0a0a0a', color:C.ink, fontFamily:'Aeonik', overflow:'hidden',
    }}>
      <Img src={staticFile('yhelper/og-texture.png')} style={{position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'fill'}}/>
      <Img src={assets.symbol} style={{
        position:'absolute', left:76, top:69, width:60,
        opacity:.85*logo, transform:`translateY(${19*(1-logo)}px)`,
      }}/>
      {headlines.map(({start,lines}, index) => {
        const end = headlines[index + 1]?.start ?? durationInFrames + 9;
        const exit = ease(frame, end - 8, end);
        return (
          <div key={start} style={{position:'absolute', top:173, left:75, right:68, fontSize:99, lineHeight:.97, letterSpacing:-3.8, fontWeight:700}}>
            {lines.map((text, row) => {
              const delay = row * 5;
              const rawEnter = ease(frame, start + delay, start + delay + 12, enterEase);
              const enter = immediate && index === 0 ? 0.55 + 0.45 * rawEnter : rawEnter;
              const transform = immediate && index === 0
                ? `translateY(${28 * (1 - rawEnter)}px) scale(${0.92 + 0.08 * rawEnter}) translateX(${-17 * exit}px)`
                : `translateX(${-43 * (1 - enter) - 17 * exit}px)`;
              return (
                <div key={text} style={{
                  color:row ? C.blue : C.ink, opacity:enter*(1-exit),
                  transform,
                  transformOrigin: 'left center',
                }}>{text}</div>
              );
            })}
          </div>
        );
      })}
      {children}
      <div style={{
        position:'absolute', left:76, right:76, top:943, borderTop:`1px solid ${line}`,
        transform:`translateY(${16 * (1 - footer)}px)`, paddingTop:22, opacity:footer,
        fontSize:40, fontWeight:700, letterSpacing:-.9,
      }}>
        yhelper.app<span style={{color:C.blue}}>/{route}</span>
      </div>
    </AbsoluteFill>
  );
}

export function Panel({children, from, to, style}: {
  children: ReactNode;
  from: number;
  to: number;
  style?: CSSProperties;
}) {
  const frame = useCurrentFrame();
  const progress = ease(frame, from, to);
  return (
    <div style={{
      ...panelStyle, position:'absolute', left:75, right:75, top:475, padding:'28px 33px',
      opacity:progress,
      transform:`perspective(1250px) translate3d(0, ${48 * (1 - progress)}px, ${-105 * (1 - progress)}px) rotateX(${-15 * (1 - progress)}deg)`,
      ...style,
    }}>
      {children}
    </div>
  );
}
