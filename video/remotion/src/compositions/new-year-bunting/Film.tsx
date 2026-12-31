import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {useAssets} from '../../shared/assets';
import {C} from '../../shared/theme';
import {
  BEATS,
  BLUE_START,
  FLAG,
  FRAMES,
  OPEN_LETTERS,
  blueRouting,
  clamp01,
  easeInOutCubic,
  easeOut,
  easeOutBack,
  finalFlags,
  gatheredFlags,
  initialFlags,
  mix,
  smooth,
  spanY,
} from './timeline';

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E\")";

type Strand = {left: number; right: number; centerY: number; halfSpan: number; sag: number};

const strandAt = (frame: number): Strand => {
  const gather = smooth((frame - BEATS.gather[0]) / (BEATS.gather[1] - BEATS.gather[0]));
  const spread = easeInOutCubic((frame - BEATS.rearrange[0]) / 52);
  const centerY = mix(mix(520, 492, gather), 484, spread);
  const halfSpan = mix(mix(470, 270, gather), 490, spread);
  const sag = mix(mix(130, 96, gather), 28, spread);
  const reach = halfSpan * 1.08;
  return {left: 540 - reach, right: 540 + reach, centerY, halfSpan, sag};
};

const cordPath = (strand: Strand, frame: number, waveAmp: number) => {
  const steps = 64;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const x = mix(strand.left, strand.right, i / steps);
    const wave = Math.sin(frame * 0.085 - x * 0.009) * 2.6 * waveAmp;
    const y = spanY(x, strand.centerY, strand.halfSpan, strand.sag) + wave;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d.trim();
};

// Deterministic atmospheric dust; exactly frame-driven.
const motes = Array.from({length: 26}, (_, i) => {
  const seed = Math.sin((i + 1) * 78.233) * 43758.5453;
  const f = seed - Math.floor(seed);
  const seed2 = Math.sin((i + 11) * 12.9898) * 19341.31;
  const g = seed2 - Math.floor(seed2);
  return {
    x: 60 + f * 960,
    y: 90 + g * 880,
    r: 1.1 + ((i * 7) % 5) * 0.34,
    speed: 0.14 + ((i * 3) % 7) * 0.035,
    phase: i * 1.37,
    alpha: 0.07 + ((i * 5) % 4) * 0.035,
    blue: i % 3 === 0,
  };
});

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;

  const strand = strandAt(frame);
  const cordDraw = easeOut((frame - BEATS.stringDraw[0]) / (BEATS.stringDraw[1] - BEATS.stringDraw[0]));
  const waveAmp = frame < 120 ? 1 : mix(1, 0.24, smooth((frame - 120) / 60));
  const cord = cordPath(strand, frame, waveAmp);
  const cordY = (x: number) => {
    const wave = Math.sin(frame * 0.085 - x * 0.009) * 2.6 * waveAmp;
    return spanY(x, strand.centerY, strand.halfSpan, strand.sag) + wave;
  };

  const happyExitStart = (i: number) => BEATS.happyExit[0] + i * 2.4;
  const happyExit = (i: number) => smooth((frame - happyExitStart(i)) / 17);
  const gather = easeInOutCubic((frame - BEATS.gather[0]) / (BEATS.gather[1] - BEATS.gather[0]));
  const rearrangeK = easeInOutCubic((frame - BEATS.rearrange[0]) / 48);
  const sheenX = mix(-140, 1220, smooth((frame - 146) / 38));
  const sheenActive = smooth((frame - 142) / 10) * (1 - smooth((frame - 194) / 14));

  const symbolIn = smooth((frame - BEATS.signoff[0]) / 34);
  const ruleIn = easeOut((frame - 152) / 24);
  const captionIn = smooth((frame - BEATS.signoff[0] - 6) / 32);
  const glowBreath = 0.48 + 0.08 * Math.sin(frame * 0.032);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, color: C.ink, fontFamily: 'Aeonik', overflow: 'hidden'}}>
      {/* Warm near-black canvas with Yearn's signature soft bottom glow. */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 62% 40% at 50% 102%, rgba(18, 58, 125, ' +
            (glowBreath + 0.12).toFixed(3) +
            '), transparent 72%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 48% 20% at 50% 46%, rgba(6, 117, 249, 0.12), transparent 76%)',
          opacity: mix(0.35, 1, rearrangeK),
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 24% at 50% 0%, rgba(6, 117, 249, 0.05), transparent 78%)',
        }}
      />
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.045}} />

      <svg
        viewBox="0 0 1080 1080"
        width="1080"
        height="1080"
        style={{position: 'absolute', inset: 0, transform: `scale(${(1 + 0.012 * smooth(frame / FRAMES)).toFixed(5)})`}}
      >
        <defs>
          <linearGradient id="cord" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2E3B4E" />
            <stop offset="50%" stopColor="#7FA6DC" />
            <stop offset="100%" stopColor="#2E3B4E" />
          </linearGradient>
          <linearGradient id="flagShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#0675F9" stopOpacity="0" />
            <stop offset="100%" stopColor="#022159" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="mutedShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F1E8" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
          </linearGradient>
          <radialGradient id="spark">
            <stop offset="0%" stopColor="#C7DEFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#0675F9" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Cream light ribbon sweeping the lower field as the sign-off lands */}
        {frame >= 150 && (() => {
          const reach = 680 * easeOut((frame - 150) / 36);
          return (
            <line
              x1="200"
              y1="840"
              x2={200 + reach}
              y2="840"
              stroke={C.ink}
              strokeWidth="1.6"
              opacity={smooth((frame - 150) / 16)}
            />
          );
        })()}

        {/* Quiet orbital hairlines in the lower field */}
        <g opacity={(0.22 + 0.24 * rearrangeK).toFixed(3)}>
          <circle cx="540" cy="858" r="215" fill="none" stroke="#2C568F" strokeWidth="1" opacity="0.3" />
          <circle cx="540" cy="858" r="345" fill="none" stroke="#20406C" strokeWidth="1" opacity="0.2" />
          <path d="M120,858 H960" stroke="#2B5AA0" strokeWidth="0.8" opacity="0.24" />
          <path d="M540,568 V978" stroke="#22477E" strokeWidth="0.8" opacity="0.13" />
          {Array.from({length: 6}, (_, k) => {
            const a = (k / 6) * Math.PI * 2 + frame * 0.002;
            return (
              <circle
                key={`orbit-${k}`}
                cx={540 + 345 * Math.cos(a)}
                cy={858 + 345 * Math.sin(a)}
                r="2.2"
                fill={k % 2 === 0 ? '#78B4FF' : C.ink}
                opacity="0.45"
              />
            );
          })}
        </g>

        {/* Atmospheric dust motes */}
        {motes.map((m, i) => (
          <circle
            key={`mote-${i}`}
            cx={m.x + Math.sin(frame * m.speed + m.phase) * 12}
            cy={m.y - frame * 0.11 + Math.cos(frame * m.speed * 0.7 + m.phase) * 8}
            r={m.r}
            fill={m.blue ? '#78B4FF' : C.ink}
            opacity={m.alpha * (0.65 + 0.35 * Math.sin(frame * 0.05 + m.phase))}
          />
        ))}

        {/* Garland cord: gathers with the blue pennants, then stretches taut for the punchline. */}
        {frame < 90 && (
          <>
            <path
              d={cord}
              fill="none"
              stroke="url(#cord)"
              strokeWidth="1.6"
              pathLength={1000}
              strokeDasharray="1000"
              strokeDashoffset={1000 * (1 - cordDraw)}
              opacity={mix(0.85, 0, smooth((frame - 76) / 14))}
            />
            {frame < 30 && (() => {
              const glintX = mix(strand.left, strand.right, smooth((frame - 4) / 24));
              return (
                <circle
                  cx={glintX}
                  cy={cordY(glintX)}
                  r="12"
                  fill="url(#spark)"
                  opacity={0.7 * (1 - smooth((frame - 20) / 10))}
                />
              );
            })()}
            <circle cx={strand.left} cy={cordY(strand.left)} r="2.5" fill="#506B90" opacity={cordDraw * 0.8} />
            <circle cx={strand.right} cy={cordY(strand.right)} r="2.5" fill="#506B90" opacity={cordDraw * 0.8} />
          </>
        )}
        {frame >= 90 && (
          <path
            d={cord}
            fill="none"
            stroke="url(#cord)"
            strokeWidth="1.5"
            opacity={((0.32 + 0.42 * smooth((frame - 92) / 40)) *
              (1 - 0.65 * Math.sin(Math.PI * clamp01((frame - 92) / 54)))).toFixed(3)}
          />
        )}

        {/* HAPPY pennants: quiet outline cloth that folds away to leave the anagram. */}
        {initialFlags.slice(0, BLUE_START).map((slot, i) => {
          const unfold = Math.max(0, easeOutBack((frame - (BEATS.unfoldStart + i * BEATS.unfoldStep)) / 13));
          const exit = happyExit(i);
          if (unfold <= 0 || exit >= 1) return null;
          const x = slot.x;
          const w = FLAG.smallW, h = FLAG.smallH;
          const y = cordY(x);
          const sway = Math.sin(frame * 0.09 + i * 0.52) * 1.5 * waveAmp;
          const letterIn = smooth((frame - (BEATS.unfoldStart + i * BEATS.unfoldStep + 5)) / 8);
          const scaleY = Math.max(0, unfold) * (1 - exit);
          const tip = `${-w / 2},0 ${w / 2},0 0,${h}`;
          return (
            <g key={`happy-${i}`} transform={`translate(${x.toFixed(2)},${(y - 34 * exit).toFixed(2)})`} opacity={1 - exit}>
              <g transform={`rotate(${sway.toFixed(2)}) scale(1,${scaleY.toFixed(4)})`}>
                <polygon points={tip} fill="#111A28" stroke="#3B4A60" strokeWidth="1.15" strokeLinejoin="round" />
                <polygon points={tip} fill="url(#mutedShade)" />
                <line x1={-w / 2 + 5} y1="2" x2={w / 2 - 5} y2="2" stroke="#5B708C" strokeWidth="0.8" opacity="0.5" />
                <text
                  x="0"
                  y={h * 0.40}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={C.ink}
                  opacity={0.7 * letterIn}
                  fontFamily="Aeonik"
                  fontWeight={700}
                  fontSize={w * 0.44}
                >
                  {OPEN_LETTERS[i]}
                </text>
              </g>
              <circle cx="0" cy="0" r="2.4" fill="#6B84A8" />
            </g>
          );
        })}

        {/* Sparks rising from the folded-away HAPPY flags */}
        {initialFlags.slice(0, BLUE_START).map((slot, i) => {
          const exit = happyExit(i);
          if (exit <= 0 || exit >= 1) return null;
          return [0, 1, 2].map((j) => {
            const p = clamp01((exit - j * 0.08) / 0.82);
            const dx = (j - 1) * 22 + Math.sin(i * 2.1 + j) * 6;
            return (
              <circle
                key={`spark-${i}-${j}`}
                cx={slot.x + dx * p}
                cy={cordY(slot.x) - 12 - p * (76 + j * 24)}
                r={(2.4 - j * 0.4) * (1 - p * 0.5)}
                fill={j === 1 ? C.ink : '#78B4FF'}
                opacity={(1 - p) * 0.75}
              />
            );
          });
        })}

        {/* Blue anagram pennants: NEW YEAR -> WE YEARN, same letters, new order. */}
        {blueRouting.map((route) => {
          const i = route.from + BLUE_START;
          const unfold = Math.max(0, easeOutBack((frame - (BEATS.unfoldStart + i * BEATS.unfoldStep)) / 13));
          if (unfold <= 0) return null;

          const gx = mix(initialFlags[i].x, gatheredFlags[route.from].x, gather);
          const u = easeInOutCubic((frame - (BEATS.rearrange[0] + route.delay)) / 42);
          const fx = finalFlags[route.to].x;
          const x = mix(gx, fx, u);

          const baseY = cordY(x);
          const finalY = spanY(x, strand.centerY, strand.halfSpan, strand.sag);
          const standY = mix(baseY, finalY, u);
          const lift = Math.sin(Math.PI * u) * route.arc;
          const y = standY + lift;

          const w = mix(mix(FLAG.smallW, FLAG.gatherW, gather), FLAG.heroW, u);
          const h = mix(mix(FLAG.smallH, FLAG.gatherH, gather), FLAG.heroH, u);
          const flip = 1 - 0.56 * Math.sin(Math.PI * u);
          const settleSway =
            u >= 1 ? Math.sin((frame - 146) * 0.095 + route.to * 0.6) * 1.35 * Math.exp(-(frame - 146) / 42) : 0;
          const openSway = Math.sin(frame * 0.09 + i * 0.52) * 1.5 * waveAmp * (1 - u);
          const rot = route.tilt * Math.sin(Math.PI * u) + openSway + settleSway;
          const scaleY = Math.max(0, unfold);
          const tip = `${-w / 2},0 ${w / 2},0 0,${h}`;
          const letterIn = smooth((frame - (BEATS.unfoldStart + i * BEATS.unfoldStep + 5)) / 8);
          const sheen = sheenActive * 0.24 * Math.exp(-Math.pow((x - sheenX) / 110, 2));
          const depthScale = 1 + 0.035 * Math.sin(Math.PI * u);
          const opacity = mix(1, 0.86, Math.sin(Math.PI * u));

          return (
            <g
              key={`blue-${route.from}`}
              transform={`translate(${x.toFixed(2)},${y.toFixed(2)})`}
              opacity={opacity}
              style={{filter: `drop-shadow(0 14px 26px rgba(6, 117, 249, ${(0.22 * u).toFixed(3)}))`}}
            >
              <g transform={`rotate(${rot.toFixed(2)}) scale(${(flip * depthScale).toFixed(4)},${(scaleY * depthScale).toFixed(4)})`}>
                <polygon points={tip} fill={C.blue} stroke="#408CFF" strokeWidth="0.9" strokeLinejoin="round" />
                <polygon points={tip} fill="url(#flagShade)" />
                <line x1={-w / 2 + 6} y1="2" x2={w / 2 - 6} y2="2" stroke="#A8CCFF" strokeWidth="1" opacity="0.55" />
                <text
                  x="0"
                  y={h * 0.40}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  opacity={letterIn}
                  fontFamily="Aeonik"
                  fontWeight={700}
                  fontSize={w * 0.46}
                  letterSpacing="-0.5"
                >
                  {route.letter}
                </text>
                {sheen > 0.003 && <polygon points={tip} fill="#FFFFFF" opacity={sheen.toFixed(4)} />}
              </g>
              <circle cx="0" cy="0" r={mix(2.4, 3.1, u)} fill={u > 0.8 ? C.ink : '#A8CCFF'} opacity={cordDraw} />
            </g>
          );
        })}

        {/* Light glint riding the final sheen sweep */}
        {sheenActive > 0.02 && (() => {
          const gx = mix(30, 1050, smooth((frame - 146) / 38));
          const gy = spanY(gx, strand.centerY, strand.halfSpan, strand.sag) + 44;
          const a = sheenActive * 0.75;
          return (
            <g transform={`translate(${gx.toFixed(1)},${gy.toFixed(1)})`} opacity={a.toFixed(3)}>
              <circle cx="0" cy="0" r="24" fill="url(#spark)" opacity="0.5" />
              <path d="M0,-13 L1.6,-1.6 L13,0 L1.6,1.6 L0,13 L-1.6,1.6 L-13,0 L-1.6,-1.6 Z" fill="#DCEBFF" />
            </g>
          );
        })()}

        {/* Quiet sign-off: HAPPY returns under the punchline. */}
        <line
          x1={540 - 105 * ruleIn}
          y1="712"
          x2={540 + 105 * ruleIn}
          y2="712"
          stroke={C.blue}
          strokeWidth="1.5"
          opacity={0.75 * ruleIn}
        />
        <text
          x="540"
          y="776"
          textAnchor="middle"
          fill={C.ink}
          opacity={captionIn}
          fontFamily="AeonikMono"
          fontSize="27"
          letterSpacing="11"
        >
          HAPPY 2027
        </text>
      </svg>

      {/* Official Yearn white mark, single mark per frame, top center. */}
      <Img
        src={assets.symbol}
        style={{
          position: 'absolute',
          top: 106,
          left: (1080 - 62) / 2,
          width: 62,
          opacity: 0.85 * symbolIn,
          transform: `translateY(${(1 - symbolIn) * 14}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
