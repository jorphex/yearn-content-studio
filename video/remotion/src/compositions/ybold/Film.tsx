import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {BOLD_IN, BOLD_OUT, CAP_IN, CAP_OUT, CHIP_AT, COPY, HEADLINE_LINES, HEADLINE_OUT, LESSON_IN, NOTE_AT, PATH_ARROWS, PATH_LABEL, PATH_LINE, PATH_PILLS, PILL_IN, RATE_NOTE, RATE_ROWS, RATE_ROWS_IN, RATE_LABEL, REBAL_CHIP, ROW_START, STAMP, STAMP_AT, YB_IN, YB_OUT, YBOLD_TITLE_LINES, YIELD_ROWS, ZERO_AT, ZERO_CHIP} from './data';

const ease = (n: number) => {const t = Math.min(1, Math.max(0, n)); return t * t * (3 - 2 * t);};
const fade = (frame: number, start: number, dur: number) => ease((frame - start) / dur);
const pulse = (frame: number, start: number, dur = 16) => Math.sin(Math.PI * ease((frame - start) / dur));

export const Film = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const headlineIn1 = fade(frame, 2, 14);
  const headlineIn2 = fade(frame, 6, 14);
  const headlineOut = 1 - fade(frame, HEADLINE_OUT, 8);
  const boldIn = fade(frame, BOLD_IN, 10);
  const boldOut = 1 - fade(frame, BOLD_OUT, 8);
  const boldOp = boldIn * boldOut;
  const ybIn = fade(frame, YB_IN, 10);
  const ybOut = 1 - fade(frame, YB_OUT, 8);
  const ybOp = ybIn * ybOut;
  const lessonIn = fade(frame, LESSON_IN, 10);
  const rowBPulse = pulse(frame, RATE_ROWS_IN[0] + 8);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 45% at 50% 108%, rgba(18, 46, 94, 0.55), transparent 70%)'}}/>

      <Img src={assets.symbol} style={{position: 'absolute', top: 44, right: 88, width: 84, opacity: 0.85 * fade(frame, 4, 10)}}/>

      {/* Beat 1: hook */}
      <div style={{position: 'absolute', left: 88, top: 104, fontFamily: 'Aeonik', fontSize: 64, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn1 * headlineOut, transform: `translateY(${(1 - headlineIn1) * 30}px)`}}>{HEADLINE_LINES[0]}</div>
      <div style={{position: 'absolute', left: 88, top: 186, fontFamily: 'Aeonik', fontSize: 64, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap', opacity: headlineIn2 * headlineOut, transform: `translateY(${(1 - headlineIn2) * 30}px)`}}>{HEADLINE_LINES[1]}</div>

      {/* Beat 2: the earn path */}
      <div style={{position: 'absolute', left: 88, top: 380, width: 904, opacity: boldOp, transform: `translateY(${(1 - boldIn) * 16}px)`}}>
        <div style={{border: `2px solid ${C.line}`, borderRadius: 24, padding: '44px 52px'}}>
          <div style={{fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, letterSpacing: 2}}>{PATH_LABEL}</div>
          <div style={{display: 'flex', gap: 22, marginTop: 40, alignItems: 'center', justifyContent: 'space-between', width: 800}}>
            {PATH_PILLS.map((pill, i) => (
              <React.Fragment key={pill}>
                {i > 0 && (
                  <div style={{fontFamily: 'AeonikMono', fontSize: 24, color: C.steel, textAlign: 'center', opacity: fade(frame, PILL_IN[i], 10)}}>
                    <span style={{fontSize: 40, color: C.blue, display: 'block', lineHeight: 1.1}}>{'\u2192'}</span>
                    {PATH_ARROWS[i - 1]}
                  </div>
                )}
                <div style={{border: `3px solid ${C.blue}`, borderRadius: 28, padding: '16px 30px', fontFamily: 'AeonikMono', fontSize: 40, color: C.blue, opacity: fade(frame, PILL_IN[i], 10)}}>{pill}</div>
              </React.Fragment>
            ))}
          </div>
          <div style={{fontFamily: 'Aeonik', fontSize: 34, color: C.steel, marginTop: 40, opacity: fade(frame, PILL_IN[2] + 12, 10)}}>{PATH_LINE}</div>
        </div>
      </div>

      {/* Beat 3: why the yield exists */}
      <div style={{position: 'absolute', left: 88, top: 340, width: 904, opacity: ybOp, transform: `translateY(${(1 - ybIn) * 16}px)`}}>
        <div style={{border: `2px solid ${C.line}`, borderRadius: 24, padding: '44px 52px'}}>
          <div style={{fontFamily: 'Aeonik', fontSize: 40, fontWeight: 700, color: C.ink, lineHeight: 1.25}}>
            <div>{YBOLD_TITLE_LINES[0]}</div>
            <div>{YBOLD_TITLE_LINES[1]}</div>
          </div>
          {YIELD_ROWS.map((row, i) => {
            const rowIn = fade(frame, ROW_START[i], 10);
            return (
              <div key={row.label} style={{marginTop: i === 0 ? 28 : 20, opacity: rowIn, transform: `translateY(${(1 - rowIn) * 12}px)`}}>
                <div style={{fontFamily: 'Aeonik', fontSize: 32, fontWeight: 700, color: C.blue}}>{row.label}</div>
                <div style={{fontFamily: 'AeonikMono', fontSize: 24, color: C.steel, marginTop: 8}}>{row.note}</div>
              </div>
            );
          })}
          <div style={{display: 'inline-block', marginTop: 30, border: `2px solid ${C.blue}`, borderRadius: 24, padding: '10px 22px', fontFamily: 'AeonikMono', fontSize: 24, color: C.blue, opacity: fade(frame, CHIP_AT, 10), transform: `scale(${1 + 0.05 * pulse(frame, CHIP_AT)})`, transformOrigin: 'left center'}}>{REBAL_CHIP}</div>
        </div>
      </div>

      {/* Beat 4: the rates, plus onchain proof of compounding */}
      <div style={{position: 'absolute', left: 88, top: 300, width: 904, opacity: lessonIn, transform: `translateY(${(1 - lessonIn) * 16}px)`}}>
        <div style={{fontFamily: 'AeonikMono', fontSize: 22, color: C.inkDim, letterSpacing: 2, opacity: lessonIn}}>{RATE_LABEL}</div>
        {RATE_ROWS.map((row, i) => {
          const rowIn = fade(frame, RATE_ROWS_IN[i], 10);
          return (
            <div key={row.name} style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: i === 0 ? 34 : 18, opacity: rowIn, transform: `translateY(${(1 - rowIn) * 12}px)`}}>
              <span style={{fontFamily: 'AeonikMono', fontSize: 26, color: i === 0 ? C.blue : C.inkDim, width: 220}}>{row.name}</span>
              <span style={{fontFamily: 'Aeonik', fontSize: 60, fontWeight: 700, color: i === 0 ? C.blue : C.ink, display: 'inline-block', transform: `scale(${i === 0 ? 1 + 0.1 * rowBPulse : 1})`, transformOrigin: 'left center'}}>{row.value}</span>
            </div>
          );
        })}
        <div style={{fontFamily: 'AeonikMono', fontSize: 24, color: C.steel, marginTop: 26, marginLeft: 240, opacity: fade(frame, NOTE_AT, 8)}}>{RATE_NOTE}</div>
        <div style={{display: 'inline-block', marginTop: 24, marginLeft: 240, border: `2px solid ${C.line}`, borderRadius: 22, padding: '10px 22px', fontFamily: 'AeonikMono', fontSize: 24, color: C.inkDim, opacity: fade(frame, ZERO_AT, 8), transform: `scale(${1 + 0.05 * pulse(frame, ZERO_AT)})`, transformOrigin: 'left center'}}>{ZERO_CHIP}</div>
      </div>

      <div style={{position: 'absolute', right: 88, top: 832, fontFamily: 'Aeonik', fontWeight: 700, fontSize: 38, color: C.blue, opacity: fade(frame, STAMP_AT, 8)}}>{STAMP}</div>

      {COPY.map((line, i) => {
        const op = fade(frame, CAP_IN[i], 10) * (1 - fade(frame, CAP_OUT[i], 8));
        return (
          <div key={i} style={{position: 'absolute', left: 92, top: 940, fontFamily: 'Aeonik', fontSize: 44, fontWeight: 400, color: C.ink, opacity: op, transform: `translateY(${(1 - Math.min(1, op * 3)) * 10}px)`, whiteSpace: 'nowrap'}}>{line}</div>
        );
      })}
    </AbsoluteFill>
  );
};
