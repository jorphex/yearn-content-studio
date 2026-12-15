import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, continueRender, cancelRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {TextureLoader} from 'three';
import type {Texture} from 'three';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {COPY, HEADLINE_LINES, PULSE_AT, ROWS, ROW_START, STAMP} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const fade = (frame: number, start: number, dur: number) => ease((frame - start) / dur);
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const pulse = (frame: number, start: number, dur = 16) => Math.sin(Math.PI * ease((frame - start) / dur));
const outCubic = (n: number) => {const t = Math.min(1, Math.max(0, n)); return 1 - Math.pow(1 - t, 3);};

type CoinTex = Record<'styfi' | 'styfix' | 'usdc', Texture | null>;

const COIN_PATHS = {styfi: 'tokens/styfi-token-official.png', styfix: 'tokens/styfix-token-official.png', usdc: 'tokens/usdc-token-128.png'};

const useCoinTextures = (): CoinTex | null => {
  const [tex, setTex] = useState<CoinTex | null>(null);
  const [handle] = useState(() => delayRender('Token coin face textures'));
  useEffect(() => {
    let stopped = false;
    const loader = new TextureLoader();
    const keys = Object.keys(COIN_PATHS) as (keyof CoinTex)[];
    Promise.all(keys.map((key) => new Promise<Texture>((resolve, reject) => {
      const texture = loader.load(staticFile(COIN_PATHS[key]), resolve, undefined, reject);
      texture.colorSpace = 'srgb';
    }))).then((loaded) => {
      if (stopped) return;
      setTex(Object.fromEntries(keys.map((key, i) => [key, loaded[i]])) as CoinTex);
      continueRender(handle);
    }).catch(cancelRender);
    return () => {stopped = true;};
  }, [handle]);
  return tex;
};

// Pop up from an invisible ground, two decelerating turns, settle facing front.
const Coin = ({tex, keyName, size, left, top, age, scaleBoost}: {tex: CoinTex | null; keyName: keyof CoinTex | 'none'; size: number; left: number; top: number; age: number; scaleBoost: number}) => {
  const rise = back(age / 12);
  const offY = (1 - rise) * size * 0.9;
  const scale = Math.max(0.01, ease(age / 12)) * scaleBoost;
  const spin = (4 * Math.PI + Math.PI / 2) * outCubic(age / 44);
  const tilt = 0.3 * (1 - outCubic(age / 44)) + 0.06;
  return (
    <div style={{position: 'absolute', left, top, width: size, height: size, opacity: age > 0 ? 1 : 0, transform: `translateY(${offY}px) scale(${scale})`, transformOrigin: 'center'}}>
      {tex && keyName !== 'none' && tex[keyName] && (
        <ThreeCanvas width={size} height={size} camera={{position: [0, 0, 1.6]}} gl={{antialias: true, alpha: true}}>
          <ambientLight intensity={0.85}/>
          <directionalLight position={[2, 2, 4]} intensity={1.5}/>
          <group rotation={[tilt, -0.06, 0]}>
            <group rotation={[0, 0, spin]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.05, 1.05, 0.34, 64]}/>
              <meshStandardMaterial attach="material-0" color="#5b6472" metalness={0.75} roughness={0.3}/>
              <meshStandardMaterial attach="material-1" map={tex[keyName]} metalness={0.15} roughness={0.45}/>
              <meshStandardMaterial attach="material-2" map={tex[keyName]} metalness={0.15} roughness={0.45}/>
            </mesh>
            </group>
          </group>
        </ThreeCanvas>
      )}
    </div>
  );
};

export const Film = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  const tex = useCoinTextures();
  if (!assets) return null;
  const headlineIn = Math.min(1, Math.max(0, back((frame - 2) / 14)));
  const headlineIn2 = Math.min(1, Math.max(0, back((frame - 6) / 14)));
  const stampIn = fade(frame, 176, 10);
  const copyOp = [
    fade(frame, 34, 10) * (1 - fade(frame, 84, 8)),
    fade(frame, 94, 10) * (1 - fade(frame, 152, 8)),
    fade(frame, 166, 10),
  ];
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10)}}/>

      <div style={{position: 'absolute', left: 88, top: 104, fontFamily: 'Aeonik', fontSize: 52, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn, transform: `translateY(${(1 - headlineIn) * 30}px)`}}>{HEADLINE_LINES[0]}</div>
      <div style={{position: 'absolute', left: 88, top: 170, fontFamily: 'Aeonik', fontSize: 52, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn2, transform: `translateY(${(1 - headlineIn2) * 30}px)`}}>{HEADLINE_LINES[1]}</div>

      {ROWS.map((row, i) => {
        const start = ROW_START[i];
        const rowIn = fade(frame, start, 12);
        const p = pulse(frame, PULSE_AT[i]);
        const valueScale = 1 + 0.14 * p;
        return (
          <div key={row.name} style={{position: 'absolute', left: 0, top: 348 + i * 152, width: 1080, height: 130, opacity: rowIn, transform: `translateY(${(1 - rowIn) * 14}px)`}}>
            <Coin tex={tex} keyName={row.coin as keyof CoinTex} size={96} left={88} top={2} age={frame - start} scaleBoost={1 + 0.1 * p}/>
            <div style={{position: 'absolute', left: 208, top: 4, fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, whiteSpace: 'nowrap'}}>{row.name}</div>
            <div style={{position: 'absolute', left: 208, top: 40, display: 'flex', alignItems: 'baseline', gap: 14}}>
              <span style={{fontFamily: 'Aeonik', fontSize: 56, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', display: 'inline-block', transform: `scale(${valueScale})`, transformOrigin: 'left center'}}>{row.value}</span>
              <span style={{fontFamily: 'AeonikMono', fontSize: 20, color: C.steel, whiteSpace: 'nowrap'}}>{row.unit}</span>
            </div>
          </div>
        );
      })}

      <div style={{position: 'absolute', right: 88, top: 832, fontFamily: 'Aeonik', fontWeight: 700, fontSize: 38, color: C.blue, opacity: stampIn}}>{STAMP}</div>

      {COPY.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: 92, top: 940, fontFamily: 'Aeonik', fontSize: 44, color: C.ink, opacity: copyOp[i], transform: `translateY(${(1 - Math.min(1, copyOp[i] * 3)) * 10}px)`, whiteSpace: 'nowrap'}}>{line}</div>
      ))}
    </AbsoluteFill>
  );
};
