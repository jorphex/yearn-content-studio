import {useCurrentFrame} from 'remotion';
import {C} from '../../shared/theme';
import {ease, green, line, mono, muted, Stage} from './Stage';
import data from './data.json';

const rows = data.harvestRows;
const report = data.harvest;
const grid = '1fr 1fr';
const right = {textAlign:'right'} as const;

export const YHelperHarvest = () => {
  const frame = useCurrentFrame();
  const searchEntry = ease(frame, 0, 15);
  const search = ease(frame, 5, 28);
  const input = 'yvUSD'.slice(0, Math.round(search * 5));
  const select = ease(frame, 84, 112);
  const receipt = ease(frame, 93, 125);
  const transaction = ease(frame, 122, 148);
  return (
    <Stage headlines={[{start:0,lines:['Track vault','harvests']}]} route="reports">
      <div style={{
        position:'absolute', left:75, right:75, top:416, height:92,
        display:'flex', alignItems:'center', padding:'0 25px', gap:24,
        border:`1px solid ${line}`, background:'#111417', borderRadius:8,
        opacity:searchEntry*(1-select), transform:`translateY(${16*(1-searchEntry)-27*select}px)`,
        boxShadow:'0 14px 48px #0007',
      }}>
        <span style={{fontFamily:mono, color:muted, fontSize:20}}>Find a vault</span>
        <span style={{height:28, borderLeft:`1px solid ${line}`}}/>
        <span style={{fontSize:39, fontWeight:700, letterSpacing:-1.3}}>{input}</span>
        <span style={{display:'inline-block', height:34, width:2, background:C.blue, opacity:1-ease(frame,27,39), marginLeft:-20}}/>
        <span style={{marginLeft:'auto', fontSize:24, fontWeight:700, color:'#b9d7ff'}}>Find</span>
      </div>
      <div style={{
        position:'absolute', left:75, right:75, top:539, padding:'20px 28px',
        transform:`perspective(1100px) translateY(${-42 * select}px) rotateX(${14 * select}deg)`,
        opacity:ease(frame, 29, 47)*(1-select),
        background:'rgba(14,18,22,.84)', border:`1px solid ${line}`, borderRadius:9,
        boxShadow:'0 25px 62px #0007',
      }}>
        <div style={{display:'grid', gridTemplateColumns:grid, fontFamily:mono, fontSize:18, color:muted, padding:'6px 11px 15px'}}>
          <span>yvUSD · Time UTC</span>
          <span style={right}>Reported result · USDC</span>
        </div>
        {rows.map(({time,reported}, i) => {
          const appear = ease(frame, 33 + 8*i, 51 + 9*i);
          const focus = i===0 ? ease(frame, 65, 88) : 0;
          return (
            <div key={time} style={{
              display:'grid', gridTemplateColumns:grid, padding:'17px 11px', alignItems:'center',
              borderTop:`1px solid ${line}`, background:`rgba(6,117,249,${.21 * focus})`,
              opacity:appear, transform:`translateX(${20 * (1-appear)}px)`,
            }}>
              <span style={{fontFamily:mono,fontSize:24}}>{time}</span>
              <span style={{...right,fontSize:34,fontWeight:700,color:green,letterSpacing:-.5}}>{reported}</span>
            </div>
          );
        })}
      </div>
      <div style={{
        position:'absolute', left:75, right:75, top:437, padding:'28px 32px 22px',
        border:`1px solid ${line}`, borderRadius:10,
        background:'linear-gradient(148deg,#18242c,#10151b 70%)', boxShadow:'0 30px 74px #0009',
        transform:`perspective(1170px) translate3d(0,${76 * (1-receipt)}px,${-115 * (1-receipt)}px) rotateX(${-17 * (1-receipt)}deg)`,
        opacity:receipt,
      }}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', color:muted, fontFamily:mono, fontSize:20}}>
          <span>yvUSD · Strategy report</span>
          <span>{rows[0].time} UTC</span>
        </div>
        <div style={{fontSize:94, fontWeight:700, letterSpacing:-4, lineHeight:1.04, color:green, marginTop:15}}>
          {report.gain}<span style={{fontSize:35, letterSpacing:-.55, marginLeft:17, color:C.ink}}>USDC</span>
        </div>
        <div style={{fontFamily:mono, color:muted, fontSize:20, marginTop:1}}>Reported gain</div>
        <div style={{display:'flex', gap:30, marginTop:20, color:C.ink, fontSize:24}}>
          <span>{report.loss} USDC loss</span>
          <span>{report.fee_assets} USDC fee</span>
        </div>
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          borderTop:`1px solid ${line}`, marginTop:22, paddingTop:15,
          transform:`translateY(${15 * (1-transaction)}px)`, opacity:transaction,
        }}>
          <span style={{fontFamily:mono, color:muted,fontSize:18}}>Ethereum block {report.block}</span>
          <span style={{fontWeight:700, color:'#b9d7ff', fontSize:25}}>View transaction ↗</span>
        </div>
      </div>
    </Stage>
  );
};
