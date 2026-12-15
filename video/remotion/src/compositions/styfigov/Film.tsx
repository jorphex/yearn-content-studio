import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, continueRender, cancelRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {TextureLoader} from 'three';
import type {Texture} from 'three';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {BAR_IN, BOOST_CHIP, CAP_IN, CAP_OUT, CARD_IN, CARD_OUT, CHIP_FLIP, COPY, HEADLINE_LINES, PAIR_IN, PAIR_OUT, PASSED_AT, PULSE_AT, RATES, ROW_START, STAMP} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const fade = (frame: number, start: number, dur: number) => ease((frame - start) / dur);
const back = (n: number) => {const t = Math.min(1, Math.max(0, n)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);};
const pulse = (frame: number, start: number, dur = 16) => Math.sin(Math.PI * ease((frame - start) / dur));
const outCubic = (n: number) => {const t = Math.min(1, Math.max(0, n)); return 1 - Math.pow(1 - t, 3);};

type CoinTex = Record<'yfi' | 'styfi' | 'usdc', Texture | null>;

const COIN_PATHS = {yfi: 'tokens/yfi-token-official.png', styfi: 'tokens/styfi-token-official.png', usdc: 'tokens/usdc-token-128.png'};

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
        <ThreeCanvas width={size} height={size} camera={{position: [0, 0, 1.75]}} gl={{antialias: true, alpha: true}}>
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
  const stampIn = fade(frame, 264, 10);
  const pairOut = 1 - fade(frame, PAIR_OUT, 8);
  const cardIn = fade(frame, CARD_IN, 10);
  const cardOut = 1 - fade(frame, CARD_OUT, 8);
  const cardOp = cardIn * cardOut;
  const passed = back((frame - PASSED_AT) / 12);
  const chipFlip = pulse(frame, CHIP_FLIP);
  const barIn = fade(frame, BAR_IN, 6);
  const barFill = ease((frame - BAR_IN) / 24);
  const barLabel = fade(frame, BAR_IN + 16, 8);
  const barLabel2 = fade(frame, BAR_IN + 22, 6);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10)}}/>

      <div style={{position: 'absolute', left: 88, top: 104, fontFamily: 'Aeonik', fontSize: 52, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn, transform: `translateY(${(1 - headlineIn) * 30}px)`}}>{HEADLINE_LINES[0]}</div>
      <div style={{position: 'absolute', left: 88, top: 170, fontFamily: 'Aeonik', fontSize: 52, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn2, transform: `translateY(${(1 - headlineIn2) * 30}px)`}}>{HEADLINE_LINES[1]}</div>

      {/* Beat 2: YFI 1:1 into stYFI, centered */}
      <div style={{position: 'absolute', left: 329, top: 400, width: 130, height: 130, opacity: pairOut}}>
        <Coin tex={tex} keyName="yfi" size={130} left={0} top={0} age={frame - PAIR_IN[0]} scaleBoost={1}/>
      </div>
      <div style={{position: 'absolute', left: 515, top: 448, fontFamily: 'AeonikMono', fontSize: 30, color: C.steel, opacity: fade(frame, PAIR_IN[1], 10) * pairOut}}>1:1</div>
      <div style={{position: 'absolute', left: 621, top: 400, width: 130, height: 130, opacity: pairOut}}>
        <Coin tex={tex} keyName="styfi" size={130} left={0} top={0} age={frame - PAIR_IN[1]} scaleBoost={1}/>
      </div>

      {/* Beat 3: proposal card */}
      <div style={{position: 'absolute', left: 88, top: 380, width: 904, opacity: cardOp, transform: `translateY(${(1 - cardIn) * 16}px)`}}>
        <div style={{border: `2px solid ${C.line}`, borderRadius: 24, padding: '36px 44px'}}>
          <div style={{fontFamily: 'AeonikMono', fontSize: 20, color: C.inkDim, letterSpacing: 2}}>GOVERNANCE PROPOSAL</div>
          <div style={{fontFamily: 'Aeonik', fontSize: 44, fontWeight: 700, color: C.ink, marginTop: 18}}>Set the revenue split</div>
          <div style={{display: 'flex', gap: 24, marginTop: 30, alignItems: 'center'}}>
            <span style={{fontFamily: 'AeonikMono', fontSize: 28, color: C.blue, transform: `scale(${1 + 0.08 * chipFlip})`, transformOrigin: 'left center', display: 'inline-block'}}>AYE 52</span>
            <span style={{fontFamily: 'AeonikMono', fontSize: 28, color: C.steel}}>NAY 12</span>
          </div>
        </div>
        <div style={{position: 'absolute', right: 44, top: 96, fontFamily: 'Aeonik', fontWeight: 700, fontSize: 40, color: C.blue, border: `3px solid ${C.blue}`, borderRadius: 12, padding: '10px 22px', transform: `rotate(-8deg) scale(${Math.max(0.01, passed)})`, transformOrigin: 'center', opacity: passed > 0.01 ? 1 : 0}}>PASSED</div>
      </div>

      {/* Beat 4+: rate rig */}
      {RATES.map((row, i) => {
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

      {/* 2.5x boost chip on the stYFI row */}
      <div style={{position: 'absolute', left: 780, top: 380, fontFamily: 'AeonikMono', fontSize: 24, color: C.blue, border: `2px solid ${C.blue}`, borderRadius: 22, padding: '8px 18px', opacity: fade(frame, ROW_START[0], 12), transform: `scale(${1 + 0.06 * pulse(frame, PULSE_AT[0])})`, transformOrigin: 'center', whiteSpace: 'nowrap'}}>{BOOST_CHIP}</div>

      {/* Beat 5: 90/10 revenue bar, fills left to right */}
      <div style={{position: 'absolute', left: 88, top: 680, width: 904, height: 80, opacity: barIn, transform: `translateY(${(1 - barIn) * 14}px)`}}>
        <div style={{display: 'flex', width: 904, height: 80, borderRadius: 12, overflow: 'hidden'}}>
          <div style={{width: `${90 * barFill}%`, backgroundColor: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontFamily: 'Aeonik', fontSize: 40, fontWeight: 700, color: '#ffffff', opacity: barLabel}}>90%</span>
          </div>
          <div style={{flex: 1, backgroundColor: C.line, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontFamily: 'AeonikMono', fontSize: 18, color: C.inkDim, opacity: barLabel2}}>10%</span>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10}}>
          <span style={{fontFamily: 'AeonikMono', fontSize: 18, color: C.inkDim, opacity: barIn}}>stakers</span>
          <span style={{fontFamily: 'AeonikMono', fontSize: 18, color: C.inkDim, opacity: barIn}}>treasury</span>
        </div>
      </div>

      <div style={{position: 'absolute', right: 88, top: 832, fontFamily: 'Aeonik', fontWeight: 700, fontSize: 38, color: C.blue, opacity: stampIn}}>{STAMP}</div>

      {COPY.map((line, i) => {
        const op = fade(frame, CAP_IN[i], 10) * (1 - fade(frame, CAP_OUT[i], 8));
        const size = i === COPY.length - 1 ? 56 : 44;
        const weight = i === COPY.length - 1 ? 700 : 400;
        return (
          <div key={i} style={{position: 'absolute', left: 92, top: 940, fontFamily: 'Aeonik', fontSize: size, fontWeight: weight, color: C.ink, opacity: op, transform: `translateY(${(1 - Math.min(1, op * 3)) * 10}px)`, whiteSpace: 'nowrap'}}>{line}</div>
        );
      })}
    </AbsoluteFill>
  );
};
