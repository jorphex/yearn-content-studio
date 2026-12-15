import {interpolate, spring, useCurrentFrame} from 'remotion';
import {C, FPS} from '../../shared/theme';
import {ease, line, mono, muted, panelStyle, Stage} from './Stage';
import raw from './flex-showcase-data.json';

export const SHOWCASE_FRAMES = 12 * FPS; // 360 frames = 12s (4 kinetic beats)

const blue = '#3E8BFF';
const blueBright = '#8EC0FF';
const drop = '#E06C5A';
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const compactUsd = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}K`);

const SNAP = {damping: 15, stiffness: 210, mass: 0.75};
const WHIP = {damping: 17, stiffness: 165, mass: 0.85};

const fm = raw.featured_market;
const topLoops = raw.top_loop_markets.slice(0, 3);
const queuePts = fm.queue_points;
const maxHistRate = fm.events_summary.redemptions.highest_annual_rate;
const pegPts = fm.peg_history;
const carryPts = fm.carry_history;

function buildStepPath(pts: {rate: number; debt: number}[], xMax: number, yMax: number, w: number, h: number) {
  const x = (r: number) => (r / xMax) * w;
  const y = (d: number) => h - (d / yMax) * h;
  let d = `M0,${h.toFixed(1)}`;
  for (const p of pts) {
    d += ` H${x(p.rate).toFixed(1)} V${y(p.debt).toFixed(1)}`;
  }
  d += ` H${w.toFixed(1)}`;
  const ceilingY = y(pts.at(-1)?.debt ?? 0);
  return {linePath: d, areaPath: `${d} V${h.toFixed(1)} Z`, x, y, ceilingY};
}

function buildLinePath(vals: number[], minV: number, maxV: number, w: number, h: number) {
  const span = Math.max(maxV - minV, 1e-6);
  return vals
    .map((v, i) => {
      const x = (i / Math.max(1, vals.length - 1)) * w;
      const y = h - ((v - minV) / span) * h;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function queueDebtAtRate(pts: {rate: number; debt: number}[], rate: number) {
  let debt = 0;
  for (const p of pts) {
    if (p.rate <= rate) debt = p.debt;
    else break;
  }
  return debt;
}

const cardBase = {
  ...panelStyle,
  position: 'absolute' as const,
  left: 75,
  right: 75,
  top: 404,
  padding: '28px 34px 30px',
};

export const YHelperFlexShowcase = () => {
  const frame = useCurrentFrame();

  // --- Beat 1 (0–84): Deep 3D rise from lower/farther back + early 10x snap at frame 14 ---
  const b1In = spring({frame, fps: FPS, config: {damping: 16, stiffness: 175, mass: 0.85}});
  const b1Exit = ease(frame, 74, 85);
  const b1Scale = interpolate(b1In, [0, 1], [0.80, 1]) * interpolate(b1Exit, [0, 1], [1, 0.9]);
  const b1Y = interpolate(b1In, [0, 1], [165, 0]);
  const b1RotX = interpolate(b1In, [0, 1], [-16, 0]);
  const b1Op = interpolate(b1In, [0, 1], [0.32, 1]) * (1 - b1Exit);
  const tapSpring = spring({frame: frame - 14, fps: FPS, config: SNAP});
  const rippleT = ease(frame, 14, 30);
  const activeLev = frame >= 14 ? 10 : 5;
  const levCount = Math.min(1, spring({frame: frame - 14, fps: FPS, config: {damping: 18, stiffness: 175, mass: 0.85}}));
  const aprPunch = Math.sin(ease(frame, 14, 28) * Math.PI);
  const rowClickSpring = spring({frame: frame - 52, fps: FPS, config: SNAP});
  const rowRipple = ease(frame, 52, 68);

  // --- Beat 2 (82–174): Drill-in Risk Scenario + Position Health ---
  const b2In = spring({frame: frame - 82, fps: FPS, config: SNAP});
  const b2WhipOut = ease(frame, 162, 173);
  const b2Op = (frame >= 82 ? Math.min(1, b2In * 1.4) : 0) * (1 - b2WhipOut);
  const b2Scale = interpolate(b2In, [0, 1], [1.07, 1]);
  const b2X = interpolate(b2WhipOut, [0, 1], [0, -1080]);
  const b2RotY = interpolate(b2WhipOut, [0, 1], [0, 14]);

  const scenT = spring({frame: frame - 94, fps: FPS, config: {damping: 18, stiffness: 120, mass: 1}});
  const scenLev = interpolate(scenT, [0, 1], [2, 5]);
  const scenDrop = interpolate(ease(frame, 110, 130), [0, 1], [0, 5]);
  const collApr = fm.collateral_apr;
  const borrowRate = fm.borrow_rate;
  const maxLtv = fm.risk.maximum_ltv;
  const safeLtv = fm.risk.safe_ltv;
  const scenLtv = (scenLev - 1) / (scenLev * ((100 - scenDrop) / 100));
  const scenFurtherDrop = Math.max(0, 1 - scenLtv / maxLtv);
  const scenEqApr = scenLev * collApr - (scenLev - 1) * borrowRate;
  const pastSafe = scenLtv > safeLtv;
  const safeCrossPulse = Math.sin(ease(frame, 118, 134) * Math.PI);
  const minBufPp = fm.trove_health.minimum_buffer_to_max_ltv * 100;

  // --- Beat 3 (166–262): 3D Whip-In Redemption Queue + Live SVG Draw + Max Hit Ripple ---
  const b3In = spring({frame: frame - 166, fps: FPS, config: WHIP});
  const b3Exit = ease(frame, 250, 261);
  const b3Op = (frame >= 166 ? Math.min(1, b3In * 1.5) : 0) * (1 - b3Exit);
  const b3X = interpolate(b3In, [0, 1], [1080, 0]);
  const b3RotY = interpolate(b3In, [0, 1], [-12, 0]);
  const b3Y = interpolate(b3Exit, [0, 1], [0, -56]);
  const b3Scale = interpolate(b3Exit, [0, 1], [1, 0.92]);

  const qW = 770;
  const qH = 210;
  const qXMax = 0.075;
  const qYMax = 200000;
  const qGeom = buildStepPath(queuePts, qXMax, qYMax, qW, qH);
  const queueDraw = ease(frame, 176, 224);
  const scrubRate = interpolate(queueDraw, [0, 1], [0.002, 0.069]);
  const scrubDebt = queueDebtAtRate(queuePts, scrubRate);
  const scrubX = qGeom.x(scrubRate);
  const scrubY = qGeom.y(scrubDebt);
  const maxX = qGeom.x(maxHistRate);
  const maxHitSpring = spring({frame: frame - 220, fps: FPS, config: SNAP});
  const maxHitRipple = ease(frame, 220, 240);

  // --- Beat 4 (256–360): Staggered Split-Chart Pop + Live SVG Draw ---
  const b4In = spring({frame: frame - 256, fps: FPS, config: SNAP});
  const b4LeftIn = spring({frame: frame - 259, fps: FPS, config: SNAP});
  const b4RightIn = spring({frame: frame - 264, fps: FPS, config: SNAP});
  const b4Op = frame >= 256 ? Math.min(1, b4In * 1.6) : 0;
  const chartDraw = ease(frame, 264, 304); // 92% drawn by poster frame 300, 100% by 304
  const pulseEnd = 0.5 + 0.5 * Math.sin(((frame - 304) / 14) * Math.PI);

  const cW = 384;
  const cH = 166;
  const collVals = carryPts.map((p) => p.coll);
  const borrowVals = carryPts.map((p) => p.borrow);
  const carryPeak = Math.max(...collVals, ...borrowVals, 0.05);
  const collPath = buildLinePath(collVals, 0, carryPeak, cW, cH);
  const borrowPath = buildLinePath(borrowVals, 0, carryPeak, cW, cH);
  const carryIdx = Math.round(chartDraw * (carryPts.length - 1));
  const carryCur = carryPts[carryIdx];
  const carryDotX = (carryIdx / Math.max(1, carryPts.length - 1)) * cW;
  const carryDotY = cH - (carryCur.coll / carryPeak) * cH;

  const pegVals = pegPts.map((p) => p.v);
  const pegMinRaw = Math.min(1, ...pegVals);
  const pegMax = Math.max(1, ...pegVals);
  const pegMin = pegMinRaw - (pegMax - pegMinRaw) * 0.14;
  const pegPath = buildLinePath(pegVals, pegMin, pegMax, cW, cH);
  const pegParityY = cH - ((1 - pegMin) / Math.max(pegMax - pegMin, 1e-6)) * cH;
  const pegIdx = Math.round(chartDraw * (pegPts.length - 1));
  const pegCur = pegPts[pegIdx];
  const pegDotX = (pegIdx / Math.max(1, pegPts.length - 1)) * cW;
  const pegDotY = cH - ((pegCur.v - pegMin) / Math.max(pegMax - pegMin, 1e-6)) * cH;

  // --- Reactive ambient canvas glow ---
  const glowColor = frame >= 118 && frame < 170 ? 'rgba(224, 108, 90, 0.22)' : 'rgba(6, 117, 249, 0.24)';
  const glowX = frame < 82
    ? interpolate(frame, [0, 82], [68, 52])
    : frame < 166
      ? interpolate(frame, [82, 166], [35, 65])
      : frame < 256
        ? interpolate(queueDraw, [0, 1], [24, 82])
        : interpolate(chartDraw, [0, 1], [32, 68]);

  return (
    <Stage
      route="flex"
      immediate
      headlines={[
        {start: 0, lines: ['Compare loop carry', 'before you borrow']},
        {start: 84, lines: ['Stress-test LTV', 'before liquidation']},
        {start: 168, lines: ['Scrub the queue', 'to price your rate']},
        {start: 258, lines: ['30d carry & peg', 'in one dashboard']},
      ]}
    >
      {/* Subtle reactive ambient light behind panels */}
      <div
        style={{
          position: 'absolute',
          left: `${glowX}%`,
          top: 590,
          width: 680,
          height: 420,
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Beat 1: Loop carry table + kinetic frame-0 launch + spring 10x click + row drill-in */}
      {b1Op > 0.01 ? (
        <div
          style={{
            ...cardBase,
            opacity: b1Op,
            transform: `perspective(1200px) translateY(${b1Y}px) scale(${b1Scale}) rotateX(${b1RotX}deg)`,
            filter: b1Exit > 0.05 ? `blur(${(b1Exit * 7).toFixed(1)}px)` : 'none',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <strong style={{fontSize: 32}}>Loop carry</strong>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, marginTop: 4}}>
                {compactUsd(raw.summary.deposits_usd)} deposits · {pct(raw.summary.utilization)} utilized
              </div>
            </div>
            <div style={{display: 'flex', gap: 10, fontFamily: mono, fontSize: 22, position: 'relative'}}>
              {[5, 10].map((lev) => {
                const isAct = lev === activeLev;
                const btnScale = lev === 10 && frame >= 14 ? 1 + 0.16 * (1 - tapSpring) * Math.sin(tapSpring * Math.PI) : 1;
                return (
                  <span
                    key={lev}
                    style={{
                      position: 'relative',
                      padding: '8px 18px',
                      borderRadius: 7,
                      transform: `scale(${btnScale})`,
                      background: isAct ? C.blue : '#0e141b',
                      border: `1px solid ${isAct ? blueBright : line}`,
                      color: isAct ? C.ink : muted,
                      fontWeight: 700,
                    }}
                  >
                    {lev}×
                    {lev === 10 && rippleT > 0 && rippleT < 1 ? (
                      <span
                        style={{
                          position: 'absolute',
                          inset: -4,
                          borderRadius: 10,
                          border: `2px solid ${blueBright}`,
                          transform: `scale(${1 + 0.75 * rippleT})`,
                          opacity: 1 - rippleT,
                          pointerEvents: 'none',
                        }}
                      />
                    ) : null}
                  </span>
                );
              })}
            </div>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1.45fr 1fr 0.85fr', marginTop: 22, paddingBottom: 12, borderBottom: `1px solid ${line}`, fontFamily: mono, fontSize: 20, color: muted, textTransform: 'uppercase', letterSpacing: 0.8}}>
            <span>Market</span>
            <span style={{textAlign: 'right'}}>Equity ({activeLev}×)</span>
            <span style={{textAlign: 'right'}}>Payback</span>
          </div>
          {topLoops.map((row, idx) => {
            const rowIn = spring({frame: frame - idx * 2, fps: FPS, config: SNAP});
            const rowY = interpolate(rowIn, [0, 1], [14, 0]);
            const eq5 = 5 * row.coll_apr - 4 * row.borrow_rate;
            const displayEq = interpolate(levCount, [0, 1], [eq5, row.equity_apr_10x]);
            const isLead = idx === 0;
            const rowScale = isLead ? 1 + 0.025 * rowClickSpring : 1;
            const numScale = isLead ? 1 + 0.10 * aprPunch : 1 + 0.05 * aprPunch;
            return (
              <div
                key={row.label}
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: '1.45fr 1fr 0.85fr',
                  alignItems: 'center',
                  padding: '22px 16px',
                  margin: '0 -16px',
                  borderRadius: 10,
                  opacity: interpolate(rowIn, [0, 1], [0.7, 1]),
                  transform: `translateY(${rowY}px) scale(${rowScale})`,
                  background: isLead ? `rgba(6, 117, 249, ${0.24 * rowClickSpring})` : 'transparent',
                  border: isLead && rowClickSpring > 0.1 ? `1px solid rgba(142, 192, 255, ${0.55 * rowClickSpring})` : '1px solid transparent',
                  borderBottom: idx < topLoops.length - 1 && !(isLead && rowClickSpring > 0.1) ? `1px solid ${line}` : undefined,
                }}
              >
                <div>
                  <strong style={{fontSize: 29, color: isLead ? C.ink : blueBright}}>{row.label}</strong>
                  <div style={{fontFamily: mono, fontSize: 20, color: muted, marginTop: 2}}>
                    +{(row.spread * 100).toFixed(2)} pp spread
                  </div>
                </div>
                <strong style={{fontFamily: mono, fontSize: 36, textAlign: 'right', color: isLead ? blueBright : C.ink, transform: `scale(${numScale})`, transformOrigin: 'right center'}}>
                  {pct(displayEq)}
                </strong>
                <span style={{fontFamily: mono, fontSize: 26, textAlign: 'right', color: C.ink}}>
                  {row.payback_days.toFixed(1)}d
                </span>
                {isLead && rowRipple > 0 && rowRipple < 1 ? (
                  <span
                    style={{
                      position: 'absolute',
                      right: 26,
                      top: '50%',
                      width: 34,
                      height: 34,
                      marginTop: -17,
                      borderRadius: '50%',
                      border: `2px solid ${blueBright}`,
                      transform: `scale(${0.6 + 1.4 * rowRipple})`,
                      opacity: 1 - rowRipple,
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Beat 2: Unified Borrowing Scenario + Position Health */}
      {b2Op > 0.01 ? (
        <div
          style={{
            ...cardBase,
            opacity: b2Op,
            transform: `perspective(1200px) translateX(${b2X}px) scale(${b2Scale}) rotateY(${b2RotY}deg)`,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <strong style={{fontSize: 32}}>{fm.label}</strong>
            <span style={{
              fontFamily: mono,
              fontSize: 20,
              color: drop,
              padding: '6px 14px',
              borderRadius: 6,
              border: `1px solid ${drop}`,
              fontWeight: 700,
              transform: `scale(${1 + 0.08 * safeCrossPulse})`,
            }}>
              {minBufPp.toFixed(2)} pp min buffer
            </span>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginTop: 20, fontFamily: mono}}>
            {[
              ['Leverage', `${scenLev.toFixed(1)}×`],
              ['Borrow rate', `${(borrowRate * 100).toFixed(2)}%`],
              ['Oracle drop', `-${scenDrop.toFixed(1)}%`],
            ].map(([lbl, val]) => (
              <div key={lbl} style={{padding: '12px 16px', background: '#0e141b', border: `1px solid ${line}`, borderRadius: 7}}>
                <div style={{fontSize: 20, color: muted}}>{lbl}</div>
                <div style={{fontSize: 30, fontWeight: 700, marginTop: 4}}>{val}</div>
              </div>
            ))}
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 22}}>
            <div>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, textTransform: 'uppercase'}}>LTV after drop</div>
              <strong style={{
                display: 'inline-block',
                fontFamily: mono,
                fontSize: 58,
                color: pastSafe ? drop : blueBright,
                lineHeight: 1.05,
                transform: `scale(${1 + 0.07 * safeCrossPulse})`,
                transformOrigin: 'left center',
              }}>
                {pct(scenLtv)}
              </strong>
            </div>
            <div style={{textAlign: 'right'}}>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, textTransform: 'uppercase'}}>Est. equity APR</div>
              <strong style={{fontFamily: mono, fontSize: 52, color: C.ink, lineHeight: 1.05}}>{pct(scenEqApr)}</strong>
            </div>
          </div>
          <div style={{position: 'relative', height: 14, marginTop: 18, borderRadius: 5, background: '#263443'}}>
            <div style={{
              width: `${Math.min(scenLtv, 1) * 100}%`,
              height: '100%',
              borderRadius: 5,
              background: pastSafe ? drop : blue,
              boxShadow: pastSafe ? `0 0 ${18 + 14 * safeCrossPulse}px rgba(224,108,90,0.55)` : 'none',
            }} />
            <div style={{
              position: 'absolute',
              left: `${safeLtv * 100}%`,
              top: -6,
              bottom: -6,
              width: 3,
              background: C.ink,
              transform: `scaleY(${1 + 0.5 * safeCrossPulse})`,
            }} />
            <div style={{position: 'absolute', left: `${maxLtv * 100}%`, top: -6, bottom: -6, width: 3, background: drop}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: mono, fontSize: 20, color: muted}}>
            <span>Drop to liq: <strong style={{color: C.ink}}>{pct(scenFurtherDrop)}</strong></span>
            <span>Safe {pct(safeLtv)} · Max {pct(maxLtv)}</span>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginTop: 18, paddingTop: 16, borderTop: `1px solid ${line}`, fontFamily: mono, fontSize: 20}}>
            <div><span style={{color: muted}}>Median LTV </span><strong>{pct(fm.trove_health.median_ltv)}</strong></div>
            <div style={{textAlign: 'center'}}><span style={{color: muted}}>Troves </span><strong>{fm.trove_health.active_troves}</strong></div>
            <div style={{textAlign: 'right'}}><span style={{color: muted}}>Liqs </span><strong>{fm.events_summary.liquidations.count} partial</strong></div>
          </div>
        </div>
      ) : null}

      {/* Beat 3: 3D Whip-In Redemption Queue + Live SVG strokeDashoffset Draw */}
      {b3Op > 0.01 ? (
        <div
          style={{
            ...cardBase,
            opacity: b3Op,
            transform: `perspective(1200px) translate3d(${b3X}px, ${b3Y}px, 0) scale(${b3Scale}) rotateY(${b3RotY}deg)`,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <strong style={{fontSize: 32}}>Redemption queue · {fm.label}</strong>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, marginTop: 4}}>
                {fm.events_summary.redemptions.count} redemptions · {compactUsd(fm.events_summary.redemptions.total_debt)} historical
              </div>
            </div>
            <span style={{padding: '7px 14px', borderRadius: 6, background: C.blue, fontFamily: mono, fontSize: 20, fontWeight: 700, color: C.ink}}>
              Debt ahead
            </span>
          </div>
          <div style={{marginTop: 22, display: 'flex', alignItems: 'flex-start', gap: 12}}>
            <div style={{width: 82, height: qH, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: mono, fontSize: 20, color: muted, textAlign: 'right'}}>
              <span>$200K</span>
              <span>$100K</span>
              <span>$0</span>
            </div>
            <div style={{flex: 1, position: 'relative'}}>
              <svg width={qW} height={qH + 38} viewBox={`0 0 ${qW} ${qH + 38}`} style={{width: '100%', height: 'auto', display: 'block'}}>
                <defs>
                  <clipPath id="q-area-clip">
                    <rect x="0" y="0" width={scrubX} height={qH} />
                  </clipPath>
                </defs>
                {[0, 0.5, 1].map((r) => (
                  <line key={r} x1={0} x2={qW} y1={qH * (1 - r)} y2={qH * (1 - r)} stroke={line} strokeDasharray="3 4" />
                ))}
                <path d={qGeom.areaPath} fill="rgba(6, 117, 249, 0.18)" clipPath="url(#q-area-clip)" />
                <path
                  d={qGeom.linePath}
                  fill="none"
                  stroke={blue}
                  strokeWidth="4"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={Math.max(0, 1 - queueDraw)}
                />
                <line x1={maxX} x2={maxX} y1={qGeom.ceilingY} y2={qH} stroke={drop} strokeWidth="3" strokeDasharray="7 5" />
                {maxHitRipple > 0 && maxHitRipple < 1 ? (
                  <circle cx={maxX} cy={qGeom.ceilingY} r={10 + 36 * maxHitRipple} fill="none" stroke={drop} strokeWidth="2.5" opacity={1 - maxHitRipple} />
                ) : null}
                <text x={maxX - 12} y={qGeom.ceilingY + 28} textAnchor="end" fill={drop} fontFamily={mono} fontSize="20" fontWeight="700" opacity={0.6 + 0.4 * maxHitSpring}>
                  Max hit {pct(maxHistRate)}
                </text>
                <line x1={scrubX} x2={scrubX} y1={0} y2={qH} stroke={C.ink} strokeWidth="2" opacity={0.7} />
                <circle cx={scrubX} cy={scrubY} r="13" fill="rgba(142,192,255,0.28)" />
                <circle cx={scrubX} cy={scrubY} r="7.5" fill={blueBright} stroke={C.ink} strokeWidth="2.5" />
                {[0, 0.025, 0.05, 0.075].map((tick, i) => (
                  <text key={tick} x={qGeom.x(tick)} y={qH + 30} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} fill={muted} fontFamily={mono} fontSize="20">
                    {(tick * 100).toFixed(tick % 0.01 === 0 ? 0 : 1)}%
                  </text>
                ))}
              </svg>
              <div style={{
                position: 'absolute',
                top: 8,
                left: Math.min(Math.max((scrubX / qW) * 100 - 18, 2), 46) + '%',
                padding: '10px 16px',
                borderRadius: 7,
                background: '#0a0f18',
                border: `1px solid ${maxHitSpring > 0.2 ? drop : blueBright}`,
                fontFamily: mono,
                fontSize: 20,
                whiteSpace: 'nowrap',
                transform: `scale(${1 + 0.06 * Math.sin(maxHitSpring * Math.PI)})`,
              }}>
                <span style={{color: muted}}>Rate </span><strong>{pct(scrubRate)}</strong>
                <span style={{color: muted}}> · Ahead </span><strong style={{color: blueBright}}>{compactUsd(scrubDebt)}</strong>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Beat 4: Staggered Split-Chart Pop + Live SVG strokeDashoffset Draw */}
      {b4Op > 0.01 ? (
        <div
          style={{
            ...cardBase,
            opacity: b4Op,
            transform: `translateY(${30 * (1 - b4In)}px) scale(${interpolate(b4In, [0, 1], [0.95, 1])})`,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <strong style={{fontSize: 32}}>30-day carry &amp; Curve peg</strong>
            <span style={{fontFamily: mono, fontSize: 20, color: blueBright}}>{fm.label}</span>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 20, paddingTop: 20, borderTop: `1px solid ${line}`}}>
            <div style={{opacity: b4LeftIn, transform: `translateY(${18 * (1 - b4LeftIn)}px)`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <strong style={{fontSize: 24}}>Collateral vs. borrow</strong>
                <strong style={{fontFamily: mono, fontSize: 24, color: blueBright}}>{pct(carryCur.coll)}</strong>
              </div>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, marginTop: 4}}>30/30 positive · peak {pct(carryPeak)}</div>
              <svg width={cW} height={cH + 34} viewBox={`0 0 ${cW} ${cH + 34}`} style={{width: '100%', height: 'auto', marginTop: 14, display: 'block'}}>
                <line x1={0} x2={cW} y1={0} y2={0} stroke={line} strokeDasharray="3 4" />
                <line x1={0} x2={cW} y1={cH} y2={cH} stroke={line} />
                <path d={collPath} fill="none" stroke={blue} strokeWidth="3.5" pathLength={1} strokeDasharray="1" strokeDashoffset={Math.max(0, 1 - chartDraw)} />
                <path d={borrowPath} fill="none" stroke={C.ink} strokeWidth="2.5" strokeDasharray="6 5" opacity={0.7 * chartDraw} />
                <line x1={carryDotX} x2={carryDotX} y1={0} y2={cH} stroke={C.ink} strokeWidth="1.5" opacity={0.4} />
                <circle cx={carryDotX} cy={carryDotY} r={11 + 3 * pulseEnd} fill="rgba(142,192,255,0.24)" />
                <circle cx={carryDotX} cy={carryDotY} r="6.5" fill={blueBright} stroke={C.ink} strokeWidth="2" />
                <text x={0} y={cH + 26} fill={muted} fontFamily={mono} fontSize="20">Nov 7</text>
                <text x={cW} y={cH + 26} textAnchor="end" fill={muted} fontFamily={mono} fontSize="20">Dec 6</text>
              </svg>
            </div>
            <div style={{paddingLeft: 26, borderLeft: `1px solid ${line}`, opacity: b4RightIn, transform: `translateY(${18 * (1 - b4RightIn)}px)`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <strong style={{fontSize: 24}}>Curve BOLD peg</strong>
                <strong style={{fontFamily: mono, fontSize: 24, color: blueBright}}>{pegCur.v.toFixed(4)}</strong>
              </div>
              <div style={{fontFamily: mono, fontSize: 20, color: muted, marginTop: 4}}>
                Low {fm.peg_stats.min_30d.toFixed(4)} · max -{pct(fm.peg_stats.max_drop_30d)}
              </div>
              <svg width={cW} height={cH + 34} viewBox={`0 0 ${cW} ${cH + 34}`} style={{width: '100%', height: 'auto', marginTop: 14, display: 'block'}}>
                <line x1={0} x2={cW} y1={cH} y2={cH} stroke={line} />
                <line x1={0} x2={cW} y1={pegParityY} y2={pegParityY} stroke={muted} strokeDasharray="5 5" />
                <text x={0} y={pegParityY - 7} fill={muted} fontFamily={mono} fontSize="20">1.000</text>
                <path d={pegPath} fill="none" stroke={blue} strokeWidth="3.5" pathLength={1} strokeDasharray="1" strokeDashoffset={Math.max(0, 1 - chartDraw)} />
                <line x1={pegDotX} x2={pegDotX} y1={0} y2={cH} stroke={C.ink} strokeWidth="1.5" opacity={0.4} />
                <circle cx={pegDotX} cy={pegDotY} r={11 + 3 * pulseEnd} fill="rgba(142,192,255,0.24)" />
                <circle cx={pegDotX} cy={pegDotY} r="6.5" fill={blueBright} stroke={C.ink} strokeWidth="2" />
                <text x={0} y={cH + 26} fill={muted} fontFamily={mono} fontSize="20">Nov 7</text>
                <text x={cW} y={cH + 26} textAnchor="end" fill={muted} fontFamily={mono} fontSize="20">Dec 6</text>
              </svg>
            </div>
          </div>
        </div>
      ) : null}
    </Stage>
  );
};
